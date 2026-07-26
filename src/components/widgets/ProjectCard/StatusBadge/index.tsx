import { cn } from "@/utils/css";
import { STATUS_DOT } from "@/data/config";
import type { ProjectStatus } from "@/data/config";

const TEXT: Record<ProjectStatus, string> = {
  Live: "text-foreground font-medium",
  "In Progress": "text-foreground",
  Planning: "text-muted-foreground",
  Paused: "text-muted-foreground",
};

interface StatusBadgeProps {
  id: string;
  status: ProjectStatus;
  className?: string;
}

export function StatusBadge({ id, status, className }: StatusBadgeProps) {
  return (
    <span id={id} className={cn("inline-flex items-center gap-1.5 text-xs", TEXT[status], className)}>
      <span className={cn("inline-block size-1.5 rounded-full shrink-0", STATUS_DOT[status])} />
      {status}
    </span>
  );
}
