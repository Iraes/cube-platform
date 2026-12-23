import type { AlgorithmTask } from '@/lib/runner/types';
export const balancedBrackets: AlgorithmTask = {
  kind: 'algorithm', slug: 'balanced-brackets', title: 'Are Brackets Balanced', language: 'javascript',
  description: `Реализуйте \`areBracketsBalanced(str)\` для строки из круглых скобок. Каждой открывающей скобке должна соответствовать закрывающая, а закрывающая не может идти раньше открывающей. Пустая строка корректна.

Верните \`true\` для правильной строки, \`false\` для неправильной. Считайте незакрытые скобки слева направо. При \`(\` прибавляйте единицу, при \`)\` вычитайте. Если счётчик стал отрицательным, сразу выполните \`return false;\`. Например, у \`')('\` в конце получится ноль, но первая скобка уже закрывает несуществующую пару.

\`\`\`js
areBracketsBalanced('(())()') // true
areBracketsBalanced(')(')     // false
areBracketsBalanced('(()')    // false
\`\`\``,
  starterCode: `function areBracketsBalanced(str) {
  let count = 0;
  // Проверьте каждую скобку. При ошибке верните false сразу.

  return count === 0;
}

console.log(areBracketsBalanced(')(')); // false
`,
  tests: [
    { name: 'Пустая строка корректна', fn: 'areBracketsBalanced', input: [''], expected: true },
    { name: 'Вложенные и соседние пары корректны', fn: 'areBracketsBalanced', input: ['(())()'], expected: true },
    { name: 'Закрывающая раньше открывающей', fn: 'areBracketsBalanced', input: [')('], expected: false },
    { name: 'Незакрытая скобка', fn: 'areBracketsBalanced', input: ['(()'], expected: false },
  ],
};
