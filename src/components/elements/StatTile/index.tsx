import type { ReactNode } from "react";
import { cn } from "@/utils/css";

interface StatTileProps {
  id: string;
  value: ReactNode;
  label: string;
  dotClassName?: string;
  className?: string;
}

export function StatTile({ id, value, label, dotClassName, className }: StatTileProps) {
  return (
    <div
      id={id}
      className={cn(
        "flex h-full flex-col justify-center gap-1 rounded-lg border border-border bg-card px-4 py-3",
        className
      )}
    >
      <span className="font-heading text-2xl font-bold leading-none tabular-nums">{value}</span>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {dotClassName && <span className={cn("inline-block size-1.5 shrink-0 rounded-full", dotClassName)} />}
        {label}
      </span>
    </div>
  );
}
