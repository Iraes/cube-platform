import type { AlgorithmTask } from '@/lib/runner/types';

export const sumTwoNumbers: AlgorithmTask = {
  kind: 'algorithm',
  slug: 'sum-two-numbers',
  title: 'Сумма двух чисел',
  language: 'javascript',
  description: `Сложите два числа \`a\` и \`b\` и запишите сумму в переменную \`result\`. Функция \`solution\` уже объявлена. Допишите одну строку между комментарием и \`return\`.

\`\`\`js
solution(2, 3);   // 5
solution(-4, 10); // 6
\`\`\`

Запись \`result = выражение;\` сохраняет результат вычисления. Для сложения используйте знак \`+\`. Работайте с переменными, потому что при каждом вызове числа могут быть разными.

Готовая строка \`return result;\` отдаёт ответ. Нажмите «Запустить». Внизу редактора уже есть вызов \`console.log\`, который покажет сумму 2 и 3. Когда справа появится 5, нажмите «Отправить на проверку», чтобы проверить остальные примеры.`,
  starterCode: `function solution(a, b) {
  let result;
  // Присвойте переменной result сумму a и b.

  return result;
}

console.log(solution(2, 3)); // 5
`,
  tests: [
    { name: 'solution(2, 3) === 5', input: [2, 3], expected: 5 },
    { name: 'solution(-4, 10) === 6', input: [-4, 10], expected: 6 },
    { name: 'solution(0, 0) === 0', input: [0, 0], expected: 0 },
    { name: 'Дробные числа: solution(1.5, 2.25) === 3.75', input: [1.5, 2.25], expected: 3.75 },
  ],
};
