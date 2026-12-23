import Link from "next/link";
import { ProgressRing } from "@/components/ProgressRing";
import { getCourseModules, getCourseSteps, getCourses, getModules } from "@/lib/content";
import { getUserProgress } from "@/lib/progress";
import { withPlural } from "@/lib/plural";
import { requireUser } from "@/lib/session";

export default async function Home() {
  const user = await requireUser();
  const [courses, modules, progress] = await Promise.all([
    getCourses(),
    getModules(),
    getUserProgress(user.id),
  ]);

  const read = new Set(progress.readLessons);
  const solved = new Set(progress.solvedTasks);

  // Витринные модули в программу не входят, а курс без модулей ученику
  // показывать нечего: React заведён заранее и наполняется постепенно
  const cards = courses
    .map((course) => {
      const own = getCourseModules(modules, course.id).filter((module) => !module.isDemoOnly);
      const steps = getCourseSteps(own);
      return {
        course,
        moduleCount: own.length,
        lessonCount: own.reduce((sum, module) => sum + module.lessons.length, 0),
        taskCount: own.reduce((sum, module) => sum + module.taskSlugs.length, 0),
        done: steps.filter((step) =>
          step.kind === "lesson" ? read.has(step.id) : solved.has(step.id),
        ).length,
        total: steps.length,
      };
    })
    .filter((card) => card.moduleCount > 0);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="mb-2 text-2xl font-semibold tracking-tight text-text">Курсы</h1>
      <p className="mb-8 max-w-xl text-[14px] leading-relaxed text-muted">
        Курс — это программа целиком: внутри блоки, в блоках модули. Модуль проходит подряд:
        сначала видео и статьи, затем задачи по пройденному. Код выполняется прямо в браузере.
      </p>

      {cards.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface p-6 text-[13.5px] text-faint">
          Курсы пока не наполнены. Их заводит владелец платформы в разделе управления.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <li key={card.course.id}>
              <Link
                href={`/courses/${card.course.slug}`}
                prefetch={false}
                className="flex h-full flex-col rounded-lg border border-border bg-surface p-5 transition-colors hover:border-accent hover:bg-surface-2"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-faint">
                    курс
                  </span>
                  <ProgressRing done={card.done} total={card.total} />
                </div>

                <h2 className="text-[16.5px] font-semibold text-text">{card.course.title}</h2>

                {card.course.description && (
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                    {card.course.description}
                  </p>
                )}

                <p className="mt-auto pt-4 text-[12px] text-faint">
                  {withPlural(card.moduleCount, ["модуль", "модуля", "модулей"])} ·{" "}
                  {withPlural(card.lessonCount, ["урок", "урока", "уроков"])} ·{" "}
                  {withPlural(card.taskCount, ["задача", "задачи", "задач"])}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
