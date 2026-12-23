import type { AlgorithmTask } from '@/lib/runner/types';

export const daysBetweenDates: AlgorithmTask = {
  kind: 'algorithm', slug: 'days-between-dates', title: 'Дни между датами', language: 'javascript',
  description: `Функция \`getDaysBetweenDates(first, second)\` возвращает число полных промежутков по 24 часа между двумя моментами времени. Порядок дат не важен. За 36 часов получится 1 день, за 23 часа — 0.

Даты передаются строкой вида \`'2020-01-02'\`, числом миллисекунд от начала 1970 года или объектом \`Date\`.

1. Если передано меньше двух аргументов, выбросьте \`TypeError\`. Количество аргументов доступно через \`arguments.length\`. Ошибку можно вызвать командой \`throw new TypeError();\`.
2. Вызов \`new Date(value).getTime()\` даст время в миллисекундах. Для неверной даты верните \`NaN\`.
3. Возьмите модуль разности через \`Math.abs\`. В сутках \`24 * 60 * 60 * 1000\` миллисекунд. Отбросить неполный день поможет \`Math.floor\`.`,
  starterCode: `function getDaysBetweenDates(first, second) {

}
`,
  tests: [
    { name: 'Обратный порядок, 36 часов дают один полный день', fn: 'getDaysBetweenDates', input: [129600000, 0], expected: 1 },
    { name: 'Считает соседние даты', fn: 'getDaysBetweenDates', input: ['2020-01-01', '2020-01-02'], expected: 1 },
    { name: 'Учитывает полные дни между Date', fn: 'getDaysBetweenDates', input: [new Date('2011-07-02T06:00:00Z'), new Date('2012-07-02T18:00:00Z')], expected: 366 },
    { name: 'Работает с timestamp', fn: 'getDaysBetweenDates', input: [1409796000000, 1409925600000], expected: 1 },
    { name: 'Невалидная дата возвращает NaN', fn: 'getDaysBetweenDates', input: ['2020-01-01', 'дата'], expected: Number.NaN },
    { name: 'Требует два аргумента', fn: 'getDaysBetweenDates', input: [null], throws: 'TypeError' },
  ],
};
