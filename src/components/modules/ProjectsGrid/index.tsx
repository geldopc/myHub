import { WarningIcon, FolderSimpleIcon } from "@phosphor-icons/react";
import { ProjectCard } from "@/components/widgets/ProjectCard";
import { EmptyState } from "@/components/elements/EmptyState";
import type { ProjectData } from "@/hooks/Projects";

interface ProjectsGridProps {
  id: string;
  isLoading: boolean;
  isError: boolean;
  projects: ProjectData[];
  emptyDescription?: string;
}

export function ProjectsGrid({
  id,
  isLoading,
  isError,
  projects,
  emptyDescription = "Configure projetos em src/data/projects.ts",
}: ProjectsGridProps) {
  if (isError) {
    return (
      <EmptyState
        id={`${id}-error`}
        icon={<WarningIcon weight="thin" size={40} />}
        title="Não foi possível carregar os projetos"
        description="Verifique a conexão com o GitHub."
      />
    );
  }

  if (!isLoading && (!projects || projects.length === 0)) {
    return (
      <EmptyState
        id={`${id}-empty`}
        icon={<FolderSimpleIcon weight="thin" size={40} />}
        title="Nenhum projeto encontrado"
        description={emptyDescription}
      />
    );
  }

  const placeholderCount = projects?.length || 6;

  return (
    <div
      id={id}
      className="grid w-full auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
    >
      {isLoading
        ? Array.from({ length: placeholderCount }).map((_, i) => (
            <div
              key={i}
              id={`project-card-placeholder-${i}`}
              className="h-full min-h-44 animate-pulse rounded-xl border border-border bg-card px-5 py-4"
            />
          ))
        : projects.map((project, i) => (
            <div
              key={project.repo}
              className="h-full"
              style={{ animation: `slide-up 0.5s cubic-bezier(0.16,1,0.3,1) ${i * 0.05}s both` }}
            >
              <ProjectCard id={`project-card-${project.repo}`} project={project} />
            </div>
          ))}
    </div>
  );
}
