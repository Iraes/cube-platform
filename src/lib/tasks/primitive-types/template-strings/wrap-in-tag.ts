import type { AlgorithmTask } from '@/lib/runner/types';
export const wrapInTag: AlgorithmTask = {
  kind: 'algorithm', slug: 'wrap-in-tag', title: 'Обернуть в тег', language: 'javascript',
  description: `Соберите строку из открывающего тега, текста и закрывающего тега. В \`tag\` приходит имя без скобок. В закрывающем теге перед именем поставьте \`/\`. Сохраните текст и все его пробелы.

\`\`\`js
wrapInTag('h1', 'Привет')
// '<h1>Привет</h1>'
wrapInTag('span', '')
// '<span></span>'
\`\`\`

Запишите результат в \`result\`. В шаблонной строке между обратными кавычками конструкция \`\${имя}\` подставляет значение переменной. Например,

\`\`\`js
const name = 'Аня';
const message = \`Привет, \${name}!\`;
// 'Привет, Аня!'
\`\`\`

Здесь имя тега понадобится дважды, а текст — один раз.`,
  starterCode: `function wrapInTag(tag, text) {
  let result;
  // Соберите строку из tag и text.

  return result;
}

console.log(wrapInTag('p', 'Привет')); // '<p>Привет</p>'
`,
  tests: [
    { name: "wrapInTag('p', 'Привет') → '<p>Привет</p>'", fn: 'wrapInTag', input: ['p', 'Привет'], expected: '<p>Привет</p>' },
    { name: "wrapInTag('h1', 'Заголовок') → '<h1>Заголовок</h1>'", fn: 'wrapInTag', input: ['h1', 'Заголовок'], expected: '<h1>Заголовок</h1>' },
    { name: "Пустой текст: wrapInTag('span', '') → '<span></span>'", fn: 'wrapInTag', input: ['span', ''], expected: '<span></span>' },
    { name: "Пробелы внутри сохраняются", fn: 'wrapInTag', input: ['p', 'два слова'], expected: '<p>два слова</p>' },
  ],
};
