import type { AlgorithmTask } from '@/lib/runner/types';
export const arithmetic: AlgorithmTask = {
  kind: 'algorithm', slug: 'arithmetic', title: 'Arithmetic', language: 'javascript',
  description: `Функция \`arithmetic(a, b, operator)\` получает два числа и название операции. Верните результат в том же порядке, в каком переданы числа.

- \`'add'\` — сложить числа.
- \`'subtract'\` — вычесть \`b\` из \`a\`.
- \`'multiply'\` — умножить \`a\` на \`b\`.
- \`'divide'\` — разделить \`a\` на \`b\`.
- Любая другая строка — вернуть значение \`NaN\`.

Например, \`arithmetic(5, 2, 'divide')\` даёт \`2.5\`. Добавьте ветки \`case\` по образцу. После \`return\` вызов завершается, поэтому \`break\` здесь не нужен. Ветка \`default\` сработает, если совпадений нет.`,
  starterCode: `function arithmetic(a, b, operator) {
  switch (operator) {
    case 'add':
      return a + b;
    // Добавьте оставшиеся операции.
    default:
      return NaN;
  }
}

console.log(arithmetic(5, 2, 'divide')); // 2.5
`,
  tests: [
    { name: 'Сложение', fn: 'arithmetic', input: [5, 2, 'add'], expected: 7 },
    { name: 'Вычитание', fn: 'arithmetic', input: [5, 2, 'subtract'], expected: 3 },
    { name: 'Умножение', fn: 'arithmetic', input: [5, 2, 'multiply'], expected: 10 },
    { name: 'Деление', fn: 'arithmetic', input: [5, 2, 'divide'], expected: 2.5 },
    { name: 'Неизвестный оператор → NaN', fn: 'arithmetic', input: [5, 2, 'unknown'], expected: Number.NaN },
  ],
};
