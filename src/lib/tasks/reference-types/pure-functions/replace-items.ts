import type { AlgorithmTask } from '@/lib/runner/types';
export const replaceItems: AlgorithmTask = {
  kind: 'algorithm', slug: 'replace-items', title: 'Replace Items', language: 'javascript',
  description: `Обе функции заменяют **все** элементы, строго равные \`item\` (сравнение через \`===\`), на \`replaceItem\`. Порядок и остальные элементы сохраняются.

- \`replaceItemsClear(arr, item, replaceItem)\` возвращает новый массив с заменами и не изменяет исходный;
- \`replaceItemsMutate(arr, item, replaceItem)\` изменяет входной массив и возвращает его же.

В этой задаче проверки вызывают обе функции отдельно.

Например, для аргументов \`[2, '2', 2], 2, 'а'\` обе функции вернут \`['а', '2', 'а']\`. После первой исходный массив останется прежним, после второй он будет содержать замены.

Сделать копию можно через \`arr.slice()\`. Запись \`arr[i] = новоеЗначение\` меняет элемент на позиции \`i\`. Даже если совпадений нет, первая функция должна вернуть копию, а вторая — сам исходный массив.`,
  starterCode: `function replaceItemsClear(arr, item, replaceItem) {

}

function replaceItemsMutate(arr, item, replaceItem) {

}
`,
  tests: [
    { name: 'Чистая функция заменяет все совпадения', fn: 'replaceItemsClear', input: [[1, 2, 3, 4, 2], 2, 'a'], expected: [1, 'a', 3, 4, 'a'] },
    { name: 'Чистая функция работает без совпадений', fn: 'replaceItemsClear', input: [[1, 2], 9, 0], expected: [1, 2] },
    { name: 'Мутирующая функция заменяет все совпадения', fn: 'replaceItemsMutate', input: [[1, 2, 3, 4, 2], 2, 'a'], expected: [1, 'a', 3, 4, 'a'] },
  ],
};
