import { and, asc, eq, isNull, notExists, sql } from "drizzle-orm";
import { batch, getDb } from "./index";
import { courseBlocks, courses, lessons, moduleTasks, modules } from "./schema";
import type { LessonBlock } from "@/lib/content/types";

/**
 * Запись учебных материалов. Читает их слой `@/lib/content`,
 * а сюда ходят только серверные действия админки.
 */

/** Слаг из произвольного заголовка: латиница, цифры и дефисы */
export function toSlug(input: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z",
    и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
    с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch",
    ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };

  return (
    input
      .toLowerCase()
      .split("")
      .map((char) => map[char] ?? char)
      .join("")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "razdel"
  );
}

async function nextLessonPosition(moduleId: string) {
  const db = await getDb();
  const [row] = await db
    .select({ max: sql<number>`coalesce(max(${lessons.position}), -1)` })
    .from(lessons)
    .where(eq(lessons.moduleId, moduleId));
  return (row?.max ?? -1) + 1;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Строка из формы может прийти не UUID — такой id не должен доходить до запроса */
function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

async function courseExists(id: string): Promise<boolean> {
  if (!isUuid(id)) return false;
  const db = await getDb();
  const rows = await db.select({ id: courses.id }).from(courses).where(eq(courses.id, id)).limit(1);
  return rows.length > 0;
}

/**
 * Позиция нового модуля — в конце его группы: модули сортируются внутри
 * пары «курс + блок» (без блока — отдельная группа). Общий на всю базу
 * счётчик подошёл, пока программа была одна и без блоков.
 */
async function nextModulePosition(courseId: string | null, blockId: string | null) {
  const db = await getDb();

  const rows = await db
    .select({ position: modules.position })
    .from(modules)
    .where(
      and(
        courseId ? eq(modules.courseId, courseId) : isNull(modules.courseId),
        blockId ? eq(modules.blockId, blockId) : isNull(modules.blockId),
      ),
    );

  return rows.reduce((max, row) => Math.max(max, row.position), -1) + 1;
}

/** Перенумерация группы модулей (курс + блок) подряд: 0..n-1 */
async function renumberModuleGroup(courseId: string | null, blockId: string | null) {
  const db = await getDb();
  const rows = await db
    .select({ id: modules.id })
    .from(modules)
    .where(
      and(
        courseId ? eq(modules.courseId, courseId) : isNull(modules.courseId),
        blockId ? eq(modules.blockId, blockId) : isNull(modules.blockId),
      ),
    )
    .orderBy(asc(modules.position), asc(modules.createdAt), asc(modules.id));

  for (const [position, row] of rows.entries()) {
    await db.update(modules).set({ position }).where(eq(modules.id, row.id));
  }
}

/** Перенумерация блоков внутри одного курса (или группы блоков без курса) */
async function renumberBlockGroup(courseId: string | null) {
  const db = await getDb();
  const rows = await db
    .select({ id: courseBlocks.id })
    .from(courseBlocks)
    .where(courseId ? eq(courseBlocks.courseId, courseId) : isNull(courseBlocks.courseId))
    .orderBy(asc(courseBlocks.position), asc(courseBlocks.createdAt), asc(courseBlocks.id));

  for (const [position, row] of rows.entries()) {
    await db.update(courseBlocks).set({ position }).where(eq(courseBlocks.id, row.id));
  }
}

async function nextBlockPosition(courseId: string | null) {
  const db = await getDb();

  const rows = await db
    .select({ position: courseBlocks.position })
    .from(courseBlocks)
    .where(courseId ? eq(courseBlocks.courseId, courseId) : isNull(courseBlocks.courseId));

  return rows.reduce((max, row) => Math.max(max, row.position), -1) + 1;
}

/* ------------------------------------------------------------------ *
 * Курсы
 * ------------------------------------------------------------------ */

async function nextCoursePosition() {
  const db = await getDb();
  const [row] = await db
    .select({ max: sql<number>`coalesce(max(${courses.position}), -1)` })
    .from(courses);
  return (row?.max ?? -1) + 1;
}

/** Свободный слаг курса: к занятому дописывается -2, -3 и так далее */
async function uniqueCourseSlug(base: string, exceptId?: string): Promise<string> {
  const db = await getDb();
  let candidate = base;

  for (let attempt = 2; attempt < 100; attempt += 1) {
    const rows = await db
      .select({ id: courses.id })
      .from(courses)
      .where(eq(courses.slug, candidate))
      .limit(1);

    if (rows.length === 0 || rows[0].id === exceptId) return candidate;
    candidate = `${base}-${attempt}`;
  }

  return `${base}-${Date.now()}`;
}

export async function createCourse(input: { title: string; description?: string }) {
  const db = await getDb();

  const [row] = await db
    .insert(courses)
    .values({
      slug: await uniqueCourseSlug(toSlug(input.title)),
      title: input.title,
      description: input.description ?? "",
      position: await nextCoursePosition(),
    })
    .returning();

  return row;
}

export async function updateCourse(
  id: string,
  input: { title: string; description: string; slug?: string },
) {
  // Скрытый id из формы может быть невалидным — не роняем запрос ошибкой UUID
  if (!isUuid(id)) return;
  const db = await getDb();

  await db
    .update(courses)
    .set({
      title: input.title,
      description: input.description,
      slug: await uniqueCourseSlug(toSlug(input.slug || input.title), id),
    })
    .where(eq(courses.id, id));
}

/**
 * Курс удаляется только пустой: вместе с ним пропали бы и блоки, и модули,
 * а ученики потеряли бы прогресс по ним. Сколько содержимого мешает —
 * возвращаем наружу, чтобы админка показала это человеческими словами.
 *
 * Проверка пустоты и само удаление сделаны одним запросом: между отдельной
 * проверкой и DELETE мог бы вклиниться перенос блока или модуля в курс.
 */
export async function deleteCourse(
  id: string,
): Promise<{ ok: true } | { ok: false; blocks: number; modules: number }> {
  if (!isUuid(id)) return { ok: true };
  const db = await getDb();

  const deleted = await db
    .delete(courses)
    .where(
      and(
        eq(courses.id, id),
        notExists(
          db.select({ id: courseBlocks.id }).from(courseBlocks).where(eq(courseBlocks.courseId, id)),
        ),
        notExists(
          db.select({ id: modules.id }).from(modules).where(eq(modules.courseId, id)),
        ),
      ),
    )
    .returning({ id: courses.id });

  if (deleted.length > 0) return { ok: true };

  const [blockRows, moduleRows] = await batch(db, [
    db.select({ id: courseBlocks.id }).from(courseBlocks).where(eq(courseBlocks.courseId, id)),
    db.select({ id: modules.id }).from(modules).where(eq(modules.courseId, id)),
  ]);

  // Курса уже нет — для повторного удаления это успех
  if (blockRows.length === 0 && moduleRows.length === 0) return { ok: true };

  return { ok: false, blocks: blockRows.length, modules: moduleRows.length };
}

/** Сдвиг курса: соседи меняются местами и вся группа перенумеровывается 0..n-1 */
export async function moveCourse(id: string, direction: "up" | "down") {
  if (!isUuid(id)) return;
  const db = await getDb();
  const all = await db
    .select({ id: courses.id })
    .from(courses)
    .orderBy(asc(courses.position), asc(courses.createdAt), asc(courses.id));

  const index = all.findIndex((row) => row.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swapWith < 0 || swapWith >= all.length) return;

  [all[index], all[swapWith]] = [all[swapWith], all[index]];
  for (const [position, row] of all.entries()) {
    await db.update(courses).set({ position }).where(eq(courses.id, row.id));
  }
}

/**
 * Перенос блока в другой курс утягивает за собой его модули: иначе на странице
 * курса остался бы блок, чьё содержательное отношение к курсу висело бы
 * отдельно от привязки самих модулей. Снятие же курса с блока модули не
 * трогает: курс модуля — его собственная привязка, блок лишь группирует
 * модули внутри курса, и без блока модуль из курса не выпадает.
 *
 * И блок, и переезжающие модули встают в конец своих новых групп (блоков
 * курса и модулей блока); у модулей сохраняется прежний относительный порядок.
 * Витринные модули не переносятся: они всегда вне курсов и блоков.
 */
export async function setBlockCourse(blockId: string, courseId: string | null) {
  if (!isUuid(blockId)) return;
  if (courseId !== null && !(await courseExists(courseId))) return;
  const db = await getDb();

  const [block] = await db
    .select({ courseId: courseBlocks.courseId })
    .from(courseBlocks)
    .where(eq(courseBlocks.id, blockId))
    .limit(1);
  if (!block || block.courseId === courseId) return;

  const oldCourseId = block.courseId;
  const blockPosition = await nextBlockPosition(courseId);
  await db
    .update(courseBlocks)
    .set({ courseId, position: blockPosition })
    .where(eq(courseBlocks.id, blockId));
  await renumberBlockGroup(courseId);
  await renumberBlockGroup(oldCourseId);

  // Блок остался без курса — его модули остаются в своих курсах
  if (courseId === null) return;

  const blockModules = await db
    .select({ id: modules.id, courseId: modules.courseId })
    .from(modules)
    .where(and(eq(modules.blockId, blockId), eq(modules.isDemoOnly, false)))
    .orderBy(asc(modules.position), asc(modules.createdAt), asc(modules.id));

  const moving = blockModules.filter((row) => row.courseId !== courseId);
  if (moving.length === 0) return;

  // Первые позиции в целевой группе уже занимают модули, которые были в ней
  // до переноса; переезжающие встают следом в прежнем порядке
  const target = await db
    .select({ position: modules.position })
    .from(modules)
    .where(and(eq(modules.courseId, courseId), eq(modules.blockId, blockId)));
  const firstPosition = target.reduce((max, row) => Math.max(max, row.position), -1) + 1;

  const oldGroups = new Map<string, string | null>();
  for (const [offset, row] of moving.entries()) {
    oldGroups.set(row.courseId ?? "null", row.courseId);
    await db
      .update(modules)
      .set({ courseId, position: firstPosition + offset })
      .where(eq(modules.id, row.id));
  }

  await renumberModuleGroup(courseId, blockId);
  for (const oldCourse of oldGroups.values()) {
    await renumberModuleGroup(oldCourse, blockId);
  }
}

/**
 * Курс модуля. Блок из другого курса (с непустым courseId) снимается,
 * блок без курса остаётся — он не заявляет чужой курс. При переходе в другую
 * группу (курс + блок) модуль встаёт в её конец.
 */
export async function setModuleCourse(moduleId: string, courseId: string | null) {
  if (!isUuid(moduleId)) return;
  const db = await getDb();

  const [current] = await db
    .select({ courseId: modules.courseId, blockId: modules.blockId, isDemoOnly: modules.isDemoOnly })
    .from(modules)
    .where(eq(modules.id, moduleId))
    .limit(1);
  if (!current || current.isDemoOnly) return;
  if (courseId !== null && !(await courseExists(courseId))) return;

  let blockId = current.blockId;
  if (blockId) {
    const [block] = await db
      .select({ courseId: courseBlocks.courseId })
      .from(courseBlocks)
      .where(eq(courseBlocks.id, blockId))
      .limit(1);

    if (!block || (block.courseId !== null && block.courseId !== courseId)) blockId = null;
  }

  if (current.courseId === courseId && current.blockId === blockId) return;

  const position = await nextModulePosition(courseId, blockId);
  await db
    .update(modules)
    .set({ courseId, blockId, position })
    .where(eq(modules.id, moduleId));
  await renumberModuleGroup(current.courseId, current.blockId);
  await renumberModuleGroup(courseId, blockId);
}

export async function createCourseBlock(input: {
  title: string;
  description?: string;
  courseId?: string | null;
}) {
  const db = await getDb();
  const base = toSlug(input.title);
  let slug = base;
  for (let attempt = 2; ; attempt += 1) {
    const rows = await db.select({ id: courseBlocks.id }).from(courseBlocks).where(eq(courseBlocks.slug, slug)).limit(1);
    if (rows.length === 0) break;
    slug = `${base}-${attempt}`;
  }
  // Ссылка из формы может быть невалидной — не роняем создание ошибкой FK
  const requestedCourseId = input.courseId ?? null;
  const courseId =
    requestedCourseId && (await courseExists(requestedCourseId)) ? requestedCourseId : null;
  const [row] = await db.insert(courseBlocks).values({
    slug,
    title: input.title,
    description: input.description ?? "",
    position: await nextBlockPosition(courseId),
    courseId,
  }).returning();
  return row;
}

export async function deleteCourseBlock(id: string) {
  if (!isUuid(id)) return;
  const db = await getDb();

  const [block] = await db
    .select({ courseId: courseBlocks.courseId })
    .from(courseBlocks)
    .where(eq(courseBlocks.id, id))
    .limit(1);
  if (!block) return;

  // Модули удаляемого блока остаются в своих курсах без блока и дописываются
  // в конец группы «без блока» своего курса в прежнем порядке
  const attached = await db
    .select({ id: modules.id, courseId: modules.courseId })
    .from(modules)
    .where(eq(modules.blockId, id))
    .orderBy(asc(modules.position), asc(modules.createdAt), asc(modules.id));

  const groups = new Map<string, { courseId: string | null; ids: string[] }>();
  for (const row of attached) {
    const key = row.courseId ?? "null";
    const group = groups.get(key) ?? { courseId: row.courseId, ids: [] };
    group.ids.push(row.id);
    groups.set(key, group);
  }

  for (const group of groups.values()) {
    const firstPosition = await nextModulePosition(group.courseId, null);
    for (const [offset, moduleId] of group.ids.entries()) {
      await db
        .update(modules)
        .set({ blockId: null, position: firstPosition + offset })
        .where(eq(modules.id, moduleId));
    }
    await renumberModuleGroup(group.courseId, null);
  }

  await db.delete(courseBlocks).where(eq(courseBlocks.id, id));
  await renumberBlockGroup(block.courseId);
}

/**
 * Порядок блоков меняется только внутри своего курса. После перестановки
 * вся группа перенумеровывается 0..n-1 — позиции могут иметь разрывы.
 */
export async function moveCourseBlock(id: string, direction: "up" | "down") {
  if (!isUuid(id)) return;
  const db = await getDb();

  const [current] = await db
    .select({ courseId: courseBlocks.courseId })
    .from(courseBlocks)
    .where(eq(courseBlocks.id, id))
    .limit(1);
  if (!current) return;

  const all = await db
    .select({ id: courseBlocks.id })
    .from(courseBlocks)
    .where(
      current.courseId
        ? eq(courseBlocks.courseId, current.courseId)
        : isNull(courseBlocks.courseId),
    )
    .orderBy(asc(courseBlocks.position), asc(courseBlocks.createdAt), asc(courseBlocks.id));

  const index = all.findIndex((row) => row.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swapWith < 0 || swapWith >= all.length) return;

  [all[index], all[swapWith]] = [all[swapWith], all[index]];
  for (const [position, row] of all.entries()) {
    await db.update(courseBlocks).set({ position }).where(eq(courseBlocks.id, row.id));
  }
}

/**
 * Инвариант: курс модуля — самостоятельная привязка, а блок — только
 * группировка внутри курса. Поэтому «Без блока» снимает лишь группировку и
 * курс не меняет; блок без курса тоже не стирает уже выбранный курс. А вот
 * блок чужого курса переводит модуль в свой курс: два поля не должны
 * расходиться, иначе модуль пропадёт со страницы своего курса.
 *
 * Группа модуля — пара «курс + блок»; при переходе в другую группу модуль
 * встаёт в её конец. Витринный модуль всегда вне курсов и блоков, поэтому
 * для него действие ничего не назначает.
 */
export async function setModuleBlock(moduleId: string, blockId: string | null) {
  if (!isUuid(moduleId)) return;
  const db = await getDb();

  const [current] = await db
    .select({ courseId: modules.courseId, blockId: modules.blockId, isDemoOnly: modules.isDemoOnly })
    .from(modules)
    .where(eq(modules.id, moduleId))
    .limit(1);
  if (!current || current.isDemoOnly) return;

  let courseId = current.courseId;
  let nextBlockId: string | null = null;

  if (blockId) {
    if (!isUuid(blockId)) return;
    const [block] = await db
      .select({ courseId: courseBlocks.courseId })
      .from(courseBlocks)
      .where(eq(courseBlocks.id, blockId))
      .limit(1);
    if (!block) return;

    nextBlockId = blockId;
    if (block.courseId) courseId = block.courseId;
  }

  if (current.courseId === courseId && current.blockId === nextBlockId) return;

  const position = await nextModulePosition(courseId, nextBlockId);
  await db
    .update(modules)
    .set({ courseId, blockId: nextBlockId, position })
    .where(eq(modules.id, moduleId));
  await renumberModuleGroup(current.courseId, current.blockId);
  await renumberModuleGroup(courseId, nextBlockId);
}

/** Свободный слаг: к занятому дописывается -2, -3 и так далее */
async function uniqueModuleSlug(base: string, exceptId?: string): Promise<string> {
  const db = await getDb();
  let candidate = base;

  for (let attempt = 2; attempt < 100; attempt += 1) {
    const rows = await db
      .select({ id: modules.id })
      .from(modules)
      .where(eq(modules.slug, candidate))
      .limit(1);

    if (rows.length === 0 || rows[0].id === exceptId) return candidate;
    candidate = `${base}-${attempt}`;
  }

  return `${base}-${Date.now()}`;
}

async function uniqueLessonSlug(
  moduleId: string,
  base: string,
  exceptId?: string,
): Promise<string> {
  const db = await getDb();
  let candidate = base;

  for (let attempt = 2; attempt < 100; attempt += 1) {
    const rows = await db
      .select({ id: lessons.id })
      .from(lessons)
      .where(and(eq(lessons.moduleId, moduleId), eq(lessons.slug, candidate)))
      .limit(1);

    if (rows.length === 0 || rows[0].id === exceptId) return candidate;
    candidate = `${base}-${attempt}`;
  }

  return `${base}-${Date.now()}`;
}

export async function createModule(input: {
  title: string;
  description?: string;
  courseId?: string | null;
}) {
  const db = await getDb();
  // Ссылка из формы может быть невалидной — такой модуль создаём без курса
  const requestedCourseId = input.courseId ?? null;
  const courseId =
    requestedCourseId && (await courseExists(requestedCourseId)) ? requestedCourseId : null;

  const [row] = await db
    .insert(modules)
    .values({
      slug: await uniqueModuleSlug(toSlug(input.title)),
      title: input.title,
      description: input.description ?? "",
      position: await nextModulePosition(courseId, null),
      courseId,
    })
    .returning();

  return row;
}

export async function updateModule(
  id: string,
  input: { title: string; description: string; slug?: string },
) {
  // Скрытый id из формы может быть невалидным — не роняем запрос ошибкой UUID
  if (!isUuid(id)) return;
  const db = await getDb();

  await db
    .update(modules)
    .set({
      title: input.title,
      description: input.description,
      slug: await uniqueModuleSlug(toSlug(input.slug || input.title), id),
    })
    .where(eq(modules.id, id));
}

/**
 * Витрина: модуль пропадает из списка платформы и целиком уходит в демо.
 * Витринный модуль всегда вне программы, поэтому при включении флага
 * снимаются и курс, и блок; при возврате на платформу связей у него нет.
 * Для обычного модуля с `false` функция ничего не меняет: флаг уже снят,
 * а его курс и блок — собственность программы, а не витрины.
 */
export async function setModuleDemoOnly(id: string, isDemoOnly: boolean) {
  if (!isUuid(id)) return;
  const db = await getDb();

  const [current] = await db
    .select({ courseId: modules.courseId, blockId: modules.blockId, isDemoOnly: modules.isDemoOnly })
    .from(modules)
    .where(eq(modules.id, id))
    .limit(1);
  if (!current) return;

  // Обычный модуль остаётся обычным: ни флаг, ни его связи не трогаем
  if (!isDemoOnly && !current.isDemoOnly) return;

  const hasLinks = current.courseId !== null || current.blockId !== null;

  if (hasLinks) {
    // Модуль переезжает в группу вне курсов и блоков — в её конец
    const position = await nextModulePosition(null, null);
    await db
      .update(modules)
      .set({
        isDemoOnly,
        courseId: null,
        blockId: null,
        position,
      })
      .where(eq(modules.id, id));
    await renumberModuleGroup(current.courseId, current.blockId);
    await renumberModuleGroup(null, null);
    return;
  }

  await db.update(modules).set({ isDemoOnly }).where(eq(modules.id, id));
}

export async function deleteModule(id: string) {
  if (!isUuid(id)) return;
  const db = await getDb();

  const [current] = await db
    .select({ courseId: modules.courseId, blockId: modules.blockId })
    .from(modules)
    .where(eq(modules.id, id))
    .limit(1);
  if (!current) return;

  await db.delete(modules).where(eq(modules.id, id));
  // После удаления в группе могла остаться дыра в позициях — выравниваем
  await renumberModuleGroup(current.courseId, current.blockId);
}

/**
 * Сдвиг модуля в его видимой группе «курс + блок» (без блока — отдельная
 * группа): сосед меняется местами, затем вся группа перенумеровывается 0..n-1.
 * Так порядок остаётся верным и при неплотных позициях, и после удалений.
 */
export async function moveModule(id: string, direction: "up" | "down") {
  if (!isUuid(id)) return;
  const db = await getDb();

  const [current] = await db
    .select({ courseId: modules.courseId, blockId: modules.blockId })
    .from(modules)
    .where(eq(modules.id, id))
    .limit(1);
  if (!current) return;

  const all = await db
    .select({ id: modules.id })
    .from(modules)
    .where(
      and(
        current.courseId ? eq(modules.courseId, current.courseId) : isNull(modules.courseId),
        current.blockId ? eq(modules.blockId, current.blockId) : isNull(modules.blockId),
      ),
    )
    .orderBy(asc(modules.position), asc(modules.createdAt), asc(modules.id));

  const index = all.findIndex((row) => row.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swapWith < 0 || swapWith >= all.length) return;

  [all[index], all[swapWith]] = [all[swapWith], all[index]];
  for (const [position, row] of all.entries()) {
    await db.update(modules).set({ position }).where(eq(modules.id, row.id));
  }
}

export async function createLesson(moduleId: string, title: string) {
  const db = await getDb();

  const [row] = await db
    .insert(lessons)
    .values({
      moduleId,
      slug: await uniqueLessonSlug(moduleId, toSlug(title)),
      title,
      summary: "",
      blocks: [],
      position: await nextLessonPosition(moduleId),
    })
    .returning();

  return row;
}

export async function updateLesson(
  id: string,
  input: { title: string; summary: string; slug?: string; blocks: LessonBlock[] },
) {
  const db = await getDb();

  const [current] = await db.select().from(lessons).where(eq(lessons.id, id)).limit(1);
  if (!current) return;

  await db
    .update(lessons)
    .set({
      title: input.title,
      summary: input.summary,
      slug: await uniqueLessonSlug(current.moduleId, toSlug(input.slug || input.title), id),
      blocks: input.blocks,
    })
    .where(eq(lessons.id, id));
}

export async function setLessonDemo(id: string, isDemo: boolean) {
  const db = await getDb();
  await db.update(lessons).set({ isDemo }).where(eq(lessons.id, id));
}

export async function setTaskDemo(moduleId: string, taskSlug: string, isDemo: boolean) {
  const db = await getDb();
  await db
    .update(moduleTasks)
    .set({ isDemo })
    .where(and(eq(moduleTasks.moduleId, moduleId), eq(moduleTasks.taskSlug, taskSlug)));
}

export async function deleteLesson(id: string) {
  const db = await getDb();
  await db.delete(lessons).where(eq(lessons.id, id));
}

export async function moveLesson(id: string, direction: "up" | "down") {
  const db = await getDb();

  const [current] = await db.select().from(lessons).where(eq(lessons.id, id)).limit(1);
  if (!current) return;

  const siblings = await db
    .select()
    .from(lessons)
    .where(eq(lessons.moduleId, current.moduleId))
    .orderBy(asc(lessons.position), asc(lessons.createdAt));

  const index = siblings.findIndex((row) => row.id === id);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= siblings.length) return;

  await db.update(lessons).set({ position: swapWith }).where(eq(lessons.id, siblings[index].id));
  await db.update(lessons).set({ position: index }).where(eq(lessons.id, siblings[swapWith].id));
}

