import type { AlgorithmTask } from '@/lib/runner/types';

export const reverseString: AlgorithmTask = {
  kind: 'algorithm',
  slug: 'reverse-string',
  title: 'Перевернуть строку',
  language: 'javascript',
  description: `Напишите функцию \`solution(str)\`, которая возвращает строку, записанную задом наперёд.

\`\`\`js
solution('привет'); // 'тевирп'
solution('abc');    // 'cba'
\`\`\`

Пустая строка останется пустой. Один символ тоже не изменится.

1. Вызов \`str.split('')\` разделит строку на символы. Например, из \`'аб'\` получится \`['а', 'б']\`.
2. У полученного массива вызовите метод \`reverse()\`. Символы поменяются местами.
3. Метод \`join('')\` соединит символы без разделителя. Запишите получившуюся строку в \`result\`.`,
  starterCode: `function solution(str) {
  let result;
  // Запишите в result перевёрнутую строку.

  return result;
}

console.log(solution('abc')); // 'cba'
`,
  tests: [
    { name: "solution('привет') === 'тевирп'", input: ['привет'], expected: 'тевирп' },
    { name: "solution('abc') === 'cba'", input: ['abc'], expected: 'cba' },
    { name: "Один символ: solution('a') === 'a'", input: ['a'], expected: 'a' },
    { name: "Пустая строка: solution('') === ''", input: [''], expected: '' },
  ],
};
