/**
 * Прогон эталонных решений вводных задач через настоящий скрипт воркера.
 *
 * Эталон проходит все проверки, а одной заготовки для сдачи недостаточно.
 * В первых уроках заполняем только те места, которые оставлены ученику.
 */
import vm from 'node:vm';
import { buildWorkerSource } from '@/lib/runner/workerHarness';
import { getTask } from '@/lib/tasks';
import type { AlgorithmTask } from '@/lib/runner/types';

const out = (s: string) => process.stdout.write(s + '\n');
process.on('unhandledRejection', () => {});

function toSource(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';
  if (typeof value === 'number') return Number.isNaN(value) ? 'NaN' : String(value);
  if (typeof value === 'string' || typeof value === 'boolean') return JSON.stringify(value);
  if (value instanceof Date) return 'new Date(' + value.getTime() + ')';
  if (Array.isArray(value)) return '[' + value.map(toSource).join(',') + ']';
  if (typeof value === 'object') {
    return '{' + Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => JSON.stringify(k) + ':' + toSource(v)).join(',') + '}';
  }
  return 'undefined';
}

function guarded(timer: typeof setTimeout) {
  return (fn: (...args: unknown[]) => void, ms?: number, ...args: unknown[]) =>
    (timer as any)(() => { try { fn(...args); } catch { /* ожидаемо для пустых заготовок */ } }, ms);
}

function run(code: string, tests: unknown[]): Promise<any> {
  return new Promise((resolve) => {
    const host: any = { postMessage: (m: any) => m.type === 'done' && resolve(m) };
    const quiet = { log: () => {}, info: () => {}, warn: () => {}, error: () => {}, debug: () => {} };
    const ctx: any = vm.createContext({
      hostSelf: host, hostConsole: quiet,
      setTimeout: guarded(setTimeout), clearTimeout, Date,
    });
    try {
      vm.runInContext(
        'var self = hostSelf; var console = hostConsole; var structuredClone = function (v) { return v; };'
          + 'var localTests = ' + toSource(tests) + ';',
        ctx,
      );
      vm.runInContext(buildWorkerSource(code), ctx);
      Promise.resolve(ctx.self.onmessage({ data: { tests: ctx.localTests, mode: 'submit' } }))
        .catch((e: any) => resolve({ results: [], error: { message: String(e) } }));
    } catch (e) {
      resolve({ results: [], error: { message: String(e) } });
    }
  });
}

/** Из стартового кода убираем пустые заготовки, служебные функции оставляем */
function helpersOnly(starter: string): string {
  return starter
    .replace(/async\s+function\s+\w+\s*\([^)]*\)\s*\{\s*\}/g, '')
    .replace(/function\s+\w+\s*\([^)]*\)\s*\{\s*\}/g, '')
    .replace(/class\s+\w+\s+extends\s+\w+\s*\{\s*\}/g, '')
    .replace(/function\s+collectOrder\s*\(log\)\s*\{\s*\}/g, '');
}

const fillStarter: Record<string, (code: string) => string> = {
  'swap-values': code => code.replace('  // Начните', '  let copy = a; a = b; b = copy;\n  // Начните'),
  'safe-number': code => code.replace('let number;', 'let number = Number(value);'),
  'default-to': code => code.replace('  return value;', `  if (value === undefined) return defaultValue;
  if (Number.isNaN(value)) return defaultValue;
  return value;`),
  'round-to': code => code.replace('let result;', 'let result = Number(value.toFixed(digits));'),
  'compare-with-precision': code => code
    .replace('let distance;', 'let distance = Math.abs(a - b);')
    .replace('let result;', 'let result = distance <= precision;'),
  'capitalize-word': formatWord,
  'capitalize': formatWord,
  'stop-gninnipS-My-sdroW': code => code.replace('let result;', "let result = word.split('').reverse().join('');"),
  'wrap-in-tag': code => code.replace('let result;', 'let result = `<${tag}>${text}</${tag}>`;'),
  'wrap-in-paragraph': code => code.replace('let result;', 'let result = `<p>${line}</p>`;'),
  'increment-counter': updateCounter,
  'letters-count': updateCounter,
  'final-grade': code => code.replace('  return 0;', `  if (exam > 90 || projects > 10) return 100;
  if (exam > 75 && projects >= 5) return 90;
  if (exam > 50 && projects >= 2) return 75;
  return 0;`),
  'single-fizzbuzz': code => code.replace('  return number;', `  if (number % 15 === 0) return 'FizzBuzz';
  if (number % 3 === 0) return 'Fizz';
  if (number % 5 === 0) return 'Buzz';
  return number;`),
  'arithmetic': code => code.replace('    default:', `    case 'subtract': return a - b;
    case 'multiply': return a * b;
    case 'divide': return a / b;
    default:`),
  'count-brackets': code => code.replace('  return count;', `  for (const ch of str) count += ch === '(' ? 1 : -1;
  return count;`),
  'balanced-brackets': code => code.replace('  return count === 0;', `  for (const ch of str) {
    count += ch === '(' ? 1 : -1;
    if (count < 0) return false;
  }
  return count === 0;`),
  'find-all-idx': code => code.replace('  return indices;', `  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === value) indices.push(i);
  }
  return indices;`),
  'create-usernames': code => code.replace('  // Верните массив пользователей с полем username.', "  return users.map(user => ({ ...user, username: user.firstName.toLowerCase() + user.lastName.slice(0, 1).toLowerCase() + (currentYear - user.age) }));"),
  'count-chars': code => code
    .replace('// Запишите первое появление символа.', 'counts[ch] = 1;')
    .replace('// Увеличьте счётчик символа на один.', 'counts[ch] += 1;'),
  'filter-even': code => code.replace('    // Если n чётное, добавьте его в result.', '    if (n % 2 === 0) result.push(n);'),
  'fizz-buzz': code => code.replace('    // Если нужно, замените value на подходящую строку.', "    if (i % 15 === 0) value = 'FizzBuzz'; else if (i % 3 === 0) value = 'Fizz'; else if (i % 5 === 0) value = 'Buzz';"),
  'reverse-string': code => code.replace('  // Запишите в result перевёрнутую строку.', "  result = str.split('').reverse().join('');"),
  'sum-two-numbers': code => code.replace('  // Присвойте переменной result сумму a и b.', '  result = a + b;'),
};

