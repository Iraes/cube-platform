import type { AlgorithmTask } from '@/lib/runner/types';

export const wrapInParagraph: AlgorithmTask = {
  kind: 'algorithm',
  slug: 'wrap-in-paragraph',
  title: 'Wrap in paragraph',
  language: 'javascript',
  description: `Оберните каждую строку текста в теги \`<p>\` и \`</p>\`. Верните одну строку без пробелов и переносов между тегами. Пробелы внутри текста сохраните.

\`\`\`js
wrapInParagraph('раз\\nдва')
// '<p>раз</p><p>два</p>'
wrapInParagraph('')
// '<p></p>'
wrapInParagraph('а\\n\\nб')
// '<p>а</p><p></p><p>б</p>'
\`\`\`

**Допишите только одну функцию** — \`formatLine\`. В \`line\` уже лежит одна строка без переноса. Соберите абзац с помощью шаблонной строки и запишите его в \`result\`. Например, запись \`\${line}\` внутри обратных кавычек подставляет текст строки. Даже пустая строка получает пару тегов.

Вторая функция уже готова. Символ \`\\n\` означает перенос строки. Вызов \`split('\\n')\` делит текст по переносам, \`map(formatLine)\` обрабатывает каждую часть, а \`join('')\` соединяет абзацы без разделителя.`,
  starterCode: `function formatLine(line) {
  let result;
  // Запишите в result один абзац с тегами.

  return result;
}

function wrapInParagraph(text) {
  return text.split('\\n').map(formatLine).join('');
}

console.log(wrapInParagraph('раз\\nдва'));
`,
  tests: [
    { name: 'Пустая строка между переносами даёт отдельный абзац', fn: 'wrapInParagraph', input: ['а\n\nб'], expected: '<p>а</p><p></p><p>б</p>' },
    {
      name: "wrapInParagraph('Some\\nsimple multiline\\ntext') → '<p>Some</p><p>simple multiline</p><p>text</p>'",
      fn: 'wrapInParagraph',
      input: ['Some\nsimple multiline\ntext'],
      expected: '<p>Some</p><p>simple multiline</p><p>text</p>',
    },
    {
      name: "wrapInParagraph('some\\ntext') → '<p>some</p><p>text</p>'",
      fn: 'wrapInParagraph',
      input: ['some\ntext'],
      expected: '<p>some</p><p>text</p>',
    },
    {
      name: "Без переносов: wrapInParagraph('text') → '<p>text</p>'",
      fn: 'wrapInParagraph',
      input: ['text'],
      expected: '<p>text</p>',
    },
    {
      name: "Пробелы внутри строки сохраняются: wrapInParagraph('первая строка\\nвторая строка') → '<p>первая строка</p><p>вторая строка</p>'",
      fn: 'wrapInParagraph',
      input: ['первая строка\nвторая строка'],
      expected: '<p>первая строка</p><p>вторая строка</p>',
    },
    {
      name: "Пустая строка: wrapInParagraph('') → '<p></p>'",
      fn: 'wrapInParagraph',
      input: [''],
      expected: '<p></p>',
    },
  ],
};
