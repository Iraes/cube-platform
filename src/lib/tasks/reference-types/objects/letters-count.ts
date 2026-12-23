import type { AlgorithmTask } from '@/lib/runner/types';

export const lettersCount: AlgorithmTask = {
  kind: 'algorithm',
  slug: 'letters-count',
  title: 'Letters Count',
  language: 'javascript',
  description: `Посчитайте, сколько раз встречается каждый символ строки. Заглавные и строчные буквы считайте вместе, ключи записывайте в нижнем регистре. Пробелы, цифры и знаки препинания тоже считаются. Для пустой строки верните пустой объект.

\`\`\`js
lettersCount('Аа 1!')
// { а: 2, ' ': 1, '1': 1, '!': 1 }
lettersCount('') // {}
\`\`\`

**Перебор уже написан.** \`str.toLowerCase()\` переводит строку в нижний регистр. Блок \`for...of\` повторяется для каждого символа, а \`key\` каждый раз содержит текущий символ.

Допишите только обновление \`counter[key]\`. В первом блоке \`if\` запишите единицу по новому ключу. В блоке \`else\` увеличьте прежнее число на один. После первой буквы в \`'Аа'\` получится \`{ а: 1 }\`, после второй — \`{ а: 2 }\`.`,
  starterCode: `function lettersCount(str) {
  const counter = {};
  for (const key of str.toLowerCase()) {
    if (counter[key] === undefined) {
      // Первое появление символа.
    } else {
      // Символ уже встречался.
    }
  }
  return counter;
}

console.log(lettersCount('Аа!')); // { а: 2, '!': 1 }
`,
  tests: [
    { name: 'Пробелы, цифры и знаки тоже считаются', fn: 'lettersCount', input: ['Аа 1! '], expected: { а: 2, ' ': 2, '1': 1, '!': 1 } },
    { name: "lettersCount('aAAbbccde') считает буквы без учёта регистра", fn: 'lettersCount', input: ['aAAbbccde'], expected: { a: 3, b: 2, c: 2, d: 1, e: 1 } },
    { name: "lettersCount('') → {}", fn: 'lettersCount', input: [''], expected: {} },
    { name: "lettersCount('JavaScript') корректно считает повторения", fn: 'lettersCount', input: ['JavaScript'], expected: { j: 1, a: 2, v: 1, s: 1, c: 1, r: 1, i: 1, p: 1, t: 1 } },
  ],
};
