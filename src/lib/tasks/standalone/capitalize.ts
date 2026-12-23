import type { AlgorithmTask } from '@/lib/runner/types';

export const capitalize: AlgorithmTask = {
  kind: 'algorithm',
  slug: 'capitalize',
  title: 'Capitalize',
  language: 'javascript',
  description: `В каждом слове сделайте первую букву заглавной, а остальные строчными. Верните всю фразу. Сохраните все пробелы, в том числе повторяющиеся. Пустая строка остаётся пустой.

\`\`\`js
capitalize('sOme RanDoM sTRING')
// 'Some Random String'
capitalize('я  дОмА')
// 'Я  Дома'
\`\`\`

**Работайте с одним словом.** Допишите только функцию \`formatWord\`. Переменная \`word\` уже содержит очередное слово. Если вы решали «Слово с большой буквы», здесь можно использовать тот же код.

1. Возьмите первую букву через \`word.slice(0, 1)\` и сделайте её заглавной методом \`toUpperCase()\`.
2. Возьмите остаток через \`word.slice(1)\` и переведите его в нижний регистр методом \`toLowerCase()\`.
3. Соедините части через \`+\` и присвойте результат переменной \`result\`.

**Как обрабатывается вся фраза**

Готовая функция \`capitalize\` делит строку по пробелам с помощью \`split(' ')\`. Затем \`map(formatWord)\` применяет ваш код к каждой части, а \`join(' ')\` собирает фразу обратно. Между соседними пробелами получается пустая часть. Оба вызова \`slice\` для неё дадут пустую строку.`,
  starterCode: `function formatWord(word) {
  let result;
  // Здесь обработайте одно слово.

  return result;
}

// Обработка всей фразы уже готова.
function capitalize(str) {
  return str.split(' ').map(formatWord).join(' ');
}

console.log(capitalize('sOme RanDoM sTRING'));
`,
  tests: [
    { name: 'Пробелы по краям и между словами сохраняются', fn: 'capitalize', input: [' я  дОмА '], expected: ' Я  Дома ' },
    {
      name: "capitalize('sOme RanDoM sTRING') → 'Some Random String'",
      fn: 'capitalize',
      input: ['sOme RanDoM sTRING'],
      expected: 'Some Random String',
    },
    {
      name: "capitalize('строка с ЗАГЛАВНЫМИ') → 'Строка С Заглавными'",
      fn: 'capitalize',
      input: ['строка с ЗАГЛАВНЫМИ'],
      expected: 'Строка С Заглавными',
    },
    { name: "Одно слово: capitalize('hello') → 'Hello'", fn: 'capitalize', input: ['hello'], expected: 'Hello' },
    { name: "Пустая строка: capitalize('') → ''", fn: 'capitalize', input: [''], expected: '' },
  ],
};
