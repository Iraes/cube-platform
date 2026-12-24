import type { AccordionItem, LessonBlock } from "@/lib/content/types";

type AccordionBlock = Extract<LessonBlock, { type: "accordion" }>;

function optionalText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/**
 * Карточки аккордеона из формы админки. Обязательны непустые строки title и
 * markdown; пустые/нестроковые карточки пропускаются. badge и summary —
 * необязательные строки (пустые отбрасываются), open — только строго true.
 * markdown не обрезается: ведущие/хвостовые переводы строк могут быть частью
 * содержимого карточки.
 */
export function parseAccordionItems(raw: unknown): AccordionItem[] {
  if (!Array.isArray(raw)) return [];

  const items: AccordionItem[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const source = entry as Record<string, unknown>;

    if (typeof source.title !== "string" || !source.title.trim()) continue;
    if (typeof source.markdown !== "string" || !source.markdown.trim())
      continue;

    const item: AccordionItem = {
      title: source.title.trim(),
      markdown: source.markdown,
    };

    const badge = optionalText(source.badge);
    if (badge !== undefined) item.badge = badge;

    const summary = optionalText(source.summary);
    if (summary !== undefined) item.summary = summary;

    if (source.open === true) item.open = true;

    items.push(item);
  }

  return items;
}

/**
 * Блок-аккордеон из данных формы. Пустой список карточек (или не-массив)
 * означает, что блок сохранять не нужно — возвращаем null.
 */
export function parseAccordionBlock(
  block: Record<string, unknown>,
): AccordionBlock | null {
  if (block.type !== "accordion") return null;

  const items = parseAccordionItems(block.items);
  if (items.length === 0) return null;

  const title = optionalText(block.title);
  return title === undefined
    ? { type: "accordion", items }
    : { type: "accordion", title, items };
}
