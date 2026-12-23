import type { AlgorithmTask } from '@/lib/runner/types';
export const numbersByParity: AlgorithmTask = {
  kind: 'algorithm', slug: 'numbers-by-parity', title: 'Parity', language: 'javascript',
  description: `Реализуйте \`getNumbersByParity(data, parity)\`. Для \`'even'\` верните новый массив чётных чисел, для \`'odd'\` — нечётных. Оба аргумента всегда корректны.

Сохраните порядок и повторы. Если подходящих чисел нет, верните \`[]\`. Ноль чётный. Для отрицательных чисел остаток тоже бывает отрицательным. Например, \`-3 % 2\` равно \`-1\`. У любого нечётного числа остаток отличается от нуля.

\`\`\`js
getNumbersByParity([-3, 0, 5], 'odd')
// [-3, 5]
\`\`\``,
  starterCode: `function getNumbersByParity(data, parity) {

}
`,
  tests: [
    { name: 'Нечётные могут быть отрицательными и повторяться', fn: 'getNumbersByParity', input: [[-3, 0, 5, -3], 'odd'], expected: [-3, 5, -3] },
    { name: 'Возвращает чётные числа', fn: 'getNumbersByParity', input: [[1, 2, 3, 4, 5, 6], 'even'], expected: [2, 4, 6] },
    { name: 'Возвращает нечётные числа', fn: 'getNumbersByParity', input: [[1, 2, 3, 4, 5, 6], 'odd'], expected: [1, 3, 5] },
    { name: 'Работает с отрицательными числами и нулём', fn: 'getNumbersByParity', input: [[-3, -2, -1, 0], 'even'], expected: [-2, 0] },
  ],
};
