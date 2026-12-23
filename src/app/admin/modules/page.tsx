import Link from "next/link";
import { ModuleCreateForm } from "@/components/admin/ModuleCreateForm";
import { CourseBlockCreateForm } from "@/components/admin/CourseBlockCreateForm";
import { CourseCreateForm } from "@/components/admin/CourseCreateForm";
import {
  deleteCourseAction,
  deleteCourseBlockAction,
  moveCourseAction,
  moveCourseBlockAction,
  moveModuleAction,
  setBlockCourseAction,
  setModuleBlockAction,
  setModuleCourseAction,
  updateCourseAction,
} from "@/lib/actions/admin";
import { getCourseBlocks, getCourses, getModules } from "@/lib/content";
import { withPlural } from "@/lib/plural";

const arrowClass =
  "text-[11px] leading-none text-faint transition-colors hover:text-accent disabled:opacity-30";

const selectClass =
  "h-8 max-w-52 rounded-md border border-border bg-bg px-2 text-[12.5px] text-text outline-none focus:border-accent";

/** ▲▼ для перестановки в пределах своего списка */
function Mover({
  action,
  idField,
  id,
  disabledUp,
  disabledDown,
}: {
  action: (formData: FormData) => Promise<void>;
  idField: string;
  id: string;
  disabledUp: boolean;
  disabledDown: boolean;
}) {
  return (
    <div className="flex flex-col">
      {(["up", "down"] as const).map((direction) => (
        <form action={action} key={direction}>
          <input type="hidden" name={idField} value={id} />
          <input type="hidden" name="direction" value={direction} />
          <button
            type="submit"
            disabled={direction === "up" ? disabledUp : disabledDown}
            className={arrowClass}
            aria-label={direction === "up" ? "Выше" : "Ниже"}
          >
            {direction === "up" ? "▲" : "▼"}
          </button>
        </form>
      ))}
    </div>
  );
}

