import { STATUS_DOT } from "@/data/config";
import type { ProjectStatus } from "@/data/config";
import type { ProjectData } from "@/hooks/Projects";

const ORDER: ProjectStatus[] = ["Live", "In Progress", "Planning", "Paused"];

interface StatusDistributionBarProps {
  id: string;
  projects: ProjectData[];
}

export function StatusDistributionBar({ id, projects }: StatusDistributionBarProps) {
  const total = projects.length;
  if (total === 0) return null;

  const segments = ORDER.map((status) => ({
    status,
    count: projects.filter((p) => p.status === status).length,
  })).filter((s) => s.count > 0);

  return (
    <div id={id} className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
      {segments.map(({ status, count }) => (
        <div
          key={status}
          className={STATUS_DOT[status]}
          style={{ width: `${(count / total) * 100}%` }}
          title={`${status}: ${count}`}
        />
      ))}
    </div>
  );
}
