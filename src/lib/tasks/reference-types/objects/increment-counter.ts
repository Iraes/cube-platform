import type { AlgorithmTask } from '@/lib/runner/types';
export const incrementCounter: AlgorithmTask = {
  kind: 'algorithm', slug: 'increment-counter', title: 'Счётчик в объекте', language: 'javascript',
  description: `В объекте \`counter\` хранится число появлений каждого символа. Увеличьте счётчик символа \`key\` на единицу. Если символ встретился впервые, запишите \`1\`. Остальные свойства оставьте как есть. Готовая строка \`return counter;\` вернёт тот же объект.

\`\`\`js
increment({}, 'я')       // { я: 1 }
increment({ я: 2 }, 'я') // { я: 3 }
\`\`\`

Обращайтесь к свойству через \`counter[key]\`. Квадратные скобки подставят значение переменной \`key\`. Запись \`counter.key\` всегда искала бы свойство с именем «key».

Условие уже готово. Если свойства ещё нет, его значение равно \`undefined\` и выполнится первый блок. Во всех остальных случаях выполнится блок после \`else\`. Допишите по одному присваиванию в каждом.`,
  starterCode: `function increment(counter, key) {
  if (counter[key] === undefined) {
    // Запишите первое появление символа.
  } else {
    // Увеличьте имеющееся число на единицу.
  }
  return counter;
}

console.log(increment({ a: 2 }, 'a')); // { a: 3 }
`,
  tests: [
    { name: "Новый ключ: increment({}, 'a') → { a: 1 }", fn: 'increment', input: [{}, 'a'], expected: { a: 1 } },
    { name: "Существующий ключ: increment({ a: 1 }, 'a') → { a: 2 }", fn: 'increment', input: [{ a: 1 }, 'a'], expected: { a: 2 } },
    { name: "Соседние ключи не трогаются", fn: 'increment', input: [{ a: 3 }, 'b'], expected: { a: 3, b: 1 } },
    { name: "Ключом может быть пробел", fn: 'increment', input: [{}, ' '], expected: { ' ': 1 } },
  ],
};
