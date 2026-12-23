import type { AlgorithmTask } from '@/lib/runner/types';
export const moveToStart: AlgorithmTask = {
  kind: 'algorithm', slug: 'move-to-start', title: 'Move To Start', language: 'javascript',
  description: `Реализуйте \`moveToStart(arr, n)\`: перенесите \`n\` элементов с конца массива в начало и верните новый массив. Исходный массив изменять нельзя. Если \`n >= arr.length\`, верните новую копию в исходном порядке.

Число \`n\` — целое и неотрицательное. При нуле тоже верните копию без перестановки. Например, \`moveToStart([1, 2, 3, 4], 2)\` даёт \`[3, 4, 1, 2]\`. Порядок внутри каждой части сохраняется.

Метод \`arr.slice(start, end)\` копирует элементы от \`start\` до \`end\`, исключая правую границу. Без \`end\` копирует до конца. Соединить две части можно через \`part1.concat(part2)\`.`,
  starterCode: `function moveToStart(arr, n) {

}
`,
  tests: [
    { name: 'Переносит три элемента с конца', fn: 'moveToStart', input: [[1, 2, 3, 4, 5], 3], expected: [3, 4, 5, 1, 2] },
    { name: 'n больше длины сохраняет порядок', fn: 'moveToStart', input: [[1, 2, 3], 10], expected: [1, 2, 3] },
    { name: 'n = 0 сохраняет порядок', fn: 'moveToStart', input: [[1, 2, 3], 0], expected: [1, 2, 3] },
  ],
};
