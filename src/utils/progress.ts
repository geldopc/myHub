import type { ProjectStatus } from "@/data/config";

// Percentage of finished tasks. A live project counts as finished even if it
// still has ideas open, and a project without tasks has nothing to measure.
export function getProgress(status: ProjectStatus, done: number, total: number): number | null {
  if (status === "Live") return 100;
  if (total === 0) return status === "Planning" ? 0 : null;
  return (done / total) * 100;
}
