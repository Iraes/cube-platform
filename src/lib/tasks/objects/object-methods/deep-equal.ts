import type { AlgorithmTask } from '@/lib/runner/types';

export const deepEqualTask: AlgorithmTask = {
  kind: 'algorithm', slug: 'deep-equal', title: 'Глубокое сравнение', language: 'javascript',
  description: `Реализуйте \`deepEqual(a, b)\`. Примитивы сравнивайте строго, а объекты и массивы — рекурсивно, независимо от порядка ключей. Корректно обработайте \`null\`.

Верните \`true\` или \`false\`. Сравниваются обычные объекты и массивы без циклических ссылок. У объектов должны совпадать собственные ключи и их значения. Для массивов важны длина и порядок элементов. Массив и обычный объект всегда различны. Значение \`null\` равно только \`null\`.

\`\`\`js
deepEqual({ x: [1] }, { x: [1] }) // true
deepEqual([1, 2], [2, 1]) // false
deepEqual([], {}) // false
\`\`\`

Различить массивы и объекты помогает \`Array.isArray\`. Наличие ключа проверяйте через \`Object.hasOwn(obj, key)\`.`,
  starterCode: `function deepEqual(a, b) {

}
`,
  tests: [
    { name: 'Пустой массив и пустой объект различны', fn: 'deepEqual', input: [[], {}], expected: false },
    { name: 'В массиве важен порядок', fn: 'deepEqual', input: [[1, 2], [2, 1]], expected: false },
    { name: 'Равные вложенные объекты', fn: 'deepEqual', input: [{ a: { b: 1 }, c: [2, 3] }, { c: [2, 3], a: { b: 1 } }], expected: true },
    { name: 'Разные вложенные значения', fn: 'deepEqual', input: [{ a: { b: 1 } }, { a: { b: 2 } }], expected: false },
    { name: 'Строго сравнивает примитивы', fn: 'deepEqual', input: [0, false], expected: false },
    { name: 'Корректно сравнивает null', fn: 'deepEqual', input: [null, null], expected: true },
    { name: 'Замечает дополнительное свойство', fn: 'deepEqual', input: [{ name: 'Misha' }, { name: 'Misha', extra: null }], expected: false },
  ],
};
