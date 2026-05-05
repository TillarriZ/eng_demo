type ExpandChevronProps = {
  /** true = блок раскрыт (стрелка ▼ повёрнута вверх, как в профиле CoPilot). */
  open: boolean;
  className?: string;
};

/**
 * Индикатор раскрытия в стиле профиля CoPilot: ▼ / ▲ через rotate.
 * Для кнопок и секций с управляемым состоянием.
 */
export default function ExpandChevron({ open, className = "" }: ExpandChevronProps) {
  return (
    <span
      className={`shrink-0 text-xs text-slate-500 transition-transform inline-block ${open ? "rotate-180" : ""} ${className}`.trim()}
      aria-hidden
    >
      ▼
    </span>
  );
}

type DetailsExpandChevronProps = {
  className?: string;
  /** Для `<details className="group/имя">` — передать то же имя, что в модификаторе Tailwind. */
  namedGroup?: "manual" | "pc" | "ie";
};

/**
 * Внутри `<summary>` у `<details className="group">`: поворот синхронизирован с нативным open.
 */
export function DetailsExpandChevron({ className = "", namedGroup }: DetailsExpandChevronProps) {
  const rotate =
    namedGroup === "manual"
      ? "group-open/manual:rotate-180"
      : namedGroup === "pc"
        ? "group-open/pc:rotate-180"
        : namedGroup === "ie"
          ? "group-open/ie:rotate-180"
          : "group-open:rotate-180";
  return (
    <span
      className={`shrink-0 text-xs text-slate-500 transition-transform inline-block ${rotate} ${className}`.trim()}
      aria-hidden
    >
      ▼
    </span>
  );
}
