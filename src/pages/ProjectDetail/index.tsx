import * as React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon, ArrowSquareOutIcon, GithubLogoIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/elements/Button";
import { StatTile } from "@/components/elements/StatTile";
import { StatusBadge } from "@/components/widgets/ProjectCard/StatusBadge";
import { StackChip } from "@/components/widgets/ProjectCard/StackChip";
import { StoriesTimeline } from "@/components/modules/StoriesTimeline";
import { TypeBreakdown } from "@/components/widgets/TypeBreakdown";
import { ExecutionChart } from "@/components/widgets/ExecutionChart";
import { useProjectStories } from "@/hooks/GitHub";
import { getProjectByRepo } from "@/data/projects";
import { fetchIssues } from "@/utils/github";
import { formatDuration, formatLocalDate } from "@/utils/formatDuration";
import { buildExecutionChart } from "@/utils/chartData";
import type { ProjectStatus } from "@/data/config";

const MAX_VISIBLE_CHIPS = 5;

export function ProjectDetail() {
  const { repo } = useParams<{ repo: string }>();
  const { data: stories, isLoading, isError } = useProjectStories(repo ?? "");
  const { data: issues } = useQuery({
    queryKey: ["github", "issues", repo],
    queryFn: () => fetchIssues(repo ?? ""),
    enabled: !!repo,
    staleTime: 1000 * 60 * 5,
  });
  const project = getProjectByRepo(repo ?? "");

  const [selectedDate, setSelectedDate] = React.useState<string | null>(null);

  const taskDates = (issues ?? []).map((issue) => issue.createdAt);

  const totalIssues = issues?.length ?? 0;
  const openIssues = issues?.filter((issue) => issue.state === "open").length ?? 0;
  const closedIssues = totalIssues - openIssues;
  const completion = totalIssues > 0 ? Math.round((closedIssues / totalIssues) * 100) : 0;
  const status: ProjectStatus =
    totalIssues === 0 ? "Planning" : openIssues === 0 ? "Live" : "In Progress";

  const chartData = stories && project
    ? buildExecutionChart(stories, taskDates, project.startDate, project.endDate)
    : [];

  if (!project) {
    return (
      <div id="project-detail-not-found" className="flex flex-col items-center gap-4 py-24 text-muted-foreground">
        <p className="text-sm">Projeto não encontrado.</p>
        <Button id="not-found-back" variant="ghost" size="sm" asChild>
          <Link to="/">← Voltar</Link>
        </Button>
      </div>
    );
  }

  const chips = project.stack ? project.stack.split(" + ") : [];
  const visibleChips = chips.slice(0, MAX_VISIBLE_CHIPS);
  const hiddenChipCount = chips.length - visibleChips.length;
  const githubUrl = `https://github.com/geldopc/${project.repo}`;
  const duration = formatDuration(project.startDate, project.endDate, status);

  return (
    <div id="project-detail" className="flex h-full min-h-0 flex-col gap-4 overflow-hidden p-4 md:gap-6 md:p-6">
      <div className="flex shrink-0 flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <Button
            id="detail-back"
            variant="ghost"
            size="sm"
            asChild
            className="-ml-2 text-muted-foreground hover:text-foreground"
          >
            <Link to="/">
              <ArrowLeftIcon weight="bold" className="mr-1.5 size-3.5" />
              MyHub
            </Link>
          </Button>

          <div className="flex items-center gap-1">
            {project.demoUrl && (
              <Button
                id="detail-demo"
                size="icon-sm"
                variant="ghost"
                asChild
                aria-label="Open demo"
                className="rounded-full text-muted-foreground hover:text-foreground"
              >
                <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                  <ArrowSquareOutIcon weight="bold" className="size-3.5" />
                </a>
              </Button>
            )}
            <Button
              id="detail-github"
              size="icon-sm"
              variant="ghost"
              asChild
              aria-label="Open GitHub repo"
              className="rounded-full text-muted-foreground hover:text-foreground"
            >
              <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                <GithubLogoIcon weight="bold" className="size-3.5" />
              </a>
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex min-w-0 items-center gap-3">
            <h1 className="truncate font-heading text-xl font-bold">{project.name}</h1>
            <StatusBadge id="detail-status" status={status} />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {visibleChips.map((chip) => (
              <StackChip key={chip} id={`detail-chip-${chip}`} label={chip} />
            ))}
            {hiddenChipCount > 0 && (
              <StackChip id="detail-chip-more" label={`+${hiddenChipCount}`} />
            )}
          </div>
        </div>

        <p className="line-clamp-1 text-sm text-muted-foreground">{project.description}</p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatTile id="detail-stat-total" value={totalIssues} label="Issues totais" />
          <StatTile id="detail-stat-open" value={openIssues} label="Abertas" />
          <StatTile id="detail-stat-closed" value={closedIssues} label="Fechadas" />
          <StatTile id="detail-stat-completion" value={`${completion}%`} label="Conclusão" />
          <StatTile
            id="detail-stat-duration"
            value={duration ? duration.replace(/^(há|em) /, "") : "—"}
            label="Duração"
            className="col-span-2 sm:col-span-1"
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-4 overflow-hidden md:gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-hidden rounded-xl border border-border bg-card p-4">
          <ExecutionChart
            id="detail-execution-chart"
            data={chartData}
            hasPlanned={taskDates.length > 0}
            onDateSelect={setSelectedDate}
          />
          {selectedDate && (
            <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
              <span>Commits de {formatLocalDate(selectedDate)}</span>
              <button
                className="underline transition-colors hover:text-foreground"
                onClick={() => setSelectedDate(null)}
              >
                ver todos
              </button>
            </div>
          )}
        </div>

        <aside className="hidden w-72 shrink-0 flex-col gap-4 overflow-hidden lg:flex xl:w-80">
          {stories && stories.length > 0 && (
            <div className="shrink-0 rounded-xl border border-border bg-card p-4">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Por tipo
              </h2>
              <TypeBreakdown id="detail-type-breakdown" stories={stories} />
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto">
            <StoriesTimeline
              id="stories-timeline"
              stories={stories}
              isLoading={isLoading}
              isError={isError}
              repo={repo ?? ""}
              filterDate={selectedDate}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