export default async function AdminModules() {
  const [modules, blocks, courses] = await Promise.all([
    getModules(),
    getCourseBlocks(),
    getCourses(),
  ]);

  const blocksOf = (courseId: string | null) => blocks.filter((block) => block.courseId === courseId);
  const modulesOf = (courseId: string | null) => modules.filter((module) => module.courseId === courseId);

  // Порядок в админке повторяет видимую структуру: курс → блок → модуль.
  // Внутри группы «курс + блок» порядок задаёт position → createdAt (его уже
  // дал getModules), модули без блока идут после блоков своего курса.
  const orderedModules: typeof modules = [];
  const placed = new Set<string>();
  const pushGroup = (courseId: string | null, blockId: string | null) => {
    for (const row of modules) {
      if (placed.has(row.id)) continue;
      if (row.courseId === courseId && row.blockId === blockId) {
        placed.add(row.id);
        orderedModules.push(row);
      }
    }
  };

  for (const course of courses) {
    const courseBlockIds = new Set(blocksOf(course.id).map((block) => block.id));
    for (const block of blocksOf(course.id)) pushGroup(course.id, block.id);
    // Блок без курса (или чужого курса), в котором оказался модуль этого курса
    for (const block of blocks) {
      if (!courseBlockIds.has(block.id)) pushGroup(course.id, block.id);
    }
    pushGroup(course.id, null);
  }
  for (const block of blocksOf(null)) pushGroup(null, block.id);
  pushGroup(null, null);
  // На случай расхождения данных ничего не теряем в списке
  for (const row of modules) {
    if (!placed.has(row.id)) orderedModules.push(row);
  }

  return (
    <main>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-text">Курсы, блоки и модули</h1>

      {/* ---------- Курсы ---------- */}
      <CourseCreateForm />

      {courses.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-faint">
            Курсы
          </h2>
          <ul className="space-y-2">
            {courses.map((course, index) => {
              const ownBlocks = blocksOf(course.id);
              // Счётчики курса — только по программным модулям: витрина вне курсов
              const ownModules = modulesOf(course.id).filter((module) => !module.isDemoOnly);
              const filled = ownBlocks.length + ownModules.length;

              return (
                <li
                  key={course.id}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3"
                >
                  <Mover
                    action={moveCourseAction}
                    idField="id"
                    id={course.id}
                    disabledUp={index === 0}
                    disabledDown={index === courses.length - 1}
                  />

                  <form action={updateCourseAction} className="flex min-w-72 flex-1 flex-wrap gap-2">
                    <input type="hidden" name="id" value={course.id} />
                    <input
                      name="title"
                      defaultValue={course.title}
                      className="h-8 min-w-40 flex-1 rounded-md border border-border bg-bg px-2 text-[13.5px] text-text outline-none focus:border-accent"
                    />
                    <input
                      name="description"
                      defaultValue={course.description}
                      placeholder="Описание для карточки"
                      className="h-8 min-w-48 flex-1 rounded-md border border-border bg-bg px-2 text-[12.5px] text-muted outline-none focus:border-accent"
                    />
                    <button
                      type="submit"
                      className="h-8 rounded-md border border-border px-2.5 text-[12px] text-muted hover:text-accent"
                    >
                      Сохранить
                    </button>
                  </form>

                  <span className="shrink-0 text-[12px] text-faint">
                    {withPlural(ownBlocks.length, ["блок", "блока", "блоков"])} ·{" "}
                    {withPlural(ownModules.length, ["модуль", "модуля", "модулей"])}
                  </span>

                  <Link
                    href={`/courses/${course.slug}`}
                    className="shrink-0 text-[12.5px] text-muted transition-colors hover:text-accent"
                  >
                    посмотреть →
                  </Link>

                  {/* Непустой курс не удаляем: вместе с ним ушли бы чужой прогресс */}
                  {filled === 0 ? (
                    <form action={deleteCourseAction}>
                      <input type="hidden" name="id" value={course.id} />
                      <button type="submit" className="text-[12.5px] text-muted hover:text-err">
                        удалить
                      </button>
                    </form>
                  ) : (
                    <span
                      className="text-[12px] text-faint"
                      title="Сначала перенесите блоки и модули в другой курс"
                    >
                      не пуст
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* ---------- Блоки ---------- */}
      <section className="mt-10">
        <h2 className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-faint">
          Блоки курса
        </h2>

        <CourseBlockCreateForm courses={courses} />

        {blocks.length > 0 && (
          <ul className="mt-4 space-y-2">
            {blocks.map((block) => {
              const siblings = blocksOf(block.courseId);
              const at = siblings.findIndex((row) => row.id === block.id);

              return (
              <li
                key={block.id}
                className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3"
              >
                <Mover
                  action={moveCourseBlockAction}
                  idField="id"
                  id={block.id}
                  disabledUp={at === 0}
                  disabledDown={at === siblings.length - 1}
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[14.5px] font-medium text-text">{block.title}</span>
                  <span className="ml-2 text-[12px] text-faint">
                    {
                      modules.filter((module) => module.blockId === block.id && !module.isDemoOnly)
                        .length
                    }{" "}
                    мод.
                  </span>
                </div>

                <form action={setBlockCourseAction} className="flex shrink-0 items-center gap-2">
                  <input type="hidden" name="blockId" value={block.id} />
                  <select
                    key={`block-course-${block.id}-${block.courseId ?? "none"}`}
                    name="courseId"
                    defaultValue={block.courseId ?? ""}
                    className={selectClass}
                  >
                    <option value="">Без курса</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="h-8 rounded-md border border-border px-2.5 text-[12px] text-muted hover:text-accent"
                  >
                    Сохранить
                  </button>
                </form>

                <form action={deleteCourseBlockAction}>
                  <input type="hidden" name="id" value={block.id} />
                  <button type="submit" className="text-[12.5px] text-muted hover:text-err">
                    удалить
                  </button>
                </form>
              </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* ---------- Модули ---------- */}
      <section className="mt-10">
        <h2 className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-faint">
          Модули
        </h2>

        <ModuleCreateForm courses={courses} />

        {modules.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed border-border p-5 text-[13.5px] text-faint">
            Пока ни одного модуля.
          </p>
        ) : (
          <ul className="mt-6 space-y-2">
            {orderedModules.map((module) => {
              // Соседи и края — та же группа, что сортирует moveModule:
              // пара «курс + блок», в которой модуль реально виден
              const siblings = orderedModules.filter(
                (row) => row.courseId === module.courseId && row.blockId === module.blockId,
              );
              const at = siblings.findIndex((row) => row.id === module.id);
              const isEdge = (direction: "up" | "down") =>
                direction === "up" ? at === 0 : at === siblings.length - 1;
              const courseBlocks = blocks.filter(
                (block) => block.courseId === module.courseId || block.id === module.blockId,
              );

              return (
                <li
                  key={module.id}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3"
                >
                  <Mover
                    action={moveModuleAction}
                    idField="id"
                    id={module.id}
                    disabledUp={isEdge("up")}
                    disabledDown={isEdge("down")}
                  />

                  <Link href={`/admin/modules/${module.id}`} className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[14.5px] font-medium text-text">
                        {module.title}
                      </span>
                      {module.isDemoOnly && (
                        <span className="shrink-0 rounded-full bg-ok-soft px-2 py-0.5 text-[11px] font-medium text-ok">
                          только в демо
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-[12px] text-faint">
                      {withPlural(module.lessons.length, ["урок", "урока", "уроков"])} ·{" "}
                      {withPlural(module.taskSlugs.length, ["задача", "задачи", "задач"])} ·{" "}
                      <code className="font-mono">/{module.slug}</code>
                    </span>
                  </Link>

                  {module.isDemoOnly ? (
                    <span className="shrink-0 text-[12px] text-faint">витрина · вне курсов</span>
                  ) : (
                    <>
                      <form action={setModuleCourseAction} className="flex shrink-0 items-center gap-2">
                        <input type="hidden" name="moduleId" value={module.id} />
                        <select
                          // Ключ включает серверные id: после косвенного переноса
                          // (например, вместе с блоком) select пересоздаётся с новым значением
                          key={`module-course-${module.id}-${module.courseId ?? "none"}`}
                          name="courseId"
                          defaultValue={module.courseId ?? ""}
                          className={selectClass}
                        >
                          <option value="">Без курса</option>
                          {courses.map((course) => (
                            <option key={course.id} value={course.id}>
                              {course.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="h-8 rounded-md border border-border px-2.5 text-[12px] text-muted hover:text-accent"
                        >
                          Сохранить
                        </button>
                      </form>

                      <form action={setModuleBlockAction} className="flex shrink-0 items-center gap-2">
                        <input type="hidden" name="moduleId" value={module.id} />
                        <select
                          key={`module-block-${module.id}-${module.blockId ?? "none"}-${module.courseId ?? "none"}`}
                          name="blockId"
                          defaultValue={module.blockId ?? ""}
                          className={selectClass}
                        >
                          <option value="">Без блока</option>
                          {courseBlocks.map((block) => (
                            <option key={block.id} value={block.id}>
                              {block.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="h-8 rounded-md border border-border px-2.5 text-[12px] text-muted hover:text-accent"
                        >
                          Сохранить
                        </button>
                      </form>
                    </>
                  )}

                  <Link
                    href={`/modules/${module.slug}`}
                    className="shrink-0 text-[12.5px] text-muted transition-colors hover:text-accent"
                  >
                    посмотреть →
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
