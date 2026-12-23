import type { AlgorithmTask } from '@/lib/runner/types';
export const partitionTask: AlgorithmTask = {
  kind: 'algorithm', slug: 'partition', title: 'Partition', language: 'javascript',
  description: `Распределите элементы \`array\` по двум группам, сохраняя исходные значения и их порядок. Верните массив из двух массивов.

1. Вызовите \`callback(element)\` для очередного элемента. Если результат в условии \`if\` даёт истину, положите сам элемент в первый массив, иначе во второй.
2. Если \`callback\` не передали, проверяйте в \`if\` сам элемент.

\`\`\`js
partition([0, '0', false, 2])
// [['0', 2], [0, false]]
\`\`\`

Число \`0\`, пустая строка, \`false\`, \`null\`, \`undefined\` и \`NaN\` дают ложь. Непустая строка \`'0'\` и даже пустой объект дают истину. Для пустого массива ответ \`[[], []]\`. Входной массив и служебную функцию \`checkPartition\` не меняйте.`,
  starterCode: `function partition(array, callback) {

}

function checkPartition(array, mode) {
  const callback = mode === 'greater3'
    ? (element) => element > 3
    : mode === 'active'
      ? (element) => element.active
      : undefined;
  return partition(array, callback);
}
`,
  tests: [
    { name: 'Разделяет числа по условию > 3', fn: 'checkPartition', input: [[1, 2, 3, 4, 5, 6], 'greater3'], expected: [[4, 5, 6], [1, 2, 3]] },
    { name: 'Без колбэка разделяет truthy и falsey', fn: 'checkPartition', input: [[0, 1, 2, {}, false, '', '0'], 'truthy'], expected: [[1, 2, {}, '0'], [0, false, '']] },
    { name: 'Работает с объектами', fn: 'checkPartition', input: [[{ user: 'fred', active: true }, { user: 'barney', active: false }], 'active'], expected: [[{ user: 'fred', active: true }], [{ user: 'barney', active: false }]] },
  ],
};
