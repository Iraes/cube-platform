import { execFile } from "node:child_process";
import { join } from "node:path";

// В Windows используем системный curl с Schannel. На этой машине соединение
// с Telegram из встроенного fetch зависает ещё до завершения TLS.
export const windowsRequest: typeof fetch = async (input, init) => {
  const url = new URL(String(input));
  if (url.origin !== "https://api.telegram.org" || url.username || url.password) {
    throw new Error("Неверный адрес Telegram API");
  }
  const curl = join(process.env.SystemRoot ?? "C:\\Windows", "System32", "curl.exe");
  // Секрет в URL и данные запроса передаём по stdin, вне аргументов процесса.
  const config = [`url = ${JSON.stringify(url.href)}`];
  if (typeof init?.body === "string") {
    config.push('header = "Content-Type: application/json"', `data-raw = ${JSON.stringify(init.body)}`);
  }
  const args = [
    "-q", "--silent", "--globoff", "--max-time", "60", "--connect-timeout", "12",
    "--write-out", "%{http_code}", "--config", "-",
  ];
  return new Promise<Response>((resolve, reject) => {
    const child = execFile(curl, args, {
      windowsHide: true,
      encoding: "buffer",
      maxBuffer: 21 * 1024 * 1024,
      signal: init?.signal ?? undefined,
    }, (error, output) => {
      const status = Number(output?.subarray(-3).toString());
      if (error || !Number.isInteger(status) || status < 200 || status > 599) {
        reject(new Error("Не удалось получить ответ Telegram через Windows"));
        return;
      }
      const body = [204, 205, 304].includes(status) ? null : output.subarray(0, -3);
      resolve(new Response(body, { status }));
    });
    child.stdin?.on("error", () => reject(new Error("Не удалось передать запрос Telegram")));
    child.stdin?.end(config.join("\n") + "\n");
  });
};
