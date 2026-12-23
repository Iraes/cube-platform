import type { AlgorithmTask } from '@/lib/runner/types';

export const defaultTo: AlgorithmTask = {
  kind: 'algorithm',
  slug: 'default-to',
  title: 'Default To',
  language: 'javascript',
  description: `Верните запасное значение \`defaultValue\`, только когда \`value\` равно \`null\`, \`undefined\` или \`NaN\`. Во всех остальных случаях верните само \`value\` без преобразований.

\`\`\`js
defaultTo(null, 10)      // 10
defaultTo(undefined, 10) // 10
defaultTo(NaN, 10)       // 10
defaultTo('текст', 10)   // 'текст'
defaultTo(false, 10)     // false
defaultTo('', 10)        // ''
defaultTo(0, 10)         // 0
\`\`\`

**Допишите два условия по образцу.** Первый блок уже обрабатывает \`null\`. В скобках после \`if\` стоит проверка. Если она верна, \`return\` сразу отдаёт запасное значение и завершает вызов.

- Для \`undefined\` используйте строгое сравнение \`===\`, как в первом блоке.
- Для \`NaN\` есть готовая проверка \`Number.isNaN(value)\`. Она даёт \`true\` только для самого \`NaN\`. Преобразовывать строки в числа здесь не нужно.`,
  starterCode: `function defaultTo(value, defaultValue) {
  if (value === null) {
    return defaultValue;
  }
  // Добавьте такие же блоки для undefined и NaN.

  return value;
}

console.log(defaultTo(undefined, 10)); // 10
console.log(defaultTo(0, 10)); // 0
`,
  tests: [
    { name: 'false сохраняется', fn: 'defaultTo', input: [false, 10], expected: false },
    { name: 'Пустая строка сохраняется', fn: 'defaultTo', input: ['', 10], expected: '' },
    { name: "defaultTo('text', 'X') → 'text'", fn: 'defaultTo', input: ['text', 'X'], expected: 'text' },
    {
      name: "defaultTo(1, 10) → 1",
      fn: 'defaultTo',
      input: [1, 10],
      expected: 1,
    },
    {
      name: "defaultTo(NaN, 'this is NaN') → 'this is NaN'",
      fn: 'defaultTo',
      input: [NaN, 'this is NaN'],
      expected: 'this is NaN',
    },
    {
      name: "defaultTo(undefined, 10) → 10",
      fn: 'defaultTo',
      input: [undefined, 10],
      expected: 10,
    },
    { name: "defaultTo(null, 10) → 10", fn: 'defaultTo', input: [null, 10], expected: 10 },
    { name: "Ноль — не пустое значение: defaultTo(0, 10) → 0", fn: 'defaultTo', input: [0, 10], expected: 0 },
  ],
};
