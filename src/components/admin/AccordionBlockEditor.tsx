"use client";

import type { AccordionItem } from "@/lib/content/types";

const inputClass =
  "h-9 w-full rounded-md border border-border bg-bg px-3 text-[13.5px] text-text outline-none focus:border-accent";
const areaClass =
  "w-full rounded-md border border-border bg-bg px-3 py-2 font-mono text-[13px] leading-relaxed text-text outline-none focus:border-accent";

export function emptyAccordionItem(): AccordionItem {
  return { title: "", badge: "", summary: "", markdown: "", open: false };
}

type Props = {
  items: AccordionItem[];
  onChange: (items: AccordionItem[]) => void;
};

export function AccordionBlockEditor({ items, onChange }: Props) {
  const patchItem = (index: number, patch: Partial<AccordionItem>) => {
    onChange(
      items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {items.length === 0 && (
        <p className="rounded-md border border-dashed border-border p-3 text-[13px] text-faint">
          Пока ни одной карточки. Пустой аккордеон при сохранении не запишется.
        </p>
      )}

      {items.map((item, index) => (
        <div key={index} className="rounded-md border border-border bg-bg p-3">
          <div className="mb-2 flex items-center gap-2">
            <span className="font-mono text-[12px] text-faint">
              Карточка {index + 1}
            </span>
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => moveItem(index, -1)}
                disabled={index === 0}
                className="px-1.5 text-[12px] text-faint transition-colors hover:text-accent disabled:opacity-30"
                aria-label="Выше"
              >
                ▲
              </button>
              <button
                type="button"
                onClick={() => moveItem(index, 1)}
                disabled={index === items.length - 1}
                className="px-1.5 text-[12px] text-faint transition-colors hover:text-accent disabled:opacity-30"
                aria-label="Ниже"
              >
                ▼
              </button>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
                className="px-2 text-[12.5px] text-muted transition-colors hover:text-err"
              >
                удалить
              </button>
            </div>
          </div>

          <div className="mb-2 grid gap-2 sm:grid-cols-[120px_1fr]">
            <input
              value={item.badge ?? ""}
              onChange={(event) =>
                patchItem(index, { badge: event.target.value })
              }
              placeholder="Плашка"
              aria-label={`Плашка карточки ${index + 1}: POST, GET, JS, curl…`}
              className={`${inputClass} font-mono uppercase`}
            />
            <input
              value={item.title}
              onChange={(event) =>
                patchItem(index, { title: event.target.value })
              }
              placeholder="Заголовок: /auth/register или название раздела"
              aria-label={`Заголовок карточки ${index + 1}`}
              className={`${inputClass} font-mono`}
            />
          </div>

          <input
            value={item.summary ?? ""}
            onChange={(event) =>
              patchItem(index, { summary: event.target.value })
            }
            placeholder="Короткое пояснение в свёрнутой строке (необязательно)"
            aria-label={`Пояснение карточки ${index + 1}`}
            className={`${inputClass} mb-2`}
          />

          <textarea
            value={item.markdown}
            onChange={(event) =>
              patchItem(index, { markdown: event.target.value })
            }
            rows={8}
            placeholder="Содержимое карточки: мини-markdown, как в тексте урока (```json, ```js, ```bash…)"
            aria-label={`Текст карточки ${index + 1}`}
            className={areaClass}
          />

          <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-muted">
            <input
              type="checkbox"
              checked={item.open === true}
              onChange={(event) =>
                patchItem(index, {
                  open: event.target.checked ? true : undefined,
                })
              }
              className="accent-[var(--c-accent)]"
            />
            Раскрыта по умолчанию
          </label>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...items, emptyAccordionItem()])}
        className="h-8 rounded-md border border-border px-3 text-[13px] text-muted transition-colors hover:bg-hover hover:text-text"
      >
        + карточка
      </button>
    </div>
  );
}
