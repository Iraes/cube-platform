export type Attachment = {
  file_id: string;
  file_size?: number;
  mime_type?: string;
};

export type Message = {
  message_id: number;
  date: number;
  chat: { id: number; type: string };
  from?: { id: number; is_bot: boolean };
  forward_origin?: { date: number };
  text?: string;
  caption?: string;
  photo?: Attachment[];
  document?: Attachment;
  voice?: Attachment;
  media_group_id?: string;
  reply_to_message?: { message_id: number };
};

export type Update = { update_id: number; message?: Message };

export class TelegramError extends Error {
  constructor(readonly status: number, readonly retryAfter = 0) {
    super(`Telegram API (HTTP ${status})`);
  }
}

export function telegramApi(token: string, request = fetch) {
  // Токен входит в URL. Не передаём наружу текст сетевых ошибок или тело ответа.
  async function call<T>(method: string, params: object = {}): Promise<T> {
    const response = await request(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
      signal: AbortSignal.timeout(40_000),
      redirect: "error",
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      throw new TelegramError(data.error_code ?? response.status, data.parameters?.retry_after);
    }
    return data.result;
  }

  return {
    me: () => call<{ id: number; username: string }>("getMe"),
    updates: (offset?: number) =>
      call<Update[]>("getUpdates", { offset, timeout: 25, allowed_updates: ["message"] }),
    reply: (chatId: number, text: string) =>
      call("sendMessage", { chat_id: chatId, text, disable_notification: true }),
    async download(file: Attachment) {
      const { file_path } = await call<{ file_path: string }>("getFile", { file_id: file.file_id });
      const response = await request(`https://api.telegram.org/file/bot${token}/${file_path}`, {
        signal: AbortSignal.timeout(60_000),
        redirect: "error",
      });
      if (!response.ok) throw new TelegramError(response.status);
      return new Uint8Array(await response.arrayBuffer());
    },
  };
}
