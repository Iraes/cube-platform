import type { AlgorithmTask } from '@/lib/runner/types';
export const safeNumber: AlgorithmTask = {
  kind: 'algorithm', slug: 'safe-number', title: 'Безопасное число', language: 'javascript',
  description: `Преобразуйте \`value\` в число с помощью \`Number(value)\`. Если преобразовать значение не удалось, ответом должен быть ноль.

**Допишите одну строку.** Присвойте переменной \`number\` результат преобразования. Для этого замените \`let number;\` на \`let number = выражение;\`, подставив нужное выражение.

- \`Number('3.5')\` даёт число \`3.5\`.
- \`Number(true)\` даёт \`1\`.
- \`Number('кот')\` даёт специальное значение \`NaN\`.

**Что уже сделано**

\`Number.isNaN(number)\` даёт \`true\`, только если в переменной именно \`NaN\`. Сравнение \`number === NaN\` всегда даёт \`false\`.

При \`true\` выполняется код внутри \`if\`. Команда \`return 0;\` отдаёт ноль и завершает вызов. В остальных случаях выполняется последняя строка функции и возвращается полученное число.`,
  starterCode: `function safeNumber(value) {
  let number; // Присвойте сюда результат преобразования value.

  if (Number.isNaN(number)) {
    return 0;
  }
  return number;
}

console.log(safeNumber('3.5')); // 3.5
console.log(safeNumber('кот')); // 0
`,
  tests: [
    { name: "Отрицательное число сохраняет знак", fn: 'safeNumber', input: ['-12'], expected: -12 },
    { name: "safeNumber('42') → 42", fn: 'safeNumber', input: ['42'], expected: 42 },
    { name: "safeNumber('3.5') → 3.5", fn: 'safeNumber', input: ['3.5'], expected: 3.5 },
    { name: "Не число: safeNumber('привет') → 0", fn: 'safeNumber', input: ['привет'], expected: 0 },
    { name: 'safeNumber(undefined) → 0', fn: 'safeNumber', input: [undefined], expected: 0 },
    { name: 'safeNumber(true) → 1', fn: 'safeNumber', input: [true], expected: 1 },
  ],
};
