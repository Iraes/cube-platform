import type { AlgorithmTask } from '@/lib/runner/types';
export const finalGrade: AlgorithmTask = {
  kind: 'algorithm', slug: 'final-grade', title: 'Final Grade', language: 'javascript',
  description: `Определите итоговую оценку по баллу за экзамен \`exam\` и числу сданных проектов \`projects\`. Выберите **первое** подходящее правило сверху вниз.

- 100, если \`exam > 90\` или \`projects > 10\`;
- 90, если \`exam > 75\` и \`projects >= 5\`;
- 75, если \`exam > 50\` и \`projects >= 2\`;
- 0 в остальных случаях.

Условие «или» записывают через \`||\`, «и» — через \`&&\`. Знак \`>\` исключает границу, а \`>=\` включает её. Например, при 90 баллах и 5 проектах оценка равна 90. При 91 балле и тех же проектах уже 100.

Пишите условия вида \`if (условие) { return оценка; }\`. Команда \`return\` сразу завершает вызов. В конце уже стоит ответ на случай, когда ни одно правило не подошло.`,
  starterCode: `function finalGrade(exam, projects) {
  // Проверьте по очереди условия для 100, 90 и 75 баллов.

  return 0;
}

console.log(finalGrade(90, 5)); // 90
`,
  tests: [
    { name: 'Ровно 90 баллов и 5 проектов дают 90', fn: 'finalGrade', input: [90, 5], expected: 90 },
    { name: 'Ровно 75 баллов и 10 проектов дают 75', fn: 'finalGrade', input: [75, 10], expected: 75 },
    { name: 'Высокая оценка за экзамен → 100', fn: 'finalGrade', input: [99, 0], expected: 100 },
    { name: 'Больше 10 проектов → 100', fn: 'finalGrade', input: [10, 15], expected: 100 },
    { name: '85 баллов и 5 проектов → 90', fn: 'finalGrade', input: [85, 5], expected: 90 },
    { name: '55 баллов и 3 проекта → 75', fn: 'finalGrade', input: [55, 3], expected: 75 },
    { name: '55 баллов без проектов → 0', fn: 'finalGrade', input: [55, 0], expected: 0 },
  ],
};