function formatWord(code: string) {
  return code.replace('let result;', 'let result = word.slice(0, 1).toUpperCase() + word.slice(1).toLowerCase();');
}

function updateCounter(code: string) {
  return code.replace(/if \(counter\[key\] === undefined\) \{[^}]*\} else \{[^}]*\}/,
    'if (counter[key] === undefined) { counter[key] = 1; } else { counter[key] += 1; }');
}

const solutions: Record<string, string> = {
  'numbers-by-parity': `function getNumbersByParity(data, parity) {
    return data.filter(n => parity === 'even' ? n % 2 === 0 : n % 2 !== 0);
  }`,
  'most-senior': `function getMostSenior(humans) {
    const max = Math.max(...humans.map(human => human.age));
    return humans.filter(human => human.age === max);
  }`,
  'days-between-dates': `function getDaysBetweenDates(first, second) {
    if (arguments.length < 2) throw new TypeError();
    return Math.floor(Math.abs(new Date(first) - new Date(second)) / 86400000);
  }`,
  'format-date': `function formatDate(date) {
    const pad = x => String(x).padStart(2, '0');
    return [pad(date.getUTCDate()), pad(date.getUTCMonth() + 1), date.getUTCFullYear()].join('.');
  }`,
  'deep-equal': `function deepEqual(a, b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
  }`,
  'to-positive-number': `function toPositiveNumber(value) {
    if (typeof value !== 'number' || Number.isNaN(value)) throw new TypeError('Ожидалось число');
    if (value < 0) throw new RangeError('Число не может быть отрицательным');
    return value;
  }`,
  'safe-parse': `function safeParse(text, fallback) {
    try { return JSON.parse(text); } catch (error) { return fallback; }
  }`,
  'validation-error': `class ValidationError extends Error {
    constructor(message, field) {
      super(message);
      this.name = 'ValidationError';
      this.field = field;
    }
  }
  function validateAge(value) {
    if (typeof value !== 'number' || Number.isNaN(value) || value < 0 || value > 150) {
      throw new ValidationError('Возраст должен быть числом от 0 до 150', 'age');
    }
    return value;
  }`,
  'read-one-file': `function readSize(name, getFileSize, onDone) {
    getFileSize(name, (size) => onDone(size));
  }`,
  'make-promise': `function makePromise(value, shouldFail, delay) {
    return new Promise((resolve, reject) => {
      setTimeout(() => (shouldFail ? reject(new Error(value)) : resolve(value)), delay);
    });
  }`,
  'sum-async': `async function sumAsync(api) {
    const first = await api.getFirst();
    const second = await api.getSecond();
    return first + second;
  }`,
  'execution-order': `function collectOrder(log) {
    log('первая');
    Promise.resolve().then(() => log('микрозадача'));
    setTimeout(() => log('таймер'), 0);
    log('последняя');
  }`,
};

async function main() {
  let failed = 0;
  for (const slug of [...Object.keys(fillStarter), ...Object.keys(solutions)]) {
    const task = getTask(slug) as AlgorithmTask | undefined;
    if (!task) { out('НЕТ ЗАДАЧИ ' + slug); failed += 1; continue; }

    const empty = await run(task.starterCode, task.tests);
    const emptyPassed = empty.results.filter((r: any) => r.passed).length;

    const code = fillStarter[slug]?.(task.starterCode) ?? (helpersOnly(task.starterCode) + '\n' + solutions[slug]);
    const res = await run(code, task.tests);
    const bad = res.results.filter((r: any) => !r.passed);

    if (res.error || bad.length > 0 || res.results.length !== task.tests.length) {
      failed += 1;
      out('\nFAIL ' + slug + (res.error ? '   ' + res.error.message : ''));
      for (const r of bad) out('   ✗ ' + r.name + '\n       ' + (r.error ?? 'получено: ' + JSON.stringify(r.actual)));
    } else {
      out('OK   ' + slug.padEnd(20) + ' проверок ' + res.results.length +
          ', пустая заготовка проходит ' + emptyPassed);
      if (emptyPassed === task.tests.length) { out('       ВНИМАНИЕ: задачу можно сдать пустой'); failed += 1; }
    }
  }
  out(failed === 0 ? '\nВсе вводные задачи в порядке' : '\nПроблемных: ' + failed);
  if (failed) process.exit(1);
}

main();
