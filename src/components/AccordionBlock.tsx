import { Markdown } from "@/components/Markdown";
import type { AccordionItem } from "@/lib/content/types";

/**
 * Аккордеон урока: раскрывающиеся карточки в духе операций Swagger.
 * Без состояния и без "use client" — нативные <details>/<summary> работают
 * без JavaScript, доступны с клавиатуры и не требуют гидратации.
 */

/** Цвета плашки по HTTP-методу; всё остальное (JS, curl, …) — нейтральное. */
function badgeTone(badge: string): string {
  const method = badge.trim().toUpperCase();
  if (method === "GET") return "bg-accent-soft text-accent-strong";
  if (method === "POST") return "bg-ok-soft text-ok";
  if (method === "PUT" || method === "PATCH") return "bg-warn/15 text-warn";
  if (method === "DELETE") return "bg-err-soft text-err";
  return "bg-surface-2 text-muted";
}

function Chevron() {
  return (
    <svg
      className="accordion-chevron ml-auto mt-0.5 h-4 w-4 shrink-0 text-faint"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

type Props = {
  title?: string;
  items: AccordionItem[];
};

export function AccordionBlock({ title, items }: Props) {
  if (items.length === 0) return null;

  const heading = title?.trim();

  return (
    <div>
      {heading && (
        <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-wider text-faint">
          {heading}
        </h3>
      )}

      <div className="space-y-2">
        {items.map((item, index) => {
          const badge = item.badge?.trim();
          const summary = item.summary?.trim();

          return (
            <details
              key={index}
              open={item.open ? true : undefined}
              className="accordion-item group overflow-hidden rounded-lg border border-border bg-surface"
            >
              <summary className="flex cursor-pointer list-none select-none items-start gap-3 px-4 py-3 transition-colors hover:bg-hover/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent [&::-webkit-details-marker]:hidden">
                {badge && (
                  <span
                    className={`inline-flex min-w-[52px] shrink-0 items-center justify-center rounded-md px-2 py-1 text-center font-mono text-[11px] font-bold uppercase tracking-wide ${badgeTone(badge)}`}
                  >
                    {badge}
                  </span>
                )}

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <span className="min-w-0 break-words font-mono text-[13.5px] font-semibold text-text">
                      {item.title}
                    </span>
                    {summary && (
                      <span className="min-w-0 text-[13px] text-muted">
                        {summary}
                      </span>
                    )}
                  </span>
                </span>

                <Chevron />
              </summary>

              <div className="accordion-body border-t border-border px-4 pt-3 pb-4">
                <div className="prose-lesson text-muted">
                  <Markdown text={item.markdown} />
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
