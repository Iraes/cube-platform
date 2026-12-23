import type { AlgorithmTask } from '@/lib/runner/types';
export const findAllIdx: AlgorithmTask = {
  kind: 'algorithm', slug: 'find-all-idx', title: 'Find All Indexes', language: 'javascript',
  description: `Соберите в порядке возрастания все позиции, на которых в массиве \`arr\` встречается значение \`value\`. Первая позиция имеет номер 0. Если совпадений нет, верните пустой массив.

\`\`\`js
findAllIdx([1, '1', 1], 1) // [0, 2]
findAllIdx([3, 5], 4)     // []
\`\`\`

- Переберите индексы от \`0\` до \`arr.length - 1\`. Длина массива хранится в \`arr.length\`.
- \`arr[i]\` — элемент на позиции \`i\`. Сравнивайте через \`===\`, чтобы различать число \`1\` и строку \`'1'\`.
- Вызов \`indices.push(i)\` добавит в конец результата номер позиции.`,
  starterCode: `function findAllIdx(arr, value) {
  const indices = [];
  // Добавьте индексы всех совпадений.

  return indices;
}

console.log(findAllIdx([1, '1', 1], 1)); // [0, 2]
`,
  tests: [
    { name: 'Находит все индексы', fn: 'findAllIdx', input: [[1, 0, 1, 0, 0, 1], 0], expected: [1, 3, 4] },
    { name: 'Нет совпадений → []', fn: 'findAllIdx', input: [[1, 1], 0], expected: [] },
    { name: 'Использует строгое сравнение', fn: 'findAllIdx', input: [[1, '1', 1], 1], expected: [0, 2] },
  ],
};
