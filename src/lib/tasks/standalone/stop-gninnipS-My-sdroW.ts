import type { AlgorithmTask } from '@/lib/runner/types';

export const stopGninnipsMySdrow: AlgorithmTask = {
  kind: 'algorithm',
  slug: 'stop-gninnipS-My-sdroW',
  title: 'Stop gninnipS My sdroW!',
  language: 'javascript',
  description: `В каждом слове длиной **от пяти символов включительно** запишите символы в обратном порядке. Короткие слова, порядок слов и все пробелы оставьте как есть.

\`\`\`js
solution('дом кошка') // 'дом акшок'
solution('Hey fellow warriors')
// 'Hey wollef sroirraw'
\`\`\`

**Допишите только переворот одного слова.** В \`reverseLongWord\` уже есть проверка длины. Если \`word.length\` меньше пяти, \`return word;\` возвращает слово без изменений. До вашего кода дойдут только длинные слова.

- \`word.split('')\` разбивает слово на отдельные символы. Для \`'кот'\` получится \`['к', 'о', 'т']\`.
- Метод \`reverse()\` разворачивает этот список.
- Метод \`join('')\` склеивает символы без разделителя. Получится \`'ток'\`.

Внизу \`solution\` сама делит фразу по пробелам, применяет \`reverseLongWord\` к каждому слову через \`map\` и собирает фразу обратно.`,
  starterCode: `function reverseLongWord(word) {
  if (word.length < 5) {
    return word;
  }
  let result;
  // Запишите перевёрнутое слово в result.

  return result;
}

function solution(str) {
  return str.split(' ').map(reverseLongWord).join(' ');
}

console.log(solution('дом кошка')); // 'дом акшок'
`,
  tests: [
    { name: 'Ровно пять букв уже нужно перевернуть, четыре — оставить', input: ['море  кошка'], expected: 'море  акшок' },
    { name: 'Пустая строка остаётся пустой', input: [''], expected: '' },
    { name: "solution('Hey fellow warriors') === 'Hey wollef sroirraw'", input: ['Hey fellow warriors'], expected: 'Hey wollef sroirraw' },
    { name: "solution('This is a test') === 'This is a test'", input: ['This is a test'], expected: 'This is a test' },
    { name: "solution('This is another test') === 'This is rehtona test'", input: ['This is another test'], expected: 'This is rehtona test' },
  ],
};
