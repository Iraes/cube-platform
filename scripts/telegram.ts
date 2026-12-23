import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { parseEnv } from "node:util";
import { telegramApi, TelegramError } from "./telegram/api";
import { collect } from "./telegram/inbox";
import { windowsRequest } from "./telegram/windows";

const config = ".env.telegram.local";

function settings() {
  const env = existsSync(config) ? parseEnv(readFileSync(config, "utf8")) : {};
  const token = (process.env.TELEGRAM_BOT_TOKEN ?? env.TELEGRAM_BOT_TOKEN)?.trim();
  const id = (process.env.TELEGRAM_OWNER_ID ?? env.TELEGRAM_OWNER_ID)?.trim();
  const owner = Number(id);
  if (!token || !/^\d+:[\w-]+$/.test(token)) {
    throw new ConfigError(`Укажи TELEGRAM_BOT_TOKEN от @BotFather в ${config}.`);
  }
  if (id && (!/^\d+$/.test(id) || !Number.isSafeInteger(owner) || owner <= 0)) {
    throw new ConfigError("В TELEGRAM_OWNER_ID нужен числовой ID из ответа бота на /start.");
  }
  return { token, owner: id ? owner : undefined };
}

class ConfigError extends Error {}

async function main() {
  const { token, owner } = settings();
  const api = telegramApi(token, process.platform === "win32" ? windowsRequest : fetch);
  const bot = await api.me();
  const inbox = join(".telegram", "inbox", String(bot.id));
  const processed = join(".telegram", "processed", String(bot.id));
  console.log(`Бот https://t.me/${bot.username} запущен. Для остановки нажми Ctrl+C.`);
  if (!owner) console.log("Отправь боту /start и укажи свой ID в файле настроек.");

  let offset: number | undefined;
  for (;;) {
    try {
      const updates = await api.updates(offset);
      for (const { message, update_id } of updates) {
        // Перечитываем настройки для привязки без перезапуска процесса.
        const current = settings();
        if (current.token !== token) throw new ConfigError("Токен изменился. Перезапусти бота.");
        if (message) {
          const reply = await collect(message, current.owner, inbox, api.download, processed);
          if (reply) {
            try {
              await api.reply(message.chat.id, reply);
            } catch {
              console.warn("Не удалось отправить ответ в Telegram.");
            }
          }
        }
        // Подтверждаем при следующем запросе только обработанные сообщения.
        offset = update_id + 1;
      }
    } catch (error) {
      if (error instanceof ConfigError) throw error;
      if (error instanceof TelegramError && [401, 404, 409].includes(error.status)) throw error;
      const seconds = error instanceof TelegramError ? Math.max(5, error.retryAfter) : 5;
      console.warn(`Не удалось получить или сохранить сообщения. Повтор через ${seconds} с.`);
      await sleep(seconds * 1000);
    }
  }
}

main().catch((error) => {
  if (error instanceof ConfigError) console.error(error.message);
  else if (error instanceof TelegramError && error.status === 409) {
    console.error("Уже запущен другой экземпляр бота или настроен вебхук.");
  } else {
    console.error("Не удалось подключиться к Telegram. Проверь сеть и токен бота.");
  }
  process.exitCode = 1;
});
