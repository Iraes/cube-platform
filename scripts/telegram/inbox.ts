import { existsSync } from "node:fs";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { TelegramError, type Attachment, type Message } from "./api";

const help = "Перешли сообщение ученика или напиши заметку. Принимаю текст, фото, голосовые и файлы до 20 МБ. Убери личные данные из текста и снимков перед отправкой.";

// Имена файлов из переписки не используем. Произвольные документы сохраняем как данные.
function attachment(message: Message): [Attachment, string] | undefined {
  const photo = message.photo?.at(-1);
  if (photo) return [photo, "jpg"];
  if (message.voice) return [message.voice, "ogg"];
  if (message.document) {
    const extensions = new Map([
      ["image/png", "png"],
      ["image/jpeg", "jpg"],
      ["text/plain", "txt"],
      ["application/pdf", "pdf"],
    ]);
    return [message.document, extensions.get(message.document.mime_type ?? "") ?? "bin"];
  }
}

async function save(path: string, data: string | Uint8Array) {
  const temp = path + ".part";
  await writeFile(temp, data, { mode: 0o600, flush: true });
  await rename(temp, path);
}

export async function collect(
  message: Message,
  owner: number | undefined,
  inbox: string,
  download: (file: Attachment) => Promise<Uint8Array>,
  processed?: string,
): Promise<string | undefined> {
  const { chat, from, forward_origin: origin } = message;
  if (chat.type !== "private" || !from || from.is_bot || chat.id !== from.id) return;
  const command = !origin && message.text?.trim();
  if (!owner) {
    if (command === "/start") {
      return `Твой ID — ${from.id}. Запиши его в TELEGRAM_OWNER_ID в .env.telegram.local и отправь /start ещё раз. До привязки сообщения не сохраняются.`;
    }
    return;
  }
  if (from.id !== owner) return;
  if (command === "/start" || command === "/help") return help;

  const text = message.text ?? message.caption ?? "";
  const media = attachment(message);
  if (!text.trim() && !media) return "Не сохранил. " + help;

  // Telegram может повторить доставку после перезапуска. Готовый JSON — признак записи.
  const key = `${message.date}-${message.message_id}`;
  const path = join(inbox, key + ".json");
  if (existsSync(path) || (processed && existsSync(join(processed, key + ".json")))) return;
  await mkdir(inbox, { recursive: true, mode: 0o700 });
  let file: string | undefined;
  let warning: string | undefined;
  if (media) {
    const [item, extension] = media;
    if ((item.file_size ?? 0) > 20 * 1024 * 1024) {
      warning = "Файл больше 20 МБ.";
    } else {
      try {
        const bytes = await download(item);
        file = key + "." + extension;
        await save(join(inbox, file), bytes);
      } catch (error) {
        if (!(error instanceof TelegramError && error.status === 400)) throw error;
        warning = "Telegram не отдал файл. Попробуй отправить его ещё раз.";
      }
    }
  } else if (message.caption !== undefined) {
    warning = "Этот тип вложения пока не поддерживается.";
  }
  if (warning && !text.trim()) return "Не сохранил. " + warning;

  // Из данных пересылки берём только дату. Автор и вложенная переписка не нужны.
  const entry = {
    messageId: message.message_id,
    receivedAt: new Date(message.date * 1000).toISOString(),
    originalSentAt: origin && new Date(origin.date * 1000).toISOString(),
    replyTo: message.reply_to_message?.message_id,
    album: message.media_group_id,
    text,
    file,
    warning,
  };
  await save(path, JSON.stringify(entry, null, 2) + "\n");
  return warning ? "Сохранил только подпись. " + warning : "Сохранено в Cube ✓";
}
