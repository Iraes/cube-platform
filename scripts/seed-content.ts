import "./env";
import { and, asc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { courseBlocks, courses, lessons, moduleTasks, modules } from "@/lib/db/schema";
import { collections } from "@/lib/content/seed/collections";
import { jsBasics } from "@/lib/content/seed/js-basics";
import { referenceTypes } from "@/lib/content/seed/reference-types";
import { advancedFunctions } from "@/lib/content/seed/advanced-functions";
import { arrayIteration } from "@/lib/content/seed/array-iteration";
import { objectsModule } from "@/lib/content/seed/objects";
import { prototypesAndClasses } from "@/lib/content/seed/prototypes-and-classes";
import { errorHandling } from "@/lib/content/seed/error-handling";
import { asyncCode } from "@/lib/content/seed/async-code";
import { dom, network, httpRest } from "@/lib/content/seed/browser-api";
import type { SeedModule } from "@/lib/content/types";

/**
 * Первичное наполнение: переносит стартовые модули из файлов в БД.
 * После этого источник истины — база, а файлы в src/lib/content/seed
 * остаются только историей начального контента.
 *
 *   npm run db:seed          — добавит недостающие модули
 *   npm run db:seed -- --force — пересоздаст их с нуля
 */
const SEED: SeedModule[] = [jsBasics, collections, referenceTypes, advancedFunctions, arrayIteration, objectsModule, prototypesAndClasses, errorHandling, asyncCode, dom, network, httpRest];
const SEED_MODULE_SLUGS = new Set(SEED.map((seed) => seed.slug));

/** Курсы верхнего уровня: наполнение к ним приходит отдельно */
const SEED_COURSES = [
  {
    slug: "js-core",
    title: "JS Core",
    description:
      "Ядро JavaScript: базовые конструкции, объекты и прототипы, обработка ошибок, " +
      "асинхронность и браузерные API.",
  },
  {
    slug: "react",
    title: "React",
    description: "Компоненты, состояние и эффекты, работа с данными и тестирование.",
  },
];

const SEED_BLOCKS = [
  {
    slug: "js-core-main-concepts",
    course: "js-core",
    title: "JS Core · Основные концепции",
    description: "Базовые конструкции языка, ссылочные типы, функции и перебор массивов.",
    moduleSlugs: ["reference-types", "advanced-functions", "array-iteration"],
  },
  {
    slug: "js-core-prototypes-and-classes",
    course: "js-core",
    title: "JS Core · Прототипы и классы",
    description: "Прототипная модель JavaScript, конструкторы, классы и наследование.",
    moduleSlugs: ["objects", "prototypes-and-classes"],
  },
  {
    slug: "js-core-errors-and-async",
    course: "js-core",
    title: "JS Core · Обработка ошибок и асинхронность",
    description: "Исключения, асинхронный JavaScript, промисы и управление параллельными операциями.",
    moduleSlugs: ["error-handling", "async-code"],
  },
  {
    slug: "js-core-browser-api",
    course: "js-core",
    title: "JS Core · Browser API и HTTP",
    description: "Дерево документа и события, запросы к серверу, протокол HTTP и устройство REST-API.",
    moduleSlugs: ["dom", "network", "http-rest"],
  },
];

async function main() {
  const force = process.argv.includes("--force");
  const db = await getDb();

  const courseRows = await db.select().from(courses);
  const courseIds = new Map(courseRows.map((row) => [row.slug, row.id]));

  for (const [position, seed] of SEED_COURSES.entries()) {
    if (courseIds.has(seed.slug)) continue;

    const [created] = await db.insert(courses).values({ ...seed, position }).returning();
    courseIds.set(seed.slug, created.id);
    console.log(`Добавлен курс «${seed.title}»`);
  }

  const jsCoreId = courseIds.get("js-core");
  if (!jsCoreId) throw new Error("Не удалось определить курс JS Core");

  const existing = await db.select({ slug: modules.slug }).from(modules);
  const existingSlugs = new Set(existing.map((row) => row.slug));
  // Модули, добавленные или пересозданные в этом запуске: только им ниже
  // проставляются блок и курс. Уже существующие строки без --force не трогаем:
  // владелец мог перенести их в другой курс или снять блок в админке.
  const createdModuleSlugs = new Set<string>();

  for (const [index, seed] of SEED.entries()) {
    if (existingSlugs.has(seed.slug)) {
      if (!force) {
        console.log(`Модуль «${seed.title}» уже есть — пропускаю`);
        continue;
      }
      // Каскад снесёт уроки и привязки задач вместе с модулем
      await db.delete(modules).where(eq(modules.slug, seed.slug));
      console.log(`Модуль «${seed.title}» пересоздаётся`);
    }

    const [moduleRow] = await db
      .insert(modules)
      .values({
        slug: seed.slug,
        title: seed.title,
        description: seed.description,
        position: index,
        // Витринные модули в программу не входят и курса не получают:
        // ученику они не показываются, а открываются только в демо
        isDemoOnly: seed.isDemoOnly ?? false,
        courseId: seed.isDemoOnly ? null : jsCoreId,
      })
      .returning();

    createdModuleSlugs.add(seed.slug);

    if (seed.lessons.length > 0) {
      await db.insert(lessons).values(
        seed.lessons.map((lesson, lessonIndex) => ({
          moduleId: moduleRow.id,
          slug: lesson.slug,
          title: lesson.title,
          summary: lesson.summary,
          blocks: lesson.blocks,
          position: lessonIndex,
        })),
      );
    }

    if (seed.taskSlugs.length > 0) {
      await db.insert(moduleTasks).values(
        seed.taskSlugs.map((taskSlug, taskIndex) => ({
          moduleId: moduleRow.id,
          taskSlug,
          position: taskIndex,
        })),
      );
    }

    console.log(
      `Добавлен модуль «${seed.title}»: уроков ${seed.lessons.length}, задач ${seed.taskSlugs.length}`,
    );
  }

  for (const [position, seedBlock] of SEED_BLOCKS.entries()) {
    const courseId = courseIds.get(seedBlock.course) ?? null;

    let [block] = await db
      .select()
      .from(courseBlocks)
      .where(eq(courseBlocks.slug, seedBlock.slug))
      .limit(1);

    if (!block) {
      [block] = await db
        .insert(courseBlocks)
        .values({
          slug: seedBlock.slug,
          title: seedBlock.title,
          description: seedBlock.description,
          position,
          courseId,
        })
        .returning();
      console.log(`Добавлен блок «${seedBlock.title}»`);
    } else if (force) {
      // --force пересоздаёт содержимое seed с нуля: возвращаем блок в его курс
      // и на его seed-позицию. Без --force существующий блок не трогаем — его
      // могли перенести вручную или переставить в админке.
      if (block.courseId !== courseId) {
        // Пользовательские (не-seed) программные модули, оказавшиеся в этом
        // блоке, отцепляем от него, но их собственный курс сохраняем: --force
        // относится к seed-контенту и не должен молча переводить чужие модули
        // в другой курс. Модули встают в конец группы «без блока» своего курса
        // в прежнем порядке.
        const attached = await db
          .select({
            id: modules.id,
            slug: modules.slug,
            courseId: modules.courseId,
            isDemoOnly: modules.isDemoOnly,
          })
          .from(modules)
          .where(eq(modules.blockId, block.id))
          .orderBy(asc(modules.position), asc(modules.createdAt), asc(modules.id));

        const foreignByCourse = new Map<string, { courseId: string | null; ids: string[] }>();
        for (const row of attached) {
          if (row.isDemoOnly || SEED_MODULE_SLUGS.has(row.slug)) continue;
          const key = row.courseId ?? "null";
          const group = foreignByCourse.get(key) ?? { courseId: row.courseId, ids: [] };
          group.ids.push(row.id);
          foreignByCourse.set(key, group);
        }

        for (const group of foreignByCourse.values()) {
          const existing = await db
            .select({ position: modules.position })
            .from(modules)
            .where(
              and(
                group.courseId ? eq(modules.courseId, group.courseId) : isNull(modules.courseId),
                isNull(modules.blockId),
              ),
            );
          let nextPosition = existing.reduce((max, row) => Math.max(max, row.position), -1) + 1;
          for (const moduleId of group.ids) {
            await db
              .update(modules)
              .set({ blockId: null, position: nextPosition })
              .where(eq(modules.id, moduleId));
            nextPosition += 1;
          }
        }
      }

      await db
        .update(courseBlocks)
        .set({ courseId, position })
        .where(eq(courseBlocks.id, block.id));
      block = { ...block, courseId, position };
    }

    for (const moduleSlug of seedBlock.moduleSlugs) {
      // Только что созданные модули получают свой блок и курс этого блока;
      // существующие строки без --force не перепривязываем
      if (!createdModuleSlugs.has(moduleSlug)) continue;

      // Витринный модуль в блок не попадает, даже если его однажды укажут в seed
      await db
        .update(modules)
        .set({ blockId: block.id, courseId: block.courseId })
        .where(and(eq(modules.slug, moduleSlug), eq(modules.isDemoOnly, false)));
    }
  }

  // После --force seed-позиции вернувшихся блоков могли совпасть с позициями
  // пользовательских или переставленных вручную блоков. Выравниваем позиции
  // блоков в каждой группе (курс или без курса) по position → createdAt → id:
  // штатные блоки сохраняют исходный относительный порядок, пользовательские
  // блоки не удаляются и свой курс сохраняют.
  if (force) {
    const allBlocks = await db
      .select({ id: courseBlocks.id, courseId: courseBlocks.courseId })
      .from(courseBlocks)
      .orderBy(asc(courseBlocks.position), asc(courseBlocks.createdAt), asc(courseBlocks.id));
    const nextByGroup = new Map<string, number>();
    for (const row of allBlocks) {
      const key = row.courseId ?? "null";
      const nextPosition = nextByGroup.get(key) ?? 0;
      nextByGroup.set(key, nextPosition + 1);
      await db
        .update(courseBlocks)
        .set({ position: nextPosition })
        .where(eq(courseBlocks.id, row.id));
    }
  }

  console.log("Готово");
}

main().catch((error) => {
  console.error("Не удалось наполнить базу:", error);
  process.exit(1);
});
