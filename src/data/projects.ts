import type { ProjectStatus } from "./config";

export type ProjectMetadata = {
  name: string;
  repo: string;
  description: string;
  stack: string;
  demoUrl: string | null;
  status: ProjectStatus;
  startDate: string | null;
  endDate: string | null;
};

export const PROJECTS: ProjectMetadata[] = [
  {
    name: "fanflix",
    repo: "fanflix",
    description: "Catálogo de streaming e leitor de fanfics",
    stack: "Vite + React + TypeScript + Tailwind",
    demoUrl: null,
    status: "Planning",
    startDate: null,
    endDate: null,
  },
  {
    name: "myJsonFormatter",
    repo: "myJsonFormatter",
    description: "Formatador e minificador de JSON com destaque de sintaxe",
    stack: "Vite + React + TypeScript + CodeMirror + Tailwind",
    demoUrl: "https://geldopc.github.io/myJsonFormatter/",
    status: "Live",
    startDate: "2026-06-01",
    endDate: "2026-06-16",
  },
  {
    name: "myXmlFormatter",
    repo: "myXmlFormatter",
    description: "Formatador de XML com destaque de sintaxe, arrastar e soltar e URLs compartilháveis",
    stack: "Vite + React + TypeScript + CodeMirror + Tailwind",
    demoUrl: "https://geldopc.github.io/myXmlFormatter/",
    status: "Live",
    startDate: "2026-06-15",
    endDate: "2026-06-23",
  },
  {
    name: "myHome",
    repo: "myHome",
    description: "App de tarefas da casa com pontos, ranking e caixa coletivo",
    stack: "React Native + TypeScript + Fastify + tRPC + NATS + PostgreSQL",
    demoUrl: null,
    status: "In Progress",
    startDate: "2026-07-06",
    endDate: null,
  },
  {
    name: "me",
    repo: "me",
    description: "Site pessoal e portfólio",
    stack: "Vite + React + TypeScript + Tailwind + GSAP",
    demoUrl: "https://geldopc.github.io/me/",
    status: "Live",
    startDate: "2026-05-21",
    endDate: null,
  },
  {
    name: "myPronunciationClass",
    repo: "myPronunciationClass",
    description: "Treino de listening e pronúncia em inglês",
    stack: "TanStack Start + React + TypeScript + Tailwind + Firebase",
    demoUrl: "https://geldopc.github.io/myPronunciationClass/",
    status: "Live",
    startDate: "2026-07-11",
    endDate: null,
  },
  {
    name: "myHub",
    repo: "myHub",
    description: "Dashboard de portfólio com status, tarefas e commits de cada projeto",
    stack: "Vite + React + TypeScript + Tailwind + GitHub API",
    demoUrl: "https://geldopc.github.io/myHub/",
    status: "In Progress",
    startDate: "2026-06-24",
    endDate: null,
  },
  {
    name: "ordemProgresso",
    repo: "ordemProgresso",
    description: "Sequenciador de tarefas com acompanhamento de progresso",
    stack: "Vite + React + TypeScript + Tailwind",
    demoUrl: null,
    status: "Planning",
    startDate: null,
    endDate: null,
  },
];

export function getProjectByRepo(repo: string): ProjectMetadata | undefined {
  return PROJECTS.find((p) => p.repo === repo);
}

export function getAllProjects(): ProjectMetadata[] {
  return PROJECTS;
}
