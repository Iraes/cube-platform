type Props = {
  done: number;
  total: number;
  className?: string;
};

const RADIUS = 17;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Кольцо прогресса — компактный вид для карточки курса, где горизонтальная
 * шкала не умещается. Пустой курс (total = 0) остаётся серым кольцом без дуги:
 * «0%» было бы похоже на начатое, но брошенное прохождение.
 */
export function ProgressRing({ done, total, className = "" }: Props) {
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const complete = total > 0 && done === total;
  const filled = (percent / 100) * CIRCUMFERENCE;

  return (
    <svg
      viewBox="0 0 40 40"
      className={`h-10 w-10 shrink-0 ${className}`}
      role="img"
      aria-label={`Пройдено ${percent}%`}
    >
      <circle cx="20" cy="20" r={RADIUS} fill="none" strokeWidth="3" className="stroke-border" />

      {percent > 0 && (
        <circle
          cx="20"
          cy="20"
          r={RADIUS}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${CIRCUMFERENCE - filled}`}
          transform="rotate(-90 20 20)"
          className={complete ? "stroke-ok" : "stroke-accent"}
        />
      )}

      <text
        x="20"
        y="20"
        textAnchor="middle"
        dominantBaseline="central"
        className={`font-mono text-[9.5px] tabular-nums ${complete ? "fill-ok" : "fill-muted"}`}
      >
        {percent}%
      </text>
    </svg>
  );
}
