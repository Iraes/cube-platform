import type { AlgorithmTask } from '@/lib/runner/types';

export const fizzBuzz: AlgorithmTask = {
  kind: 'algorithm',
  slug: 'fizz-buzz',
  title: 'FizzBuzz',
  language: 'javascript',
  description: `Функция \`solution(n)\` получает целое число от нуля и выше. В заготовке цикл уже перебирает числа от 1 до \`n\` включительно. Для каждого числа выберите первое подходящее правило.

- если делится и на 3, и на 5 — строка \`'FizzBuzz'\`;
- если делится только на 3 — строка \`'Fizz'\`;
- если делится только на 5 — строка \`'Buzz'\`;
- иначе — само число (именно число, не строка).

\`\`\`js
solution(5);  // [1, 2, 'Fizz', 4, 'Buzz']
solution(15); // [..., 13, 14, 'FizzBuzz']
\`\`\`

При \`n = 0\` получится пустой массив \`[]\`. Переменная \`i\` хранит текущее число, а \`value\` — то, что попадёт в ответ. Меняйте только \`value\`. Готовая строка с \`push\` добавит её значение в конец массива.

Проверка \`i % 3 === 0\` означает делимость на 3 без остатка. Знак \`&&\` объединяет два условия, которые должны выполняться одновременно. Первая подходящая ветка \`if\` выполнится, остальные \`else if\` будут пропущены. Поэтому у числа 15 сначала проверьте оба делителя вместе.`,
  starterCode: `function solution(n) {
  const result = [];
  for (let i = 1; i <= n; i++) {
    let value = i;
    // Если нужно, замените value на подходящую строку.

    result.push(value);
  }
  return result;
}

console.log(solution(5));
`,
  tests: [
    {
      name: "solution(5) → [1, 2, 'Fizz', 4, 'Buzz']",
      input: [5],
      expected: [1, 2, 'Fizz', 4, 'Buzz'],
    },
    {
      name: "solution(15) заканчивается на 'FizzBuzz'",
      input: [15],
      expected: [
        1,
        2,
        'Fizz',
        4,
        'Buzz',
        'Fizz',
        7,
        8,
        'Fizz',
        'Buzz',
        11,
        'Fizz',
        13,
        14,
        'FizzBuzz',
      ],
    },
    { name: 'solution(1) → [1]', input: [1], expected: [1] },
    { name: 'solution(0) → []', input: [0], expected: [] },
  ],
};
