import "./env";
import { randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { batch, getDb } from "@/lib/db";
import { courseBlocks, courses, modules } from "@/lib/db/schema";

/**
 * Одноразовое разделение программы по курсам.
 *
 * До этого уровня курс был один и не хранился отдельно: верхним уровнем
 * считался блок. Скрипт запускается только на базе, где курсов ещё нет:
 * заводит «JS Core» и «React» и относит к JS Core существующие блоки и
 * не-витринные модули. Если в таблице `courses` уже есть хотя бы один курс,
 * скрипт ничего не создаёт и не переназначает и просто сообщает об этом:
 * так повторный запуск не возвращает курс блоку или модулю, которого владелец
 * сознательно отвязал в админке.
 *
 * Курсы и backfill записываются одним `batch`: на Neon это один транзакционный
 * HTTP-запрос (обрыв не оставит курсы без разделения), на локальной PGlite
 * helper выполняет запросы через Promise.all.
 *
 *   npm run courses:setup
 */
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

async function main() {
  const db = await getDb();

  const existing = await db.select().from(courses);

  // Курсы уже заведены — первичное разделение выполнено (или база настроена
  // вручную). Ничего не создаём и не трогаем привязки: владелец мог их менять.
  if (existing.length > 0) {
    console.log(
      `Курсы уже заведены (${existing.length}) — первичное разделение пропускаю, существующие привязки не трогаю`,
    );
    console.log("Готово");
    return;
  }

  // Id курсов генерируем заранее, чтобы вставка курсов и два UPDATE ушли
  // одним batch и backfill не мог остаться недоделанным после обрыва
  const jsCoreId = randomUUID();
  const reactId = randomUUID();
  const courseRows = SEED_COURSES.map((seed, position) => ({
    id: seed.slug === "js-core" ? jsCoreId : reactId,
    ...seed,
    position,
  }));

  const [, , blocks, linked] = await batch(db, [
    db.insert(courses).values(courseRows[0]),
    db.insert(courses).values(courseRows[1]),
    db
      .update(courseBlocks)
      .set({ courseId: jsCoreId })
      .where(isNull(courseBlocks.courseId))
      .returning({ id: courseBlocks.id }),
    // Витринные модули («Основы ЖС», «Массивы и объекты») в программу не входят
    // и остаются без курса: ученику они не показываются, а живут в демо-доступе
    db
      .update(modules)
      .set({ courseId: jsCoreId })
      .where(and(isNull(modules.courseId), eq(modules.isDemoOnly, false)))
      .returning({ id: modules.id }),
  ]);

  for (const row of courseRows) console.log(`Добавлен курс «${row.title}»`);
  console.log(`В курс «JS Core» помещено блоков: ${blocks.length}, модулей: ${linked.length}`);
  console.log("Готово");
}

main()
  .then(() => {
    // После обращения к локальной PGlite процесс не завершается сам и висит
    // до таймаута, хотя все записи уже выполнены. С Neon такого нет, но
    // сценарий должен одинаково отрабатывать и там, и там.
    process.exit(0);
  })
  .catch((error) => {
    console.error("Не удалось разделить программу по курсам:", error);
    process.exit(1);
  });
