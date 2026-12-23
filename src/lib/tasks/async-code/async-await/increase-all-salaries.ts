import type { AlgorithmTask } from '@/lib/runner/types';

export const increaseAllSalaries: AlgorithmTask = {
  kind: 'algorithm', slug: 'increase-all-salaries', title: 'Повышение зарплат с async/await', language: 'javascript',
  description: `В \`increaseSalaries(api)\` обновите зарплаты сотрудников по порядку. Все методы объекта \`api\` возвращают промисы. Дожидайтесь их через \`await\`.

1. Получите массив сотрудников через \`api.getEmployees()\`. У каждого есть \`id\`, \`name\`, \`salary\`. Один раз вычислите среднее по исходным зарплатам, разделив их сумму на число сотрудников.
2. Если зарплата строго ниже средней, умножьте её на 1.2. Если равна средней или выше, умножьте на 1.1. Округлите через \`Math.round\`.
3. Передайте новую сумму в \`api.setEmployeeSalary(id, salary)\`. Метод вернёт обновлённого сотрудника. Вызовите \`api.notifyEmployee(id, text)\` с его именем и новой зарплатой.
4. Если повышение не удалось, передайте пойманную ошибку в \`api.notifyAdmin(error)\`. Пропустите уведомление сотрудника и продолжайте со следующим.
5. В конце вызовите \`api.sendBudgetToAccounting(total)\` один раз. В \`total\` входят полные новые зарплаты только успешно обновлённых сотрудников. Верните количество успешных повышений.

**Текст уведомления** проверяется целиком. Подставьте имя и сумму вместо значений в примере, сохранив пробелы и знаки препинания.

\`Hello, Анна! Congratulations, your new salary is 120!\`

Например, для зарплат 100 и 200 среднее равно 150. При двух успешных повышениях бюджет равен 120 + 220 = 340, ответ — 2. Если второе повышение не удалось, бюджет равен 120, ответ — 1. Оставьте \`checkIncreaseSalaries\` без изменений.`,
  starterCode: `async function increaseSalaries(api) {

}

async function checkIncreaseSalaries(employees, failingIds) {
  const state = { employees: employees.map((item) => ({ ...item })), notices: [], adminErrors: [], budget: null };
  const api = {
    getEmployees: async () => state.employees.map((item) => ({ ...item })),
    setEmployeeSalary: async (id, salary) => {
      if (failingIds.includes(id)) throw new Error('raise ' + id + ' failed');
      const employee = state.employees.find((item) => item.id === id);
      employee.salary = salary;
      return { ...employee };
    },
    notifyEmployee: async (id, text) => { state.notices.push({ id, text }); },
    notifyAdmin: async (error) => { state.adminErrors.push(error.message); },
    sendBudgetToAccounting: async (budget) => { state.budget = budget; },
  };
  const count = await increaseSalaries(api);
  return { count, employees: state.employees, notices: state.notices, adminErrors: state.adminErrors, budget: state.budget };
}
`,
  tests: [
    { name: 'Повышает зарплаты и отправляет бюджет', fn: 'checkIncreaseSalaries', input: [[{ id: 1, name: 'Анна', salary: 100 }, { id: 2, name: 'Борис', salary: 200 }], []], expected: { count: 2, employees: [{ id: 1, name: 'Анна', salary: 120 }, { id: 2, name: 'Борис', salary: 220 }], notices: [{ id: 1, text: 'Hello, Анна! Congratulations, your new salary is 120!' }, { id: 2, text: 'Hello, Борис! Congratulations, your new salary is 220!' }], adminErrors: [], budget: 340 } },
    { name: 'Продолжает работу после ошибки одного сотрудника', fn: 'checkIncreaseSalaries', input: [[{ id: 1, name: 'Анна', salary: 100 }, { id: 2, name: 'Борис', salary: 200 }], [2]], expected: { count: 1, employees: [{ id: 1, name: 'Анна', salary: 120 }, { id: 2, name: 'Борис', salary: 200 }], notices: [{ id: 1, text: 'Hello, Анна! Congratulations, your new salary is 120!' }], adminErrors: ['raise 2 failed'], budget: 120 } },
  ],
};