export async function attachTask(moduleId: string, taskSlug: string) {
  const db = await getDb();

  const [row] = await db
    .select({ max: sql<number>`coalesce(max(${moduleTasks.position}), -1)` })
    .from(moduleTasks)
    .where(eq(moduleTasks.moduleId, moduleId));

  await db
    .insert(moduleTasks)
    .values({ moduleId, taskSlug, position: (row?.max ?? -1) + 1 })
    .onConflictDoNothing();
}

export async function detachTask(moduleId: string, taskSlug: string) {
  const db = await getDb();
  await db
    .delete(moduleTasks)
    .where(and(eq(moduleTasks.moduleId, moduleId), eq(moduleTasks.taskSlug, taskSlug)));
}

export async function moveTask(moduleId: string, taskSlug: string, direction: "up" | "down") {
  const db = await getDb();

  const rows = await db
    .select()
    .from(moduleTasks)
    .where(eq(moduleTasks.moduleId, moduleId))
    .orderBy(asc(moduleTasks.position));

  const index = rows.findIndex((row) => row.taskSlug === taskSlug);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swapWith < 0 || swapWith >= rows.length) return;

  await db
    .update(moduleTasks)
    .set({ position: swapWith })
    .where(and(eq(moduleTasks.moduleId, moduleId), eq(moduleTasks.taskSlug, rows[index].taskSlug)));
  await db
    .update(moduleTasks)
    .set({ position: index })
    .where(
      and(eq(moduleTasks.moduleId, moduleId), eq(moduleTasks.taskSlug, rows[swapWith].taskSlug)),
    );
}
