import type { AlgorithmTask } from '@/lib/runner/types';
export const swapValues: AlgorithmTask = {
  kind: 'algorithm', slug: 'swap-values', title: 'Обмен значений', language: 'javascript',
  description: `Поменяйте значения переменных \`a\` и \`b\` местами. Например, если сначала \`a = 6\` и \`b = 15\`, в конце должно быть \`a = 15\` и \`b = 6\`.

**Пишите только между комментариями.** Строки с \`//\` — подсказки, JavaScript их пропускает.

1. Сохраните исходное значение \`a\` в новой переменной. Запись \`let copy = x;\` сохраняет значение \`x\` под именем \`copy\`.
2. Запишите в \`a\` значение \`b\`.
3. Верните сохранённое значение в \`b\`.

**Как проверить себя**

Нажмите «Запустить». Вызов \`swapValues(6, 15)\` подставит эти числа вместо \`a\` и \`b\`. Готовая строка \`return [a, b];\` отдаст пару значений, а \`console.log\` покажет её справа. Должно получиться \`[15, 6]\`.

«Отправить на проверку» вызовет функцию с разными значениями, в том числе со строками. Сами числа из примера в решение вписывать не нужно.`,
  starterCode: `function swapValues(a, b) {
  // Начните здесь. Сохраните a, пока оно не изменилось.

  // Ниже всё готово.
  return [a, b];
}

console.log(swapValues(6, 15));
`,
  tests: [
    { name: 'swapValues(1, 2) → [2, 1]', fn: 'swapValues', input: [1, 2], expected: [2, 1] },
    { name: "swapValues('первый', 'второй') → ['второй', 'первый']", fn: 'swapValues', input: ['первый', 'второй'], expected: ['второй', 'первый'] },
    { name: 'Одинаковые значения: swapValues(0, 0) → [0, 0]', fn: 'swapValues', input: [0, 0], expected: [0, 0] },
    { name: 'swapValues(null, undefined) → [undefined, null]', fn: 'swapValues', input: [null, undefined], expected: [undefined, null] },
  ],
};
