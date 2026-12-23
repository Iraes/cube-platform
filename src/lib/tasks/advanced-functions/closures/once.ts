import type { AlgorithmTask } from '@/lib/runner/types';
export const onceTask: AlgorithmTask = {
  kind: 'algorithm', slug: 'once', title: 'Once', language: 'javascript',
  description: `Функция \`once(fn)\` должна вернуть новую функцию. При первом вызове передайте полученный аргумент в \`fn\` и верните её результат. При всех последующих вызовах возвращайте \`undefined\`, не вызывая \`fn\` повторно.

\`\`\`js
function double(x) { return x * 2; }
const run = once(double);
run(2) // 4
run(3) // undefined
\`\`\`

Храните признак первого вызова в переменной внутри \`once\`, доступной возвращённой функции. Результат первого вызова может быть нулём. Каждый вызов \`once\` создаёт независимую функцию. Оставьте \`checkOnce\` без изменений.`,
  starterCode: `function once(fn) {

}

function checkOnce(values) {
  const calls = [];
  const wrapped = once((value) => {
    calls.push(value);
    return value * 2;
  });
  const results = values.map((value) => wrapped(value));
  return { calls, results };
}
`,
  tests: [
    { name: 'Исходная функция вызывается только один раз', fn: 'checkOnce', input: [[2, 4, 6]], expected: { calls: [2], results: [4, undefined, undefined] } },
    { name: 'Первый вызов может получить ноль', fn: 'checkOnce', input: [[0, 1]], expected: { calls: [0], results: [0, undefined] } },
  ],
};
