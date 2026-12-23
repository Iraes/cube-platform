import type { AlgorithmTask } from '@/lib/runner/types';
export const singleFizzBuzz: AlgorithmTask = {
  kind: 'algorithm', slug: 'single-fizzbuzz', title: 'FizzBuzz: одно число', language: 'javascript',
  description: `Функция \`fizzbuzz(number)\` получает одно целое число. Выберите первый подходящий ответ.

1. Делится и на 3, и на 5 — верните строку \`'FizzBuzz'\`.
2. Делится только на 3 — \`'Fizz'\`.
3. Делится только на 5 — \`'Buzz'\`.
4. Иначе верните исходное число.

Оператор \`%\` даёт остаток от деления. Например, \`15 % 3 === 0\` означает, что 15 делится на 3 без остатка. Объединить две проверки можно через \`&&\` («и»).

Добавьте условия вида \`if (условие) { return 'ответ'; }\` перед последней строкой. Первый выполненный \`return\` завершает вызов, поэтому для 15 важно сначала проверить оба делителя вместе.`,
  starterCode: `function fizzbuzz(number) {
  // Добавьте условия для трёх строк.

  return number;
}

console.log(fizzbuzz(15)); // 'FizzBuzz'
`,
  tests: [
    { name: '3 → Fizz', fn: 'fizzbuzz', input: [3], expected: 'Fizz' },
    { name: '10 → Buzz', fn: 'fizzbuzz', input: [10], expected: 'Buzz' },
    { name: '15 → FizzBuzz', fn: 'fizzbuzz', input: [15], expected: 'FizzBuzz' },
    { name: '7 → 7', fn: 'fizzbuzz', input: [7], expected: 7 },
  ],
};
