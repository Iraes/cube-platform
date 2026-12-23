import type { AlgorithmTask } from '@/lib/runner/types';
export const formatDateTask: AlgorithmTask = {
  kind: 'algorithm', slug: 'format-date', title: 'Дата в формате ДД.ММ.ГГГГ', language: 'javascript',
  description: `Функция \`formatDate(date)\` получает объект \`Date\`. Верните дату по UTC в формате \`ДД.ММ.ГГГГ\`. Для 5 января 2024 года ожидается строка \`'05.01.2024'\`.

- \`date.getUTCDate()\` даёт день месяца.
- \`date.getUTCMonth()\` нумерует месяцы с нуля. Прибавьте единицу.
- \`date.getUTCFullYear()\` даёт год.
- \`String(value).padStart(2, '0')\` дополнит однозначное число нулём слева.

Используйте методы с UTC, чтобы дата не зависела от часового пояса компьютера.`,
  starterCode: `function formatDate(date) {

}
`,
  tests: [
    { name: '31 декабря 2000 → 31.12.2000', fn: 'formatDate', input: [new Date('2000-12-31T00:00:00Z')], expected: '31.12.2000' },
    { name: 'Однозначный день и месяц дополняются нулём: 5 января 2024 → 05.01.2024', fn: 'formatDate', input: [new Date('2024-01-05T00:00:00Z')], expected: '05.01.2024' },
    { name: 'Октябрь — двузначный месяц: 9 октября 2019 → 09.10.2019', fn: 'formatDate', input: [new Date('2019-10-09T00:00:00Z')], expected: '09.10.2019' },
    { name: 'Високосный день: 29 февраля 2024 → 29.02.2024', fn: 'formatDate', input: [new Date('2024-02-29T00:00:00Z')], expected: '29.02.2024' },
  ],
};
