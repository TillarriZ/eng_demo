type ExpandChevronProps = {
  /** true = expanded state (chevron rotated upward, as in CoPilot profile). */
  open: boolean;
  className?: string;
};

/**
 * CoPilot-style expand indicator: ▼ / ▲ via rotate.
 * For controlled buttons and sections.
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
  /** For `<details className="group/name">`, pass the same Tailwind named group. */
  namedGroup?: "manual" | "pc" | "ie";
};

/**
 * In `<summary>` inside `<details className="group">`: rotation follows native open state.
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
