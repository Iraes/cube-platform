import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { telegramApi, type Message } from "./api";
import { collect } from "./inbox";

const owner = 7770000001;
const message: Message = {
  date: 1700000000,
  message_id: 38,
  chat: { id: owner, type: "private" },
  from: { id: owner, is_bot: false },
  text: "Не понимаю замыкания\nМожно ещё пример?",
};
const key = "1700000000-38";
const noFile = async () => assert.fail("Не должно быть запроса за вложением");

async function setup(t: TestContext) {
  const inbox = await mkdtemp(join(tmpdir(), "cube-telegram-"));
  t.after(() => rm(inbox, { recursive: true, force: true }));
  return inbox;
}

test("до привязки /start возвращает свой ID, чужие и групповые сообщения игнорируются", async (t) => {
  const inbox = await setup(t);
  const start = { ...message, text: "/start" };
  assert.match((await collect(start, undefined, inbox, noFile))!, new RegExp(String(owner)));
  assert.equal(await collect(message, undefined, inbox, noFile), undefined);
  assert.equal(await collect(start, 42, inbox, noFile), undefined);
  assert.equal(await collect(message, 42, inbox, noFile), undefined);
  const group = { ...message, chat: { id: owner, type: "group" } };
  assert.equal(await collect(group, owner, inbox, noFile), undefined);
  assert.match((await collect(start, owner, inbox, noFile))!, /Перешли/);
  assert.deepEqual(await readdir(inbox), []);
});

test("пересылка сохраняется один раз, без автора и цитируемой переписки", async (t) => {
  const inbox = await setup(t);
  const forwarded = {
    ...message,
    forward_origin: { date: 1699999999, sender_user: { id: 123, first_name: "Иван" } },
    reply_to_message: { message_id: 5, text: "личное" },
  };
  await collect(forwarded, owner, inbox, noFile);
  await collect({ ...forwarded, text: "повтор" }, owner, inbox, noFile);
  assert.deepEqual(await readdir(inbox), [key + ".json"]);
  const entry = JSON.parse(await readFile(join(inbox, key + ".json"), "utf8"));
  assert.deepEqual(entry, {
    messageId: 38,
    receivedAt: "2023-11-14T22:13:20.000Z",
    originalSentAt: "2023-11-14T22:13:19.000Z",
    replyTo: 5,
    text: message.text,
  });
  await collect({ ...forwarded, message_id: 39, text: "/start" }, owner, inbox, noFile);
  assert.equal((await readdir(inbox)).length, 2);
});

test("сбой загрузки допускает повтор, сохраняются подпись и большое фото", async (t) => {
  const inbox = await setup(t);
  const photo = {
    ...message, text: undefined, caption: "Ошибка в уроке",
    photo: [{ file_id: "small" }, { file_id: "big" }],
  };
  await assert.rejects(collect(photo, owner, inbox, async () => { throw new Error("Сбой"); }));
  assert.deepEqual(await readdir(inbox), []);
  await collect(photo, owner, inbox, async (file) => {
    assert.equal(file.file_id, "big");
    return new Uint8Array([1, 2]);
  });
  assert.deepEqual(await readFile(join(inbox, key + ".jpg")), Buffer.from([1, 2]));
  const entry = JSON.parse(await readFile(join(inbox, key + ".json"), "utf8"));
  assert.equal(entry.text, photo.caption);
  assert.equal(entry.file, key + ".jpg");
});

test("повторная доставка не возвращает разобранное сообщение во входящие", async (t) => {
  const inbox = await setup(t);
  const processed = await setup(t);
  const photo = { ...message, photo: [{ file_id: "photo" }] };
  await collect(photo, owner, processed, async () => new Uint8Array([1]));
  assert.equal(await collect(photo, owner, inbox, noFile, processed), undefined);
  assert.deepEqual(await readdir(inbox), []);
  await collect({ ...message, message_id: 39 }, owner, inbox, noFile, processed);
  assert.deepEqual(await readdir(inbox), ["1700000000-39.json"]);
});

test("нет ложного подтверждения для пустого сообщения и большого файла", async (t) => {
  const inbox = await setup(t);
  const empty = { ...message, text: " " };
  assert.match((await collect(empty, owner, inbox, noFile))!, /Не сохранил/);
  const big = { ...empty, document: { file_id: "doc", file_size: 30_000_000 } };
  assert.match((await collect(big, owner, inbox, noFile))!, /20 МБ/);
  assert.deepEqual(await readdir(inbox), []);
  const caption = { ...big, text: undefined, caption: "Лог" };
  assert.match((await collect(caption, owner, inbox, noFile))!, /только подпись/);
});

test("опрос Telegram, получение голосового и ответ через тестовый транспорт", async (t) => {
  const inbox = await setup(t);
  const voice = { ...message, text: undefined, voice: { file_id: "audio" } };
  const calls: string[] = [];
  const api = telegramApi("test", async (url, init) => {
    const method = String(url).split("/").at(-1)!;
    calls.push(method);
    const body = JSON.parse(String(init?.body ?? "{}"));
    if (method === "getUpdates") {
      assert.equal(body.offset, 11);
      return Response.json({ ok: true, result: [{ update_id: 11, message: voice }] });
    }
    if (method === "getFile") {
      assert.equal(body.file_id, "audio");
      return Response.json({ ok: true, result: { file_path: "voice/1.oga" } });
    }
    if (method === "1.oga") return new Response("audio");
    assert.equal(body.chat_id, owner);
    return Response.json({ ok: true, result: {} });
  });
  const [update] = await api.updates(11);
  const reply = await collect(update.message!, owner, inbox, api.download);
  await api.reply(owner, reply!);
  assert.deepEqual(calls, ["getUpdates", "getFile", "1.oga", "sendMessage"]);
  assert.equal(await readFile(join(inbox, key + ".ogg"), "utf8"), "audio");
});
