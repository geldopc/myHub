import { WarningIcon, FolderSimpleIcon } from "@phosphor-icons/react";
import { ProjectCard } from "@/components/widgets/ProjectCard";
import { EmptyState } from "@/components/elements/EmptyState";
import type { ProjectData } from "@/hooks/Projects";

interface ProjectsGridProps {
  id: string;
  isLoading: boolean;
  isError: boolean;
  projects: ProjectData[];
}

export function ProjectsGrid({ id, isLoading, isError, projects }: ProjectsGridProps) {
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
        description="Configure projetos em src/data/projects.ts"
      />
    );
  }

  const placeholderCount = projects?.length ?? 3;

  return (
    <div id={id} className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {isLoading
        ? Array.from({ length: placeholderCount }).map((_, i) => (
            <div
              key={i}
              id={`project-card-placeholder-${i}`}
              className="rounded-xl border border-border bg-card px-5 py-4 h-36 animate-pulse"
            />
          ))
        : (projects ?? []).map((project, i) => (
            <div
              key={project.repo}
              style={{ animation: `slide-up 0.5s cubic-bezier(0.16,1,0.3,1) ${i * 0.07}s both` }}
            >
              <ProjectCard
                id={`project-card-${project.repo}`}
                project={project}
              />
            </div>
          ))}
    </div>
  );
}
