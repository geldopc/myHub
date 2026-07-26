import * as React from "react";
import { TaskPlanner } from "@/components/modules/TaskPlanner";
import { ProjectsGrid } from "@/components/modules/ProjectsGrid";
import { GitHubProfileCard } from "@/components/widgets/GitHubProfileCard";
import { StatusDistributionBar } from "@/components/widgets/StatusDistributionBar";
import { StatTile } from "@/components/elements/StatTile";
import { FilterPill } from "@/components/elements/FilterPill";
import { STATUS_DOT } from "@/data/config";
import type { ProjectStatus } from "@/data/config";
import { useProjects } from "@/hooks/Projects";

type FilterValue = "All" | ProjectStatus;
type SortValue = "status" | "name" | "progress" | "startDate";

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: "All", label: "Todos" },
  { value: "Live", label: "Live" },
  { value: "In Progress", label: "Em progresso" },
  { value: "Planning", label: "Planejamento" },
];

const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: "status", label: "Status" },
  { value: "name", label: "Nome" },
  { value: "progress", label: "Progresso" },
  { value: "startDate", label: "Data de início" },
];

const STATUS_ORDER: Record<ProjectStatus, number> = {
  "In Progress": 0,
  Live: 1,
  Planning: 2,
  Paused: 3,
};

export function Home() {
  const { data: projects, isLoading, isError } = useProjects();
  const [filter, setFilter] = React.useState<FilterValue>("All");
  const [sort, setSort] = React.useState<SortValue>("status");

  const counts = React.useMemo(() => {
    const base: Record<FilterValue, number> = {
      All: projects.length,
      Live: 0,
      "In Progress": 0,
      Planning: 0,
      Paused: 0,
    };
    for (const project of projects) base[project.status]++;
    return base;
  }, [projects]);

  const avgCompletion = React.useMemo(() => {
    if (projects.length === 0) return 0;
    const sum = projects.reduce((acc, project) => acc + project.progress, 0);
    return Math.round(sum / projects.length);
  }, [projects]);

  const filteredProjects = React.useMemo(
    () => (filter === "All" ? projects : projects.filter((project) => project.status === filter)),
    [projects, filter]
  );

  const sortedProjects = React.useMemo(() => {
    const list = [...filteredProjects];
    list.sort((a, b) => {
      switch (sort) {
        case "name":
          return a.name.localeCompare(b.name);
        case "progress":
          return b.progress - a.progress;
        case "startDate":
          return (b.startDate ?? "").localeCompare(a.startDate ?? "");
        case "status":
        default:
          return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      }
    });
    return list;
  }, [filteredProjects, sort]);

  return (
    <div id="home" className="flex h-full min-h-0 gap-4 overflow-hidden p-4 md:gap-6 md:p-6">
      <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-hidden">
        <div className="flex shrink-0 flex-col gap-3">
          <h1 className="font-heading text-xl font-bold">Projetos</h1>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <StatTile id="stat-total" value={counts.All} label="Projetos" />
            <StatTile id="stat-live" value={counts.Live} label="Live" dotClassName={STATUS_DOT.Live} />
            <StatTile
              id="stat-progress"
              value={counts["In Progress"]}
              label="Em progresso"
              dotClassName={STATUS_DOT["In Progress"]}
            />
            <StatTile
              id="stat-planning"
              value={counts.Planning}
              label="Planejamento"
              dotClassName={STATUS_DOT.Planning}
            />
            <StatTile
              id="stat-completion"
              value={`${avgCompletion}%`}
              label="Conclusão média"
              className="col-span-2 sm:col-span-1"
            />
          </div>

          <StatusDistributionBar id="status-distribution" projects={projects} />
        </div>

        <div id="status-filters" className="flex shrink-0 items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto">
            {FILTERS.map((item) => (
              <FilterPill
                key={item.value}
                id={`filter-${item.value}`}
                label={item.label}
                count={counts[item.value]}
                active={filter === item.value}
                dotClassName={item.value === "All" ? undefined : STATUS_DOT[item.value]}
                onClick={() => setFilter(item.value)}
              />
            ))}
          </div>

          <select
            id="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortValue)}
            aria-label="Ordenar projetos"
            className="h-8 shrink-0 rounded-md border border-input bg-transparent px-2 text-xs text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                Ordenar: {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <ProjectsGrid
            id="projects-grid"
            isLoading={isLoading}
            isError={isError}
            projects={sortedProjects}
            emptyDescription={
              filter === "All" ? undefined : `Nenhum projeto com status "${filter}".`
            }
          />
        </div>
      </div>

      <aside className="hidden w-72 shrink-0 flex-col gap-4 overflow-hidden lg:flex xl:w-80">
        <GitHubProfileCard id="github-profile" />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <TaskPlanner id="task-planner" />
        </div>
      </aside>
    </div>
  );
}
