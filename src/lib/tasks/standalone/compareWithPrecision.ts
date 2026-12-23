import type { AlgorithmTask } from '@/lib/runner/types';

export const compareWithPrecision: AlgorithmTask = {
  kind: 'algorithm',
  slug: 'compare-with-precision',
  title: 'compareWithPrecision',
  language: 'javascript',
  description: `Верните \`true\`, если расстояние между числами \`a\` и \`b\` **не превышает** допустимую погрешность \`precision\`. Иначе верните \`false\`.

Погрешность — это максимально допустимая разница. Она всегда равна нулю или больше. Считать знаки после запятой и округлять числа не нужно.

**Пример.** Между 10 и 13 расстояние 3.

- При допуске 5 ответ \`true\`.
- При допуске 3 тоже \`true\`. Граница входит в допуск.
- При допуске 2 ответ \`false\`.

**Что записать в заготовку**

1. В \`distance\` запишите модуль разности чисел. Модуль убирает знак минус. Например, \`Math.abs(-3)\` и \`Math.abs(3)\` дают \`3\`. Порядок чисел роли не играет.
2. В \`result\` запишите результат сравнения. Оператор \`<=\` означает «меньше или равно» и сразу даёт \`true\` или \`false\`.

Это полезно для дробей. В JavaScript \`0.1 + 0.2\` чуть больше \`0.3\`, но разница меньше \`0.0001\`. При таком допуске ответ будет \`true\`.`,
  starterCode: `function compareWithPrecision(a, b, precision) {
  let distance; // Запишите сюда расстояние между a и b.
  let result;   // Сравните расстояние с precision.
  return result;
}

console.log(compareWithPrecision(10, 13, 3)); // true
console.log(compareWithPrecision(10, 13, 2)); // false
`,
  tests: [
    { name: 'Между 10 и 13 ровно 3. При допуске 3 ответ true', fn: 'compareWithPrecision', input: [10, 13, 3], expected: true },
    { name: 'При нулевом допуске равные числа подходят', fn: 'compareWithPrecision', input: [5, 5, 0], expected: true },
    { name: 'Между 13 и 10 расстояние 3. При допуске 2 ответ false', fn: 'compareWithPrecision', input: [13, 10, 2], expected: false },
    {
      name: "compareWithPrecision(0.1 + 0.2, 0.3, 0.0001) → true",
      fn: 'compareWithPrecision',
      input: [0.1 + 0.2, 0.3, 0.0001],
      expected: true,
    },
    {
      name: "Разница больше погрешности: compareWithPrecision(1, 1.5, 0.1) → false",
      fn: 'compareWithPrecision',
      input: [1, 1.5, 0.1],
      expected: false,
    },
    {
      name: "Порядок аргументов не важен: compareWithPrecision(0.3, 0.1 + 0.2, 0.0001) → true",
      fn: 'compareWithPrecision',
      input: [0.3, 0.1 + 0.2, 0.0001],
      expected: true,
    },
    {
      name: "Равные числа: compareWithPrecision(5, 5, 0.001) → true",
      fn: 'compareWithPrecision',
      input: [5, 5, 0.001],
      expected: true,
    },
  ],
};
