import { cn } from "@/utils/css";

interface FilterPillProps {
  id: string;
  label: string;
  count: number;
  active: boolean;
  dotClassName?: string;
  onClick: () => void;
}

export function FilterPill({ id, label, count, active, dotClassName, onClick }: FilterPillProps) {
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-transparent text-muted-foreground hover:text-foreground hover:border-foreground/40"
      )}
    >
      {dotClassName && (
        <span
          className={cn(
            "inline-block size-1.5 shrink-0 rounded-full",
            active ? "bg-background" : dotClassName
          )}
        />
      )}
      {label}
      <span className={cn("tabular-nums", active ? "text-background/70" : "text-muted-foreground/70")}>
        {count}
      </span>
    </button>
  );
}
