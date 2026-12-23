import type { AlgorithmTask } from '@/lib/runner/types';
export const roundTo: AlgorithmTask = {
  kind: 'algorithm', slug: 'round-to', title: 'Округление до знака', language: 'javascript',
  description: `Округлите число \`value\` до \`digits\` знаков после запятой. В переменную \`result\` запишите ответ **в виде числа**.

Например, \`roundTo(3.14159, 2)\` возвращает \`3.14\`. Если \`digits\` равно нулю, округляйте до целого.

1. Метод \`value.toFixed(digits)\` округляет число и возвращает строку. Например, для семи и двух знаков получится \`'7.00'\`.
2. Преобразуйте эту строку обратно в число с помощью \`Number(...)\`. Получится \`7\`.

В следующей задаче будет другая операция. Там нужно измерить расстояние между числами, округлять их не придётся.`,
  starterCode: `function roundTo(value, digits) {
  let result;
  // Округлите value и запишите число в result.

  return result;
}

console.log(roundTo(3.14159, 2)); // 3.14
`,
  tests: [
    { name: 'roundTo(3.14159, 2) → 3.14', fn: 'roundTo', input: [3.14159, 2], expected: 3.14 },
    { name: 'roundTo(10.5678, 1) → 10.6', fn: 'roundTo', input: [10.5678, 1], expected: 10.6 },
    { name: 'Целое остаётся целым: roundTo(7, 2) → 7', fn: 'roundTo', input: [7, 2], expected: 7 },
    { name: 'roundTo(0.1 + 0.2, 2) → 0.3', fn: 'roundTo', input: [0.1 + 0.2, 2], expected: 0.3 },
    { name: 'Возвращается число, а не строка', fn: 'roundTo', input: [2.5, 0], expected: 3 },
  ],
};
