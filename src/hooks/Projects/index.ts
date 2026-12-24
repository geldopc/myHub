import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { PROJECTS } from "@/data/projects";
import { fetchIssues } from "@/utils/github";
import type { ProjectStatus } from "@/data/config";
import { getProgress } from "@/utils/progress";

export type ProjectData = {
  name: string;
  repo: string;
  description: string;
  stack: string;
  demoUrl: string | null;
  status: ProjectStatus;
  // null when the project has no tasks to measure
  progress: number | null;
  tasksTotal: number;
  tasksDone: number;
  startDate: string | null;
  endDate: string | null;
};

export function useProjects() {
  const queries = useQueries({
    queries: PROJECTS.map((project) => ({
      queryKey: ["github", "issues", project.repo],
      queryFn: () => fetchIssues(project.repo),
      staleTime: 1000 * 60 * 5,
    })),
  });

  const isLoading = queries.some((q) => q.isLoading);
  const isError = queries.some((q) => q.isError);

  const data = useMemo(() => {
    return PROJECTS.map((project, i) => {
      const issuesData = queries[i].data ?? [];
      const total = issuesData.length;
      const open = issuesData.filter(
        (issue) => issue.state === "open"
      ).length;

      const progress = getProgress(project.status, total - open, total);

      return {
        name: project.name,
        repo: project.repo,
        description: project.description,
        stack: project.stack,
        demoUrl: project.demoUrl,
        status: project.status,
        progress,
        tasksTotal: total,
        tasksDone: total - open,
        startDate: project.startDate,
        endDate: project.endDate,
      };
    });
  }, [queries]);

  return { data, isLoading, isError };
}
