import type { AlgorithmTask } from '@/lib/runner/types';
export const capitalizeWord: AlgorithmTask = {
  kind: 'algorithm', slug: 'capitalize-word', title: 'Слово с большой буквы', language: 'javascript',
  description: `Разминка перед задачей «Capitalize». Измените регистр одного слова. Первая буква должна стать заглавной, все остальные — строчными. Для одной буквы верните её заглавный вариант, для пустой строки — пустую строку.

\`\`\`js
capitalizeWord('мИР') // 'Мир'
capitalizeWord('я')   // 'Я'
capitalizeWord('')    // ''
\`\`\`

Соберите новую строку из двух частей и запишите её в \`result\`.

- \`word.slice(0, 1)\` берёт первый символ, а \`word.slice(1)\` — всё после него. Если символов нет, оба вызова дают пустую строку.
- \`'м'.toUpperCase()\` даёт \`'М'\`, а \`'ИР'.toLowerCase()\` даёт \`'ир'\`.
- Оператор \`+\` соединяет строки. Например, \`'М' + 'ир'\` даёт \`'Мир'\`.

**Почему важна пустая строка**

У пустой строки нет первого символа. Поэтому \`word[0]\` даст \`undefined\`, а вызов \`word[0].toUpperCase()\` закончится ошибкой \`TypeError\`. Метод \`slice(0, 1)\` в этом случае вернёт \`''\`. У пустой строки можно вызвать \`toUpperCase()\`, результатом снова будет \`''\`.`,
  starterCode: `function capitalizeWord(word) {
  let result;
  // Соберите слово и присвойте его переменной result.

  return result;
}

console.log(capitalizeWord('мИР')); // 'Мир'
console.log(capitalizeWord('')); // ''
`,
  tests: [
    { name: "capitalizeWord('мир') → 'Мир'", fn: 'capitalizeWord', input: ['мир'], expected: 'Мир' },
    { name: "Лишние заглавные убираются: capitalizeWord('ПРИВЕТ') → 'Привет'", fn: 'capitalizeWord', input: ['ПРИВЕТ'], expected: 'Привет' },
    { name: "Разнобой: capitalizeWord('пРиВеТ') → 'Привет'", fn: 'capitalizeWord', input: ['пРиВеТ'], expected: 'Привет' },
    { name: "Одна буква: capitalizeWord('a') → 'A'", fn: 'capitalizeWord', input: ['a'], expected: 'A' },
    { name: "Пустая строка: capitalizeWord('') → ''", fn: 'capitalizeWord', input: [''], expected: '' },
  ],
};
