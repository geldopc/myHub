import { Link } from "react-router-dom";
import { ArrowSquareOutIcon, GithubLogoIcon } from "@phosphor-icons/react";
import { Button } from "@/components/elements/Button";
import { TasksRing } from "@/components/elements/TasksRing";
import { StatusBadge } from "@/components/widgets/ProjectCard/StatusBadge";
import { StackChip } from "@/components/widgets/ProjectCard/StackChip";
import { ProgressBar } from "@/components/widgets/ProjectCard/ProgressBar";
import { DurationBadge } from "@/components/widgets/ProjectCard/DurationBadge";
import type { ProjectData } from "@/hooks/Projects";

const MAX_VISIBLE_CHIPS = 3;

interface ProjectCardProps {
  id: string;
  project: ProjectData;
}

export function ProjectCard({ id, project }: ProjectCardProps) {
  const chips = project.stack ? project.stack.split(" + ") : [];
  const visibleChips = chips.slice(0, MAX_VISIBLE_CHIPS);
  const hiddenChipCount = chips.length - visibleChips.length;
  const githubUrl = `https://github.com/geldopc/${project.repo}`;

  return (
    <div
      id={id}
      className="flex h-full flex-col gap-3 rounded-xl border border-border bg-card px-5 py-4 transition-colors hover:bg-accent/40"
    >
      <div className="flex h-5 shrink-0 items-center justify-between gap-2">
        <StatusBadge id={`${id}-status`} status={project.status} />
        <DurationBadge
          id={`${id}-duration`}
          startDate={project.startDate}
          endDate={project.endDate}
          status={project.status}
        />
      </div>

      <div className="flex shrink-0 flex-col gap-1">
        <Link
          to={`/project/${project.repo}`}
          className="truncate font-heading text-base font-bold leading-tight hover:underline underline-offset-2"
        >
          {project.name}
        </Link>
        <p className="min-h-9 text-xs leading-snug text-muted-foreground line-clamp-2">
          {project.description}
        </p>
      </div>

      {project.progress !== null && (
        <ProgressBar id={`${id}-progress`} value={project.progress} />
      )}

      <div className="flex h-6 shrink-0 items-center gap-1.5 overflow-hidden">
        {visibleChips.map((chip) => (
          <StackChip key={chip} id={`${id}-chip-${chip}`} label={chip} />
        ))}
        {hiddenChipCount > 0 && (
          <StackChip id={`${id}-chip-more`} label={`+${hiddenChipCount}`} />
        )}
      </div>

      <div className="mt-auto flex shrink-0 items-center justify-between pt-1">
        {project.status !== "Live" && project.tasksTotal > 0 ? (
          <TasksRing id={`${id}-tasks`} total={project.tasksTotal} done={project.tasksDone} size="lg" />
        ) : (
          <span />
        )}
        <div className="flex items-center gap-1">
          {project.demoUrl && (
            <Button id={`${id}-demo`} size="icon-sm" variant="ghost" asChild aria-label="Open demo" className="rounded-full text-muted-foreground hover:text-foreground">
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                <ArrowSquareOutIcon weight="bold" className="size-3.5" />
              </a>
            </Button>
          )}
          <Button id={`${id}-github`} size="icon-sm" variant="ghost" asChild aria-label="Open GitHub repo" className="rounded-full text-muted-foreground hover:text-foreground">
            <a href={githubUrl} target="_blank" rel="noopener noreferrer">
              <GithubLogoIcon weight="bold" className="size-3.5" />
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
