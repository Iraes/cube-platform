import Link from "next/link";
import { notFound } from "next/navigation";
import { ModulesList, type ModuleCard } from "@/components/ModulesList";
import {
  getCourseBlocks,
  getCourseBySlug,
  getCourseModules,
  getModules,
  getSteps,
} from "@/lib/content";
import { getUserProgress } from "@/lib/progress";
import { withPlural } from "@/lib/plural";
import { getSessionUser, requireUser } from "@/lib/session";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Курс не найден — Cube" };

  const [modules, user] = await Promise.all([getModules(), getSessionUser()]);
  const hasProgramModules = getCourseModules(modules, course.id).some((module) => !module.isDemoOnly);
  // Пустой курс виден только администратору — скрываем его и в заголовке вкладки
  if (!hasProgramModules && user?.role !== "admin") return { title: "Курс не найден — Cube" };

  return { title: `${course.title} — Cube` };
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;

  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const modules = await getModules();

  // Витринные модули на платформу не выводим — они живут только в демо
  const courseModules = getCourseModules(modules, course.id).filter((module) => !module.isDemoOnly);

  // Пустой курс — заготовка для наполнения. Ученику и преподавателю не
  // показываем (прямая ссылка даёт 404), администратор открывает его на
  // предпросмотр по ссылке из админки.
  if (courseModules.length === 0 && user.role !== "admin") notFound();

  const [blocks, progress] = await Promise.all([
    getCourseBlocks(),
    getUserProgress(user.id),
  ]);

  const cards: ModuleCard[] = courseModules.map((module) => ({
    slug: module.slug,
    title: module.title,
    description: module.description,
    lessonCount: module.lessons.length,
    taskCount: module.taskSlugs.length,
    steps: getSteps(module),
    blockId: module.blockId,
  }));

  const courseBlocks = blocks.filter((block) => block.courseId === course.id);
  const ungrouped = cards.filter((module) => !courseBlocks.some((block) => block.id === module.blockId));

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/"
        className="mb-4 inline-block text-[13px] text-muted transition-colors hover:text-accent"
      >
        ← Все курсы
      </Link>

      <h1 className="mb-2 text-2xl font-semibold tracking-tight text-text">{course.title}</h1>
      <p className="mb-8 max-w-xl text-[14px] leading-relaxed text-muted">
        {course.description ||
          `Программа курса: ${withPlural(courseModules.length, ["модуль", "модуля", "модулей"])}.`}
      </p>

      {cards.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface p-6 text-[13.5px] text-faint">
          В курсе пока нет модулей: владелец наполняет его в разделе управления.
        </p>
      ) : (
        <div className="space-y-10">
          {courseBlocks.map((block) => {
            const own = cards.filter((module) => module.blockId === block.id);
            if (own.length === 0) return null;
            return (
              <section key={block.id}>
                <div className="mb-4 border-l-2 border-accent pl-4">
                  <h2 className="text-[18px] font-semibold text-text">{block.title}</h2>
                  {block.description && (
                    <p className="mt-1 text-[13.5px] text-muted">{block.description}</p>
                  )}
                </div>
                <ModulesList modules={own} progress={progress} />
              </section>
            );
          })}

          {ungrouped.length > 0 && (
            <section>
              {courseBlocks.length > 0 && (
                <h2 className="mb-4 text-[15px] font-semibold text-muted">Другие модули</h2>
              )}
              <ModulesList modules={ungrouped} progress={progress} />
            </section>
          )}
        </div>
      )}
    </main>
  );
}
