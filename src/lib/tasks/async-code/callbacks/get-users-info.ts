import type { AlgorithmTask } from '@/lib/runner/types';

export const getUsersInfo: AlgorithmTask = {
  kind: 'algorithm', slug: 'get-users-info', title: 'Данные пользователей по callback', language: 'javascript',
  description: `В \`getUsersInfo(db, onLoad)\` получите данные всех пользователей и один раз вызовите \`onLoad\` с массивом результатов.

- \`db.getUsersIds(callback)\` позже вызовет \`callback(ids)\`, где \`ids\` — массив идентификаторов.
- Для каждого идентификатора вызовите \`db.getUserInfo(id, callback)\`. Этот метод позже передаст в ваш колбэк объект пользователя.
- Ни один из этих методов не возвращает данные через \`return\`. Пишите следующий шаг внутри колбэка.

Сохраните **порядок идентификаторов**. Если первым в списке был пользователь А, а раньше загрузился Б, в ответе всё равно сначала должен идти А. Записывайте объект по исходному индексу и отдельно считайте готовые ответы. Для пустого списка сразу вызовите \`onLoad([])\`. Функция \`checkUsersInfo\` уже имитирует работу базы.`,
  starterCode: `function getUsersInfo(db, onLoad) {

}

function checkUsersInfo(ids, records) {
  return new Promise((resolve) => {
    const db = {
      getUsersIds(callback) { setTimeout(() => callback(ids.slice()), 1); },
      getUserInfo(id, callback) {
        const record = records[id];
        setTimeout(() => callback(record.user), record.delay);
      },
    };
    getUsersInfo(db, resolve);
  });
}
`,
  tests: [
    { name: 'Сохраняет порядок идентификаторов', fn: 'checkUsersInfo', input: [['u1', 'u2', 'u3'], { u1: { user: { name: 'Анна' }, delay: 10 }, u2: { user: { name: 'Борис' }, delay: 1 }, u3: { user: { name: 'Вера' }, delay: 5 } }], expected: [{ name: 'Анна' }, { name: 'Борис' }, { name: 'Вера' }] },
    { name: 'Возвращает пустой массив', fn: 'checkUsersInfo', input: [[], {}], expected: [] },
  ],
};
