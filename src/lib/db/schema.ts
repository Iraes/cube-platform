import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { LessonBlock } from "@/lib/content/types";

/**
 * Учётные записи заводит владелец: регистрации на сайте нет.
 * email — он же логин; пароль хранится только в виде хеша.
 */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name"),
  passwordHash: text("password_hash").notNull(),
  // admin — раздел /admin; teacher — раздел /students с прогрессом учеников
  role: text("role", { enum: ["student", "teacher", "admin"] })
    .notNull()
    .default("student"),
  /**
   * Когда ученик последний раз открывал платформу. Отдельно от прогресса:
   * тот двигается только отправкой решения и отметкой «Прочитано», а зайти
   * и ничего не нажать — обычное дело, и преподавателю это тоже важно видеть.
   */
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * История отправок на проверку. «Решено» = есть хотя бы одна запись
 * с passed = true для пары (userId, taskSlug) — отдельной таблицы прогресса не нужно.
 */
export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    taskSlug: text("task_slug").notNull(),
    code: text("code").notNull(),
    passed: boolean("passed").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("submissions_user_task_idx").on(table.userId, table.taskSlug)],
);

/**
 * Курс — верхний уровень программы: JS Core, React, и так далее.
 * На главной ученик выбирает именно курс, а не отдельный модуль.
 */
export const courses = pgTable("courses", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Блок курса объединяет несколько модулей в крупный этап обучения. */
export const courseBlocks = pgTable("course_blocks", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  position: integer("position").notNull().default(0),
  courseId: uuid("course_id").references(() => courses.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Учебные модули. Раньше лежали файлами в репозитории; переехали в БД,
 * чтобы владелец редактировал их в админке без правки кода и деплоя.
 */
export const modules = pgTable("modules", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  position: integer("position").notNull().default(0),
  /**
   * Курс — основная привязка модуля: по ней строится страница курса и считается,
   * пуст ли курс. `blockId` — только группировка внутри курса, поэтому модуль
   * без блока всё равно остаётся в программе. Колонка может быть пустой у
   * контента, заведённого до появления курсов, и у витринных модулей.
   */
  courseId: uuid("course_id").references(() => courses.id, { onDelete: "set null" }),
  blockId: uuid("block_id").references(() => courseBlocks.id, { onDelete: "set null" }),
  /**
   * Витринный модуль: не показывается в списке модулей на платформе,
   * а всё его содержимое открыто в демо-доступе. Отметки «в демо»
   * у отдельных уроков и задач такого модуля не нужны.
   */
  isDemoOnly: boolean("is_demo_only").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Урок — страница с материалами. Блоки (текст, видео, ссылки на статьи)
 * хранятся одним JSONB: урок правится целиком одной формой, а отдельная
 * таблица блоков дала бы лишнюю возню с порядком.
 */
export const lessons = pgTable(
  "lessons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    moduleId: uuid("module_id")
      .notNull()
      .references(() => modules.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull().default(""),
    position: integer("position").notNull().default(0),
    blocks: jsonb("blocks").$type<LessonBlock[]>().notNull().default([]),
    // Виден ли урок в демо-доступе, без входа на платформу
    isDemo: boolean("is_demo").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("lessons_module_slug_idx").on(table.moduleId, table.slug)],
);

/**
 * Какие задачи входят в модуль и в каком порядке.
 * Сами задачи остаются файлами в репозитории — здесь только ссылка по slug.
 */
export const moduleTasks = pgTable(
  "module_tasks",
  {
    moduleId: uuid("module_id")
      .notNull()
      .references(() => modules.id, { onDelete: "cascade" }),
    taskSlug: text("task_slug").notNull(),
    position: integer("position").notNull().default(0),
    // Доступна ли задача в демо-доступе, без входа на платформу
    isDemo: boolean("is_demo").notNull().default(false),
  },
  (table) => [primaryKey({ columns: [table.moduleId, table.taskSlug] })],
);

/**
 * Прочитанные уроки. lessonId ссылается на lessons.id, поэтому
 * переименование урока не сбрасывает прогресс.
 */
export const lessonProgress = pgTable(
  "lesson_progress",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.lessonId] })],
);

/**
 * Сообщения о багах от учеников. userId необязателен: сообщить о проблеме
 * можно и из демо-доступа, где аккаунта нет.
 */
export const bugReports = pgTable(
  "bug_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    /** Откуда пришло сообщение: страница урока, задачи или что-то ещё */
    contextKind: text("context_kind", { enum: ["lesson", "task", "other"] })
      .notNull()
      .default("other"),
    contextId: text("context_id"),
    /** Название на момент отправки: урок могут переименовать или удалить */
    contextTitle: text("context_title").notNull().default(""),
    message: text("message").notNull(),
    resolved: boolean("resolved").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("bug_reports_created_idx").on(table.createdAt)],
);

export type UserRow = typeof users.$inferSelect;
export type BugReportRow = typeof bugReports.$inferSelect;
export type ModuleRow = typeof modules.$inferSelect;
export type LessonRow = typeof lessons.$inferSelect;
export type CourseRow = typeof courses.$inferSelect;
export type CourseBlockRow = typeof courseBlocks.$inferSelect;
