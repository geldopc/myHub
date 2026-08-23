export type ProjectMetadata = {
  name: string;
  repo: string;
  description: string;
  stack: string;
  demoUrl: string | null;
  startDate: string | null;
  endDate: string | null;
};

export const PROJECTS: ProjectMetadata[] = [
  {
    name: "fanflix",
    repo: "fanflix",
    description: "Plataforma de streaming com recomendações baseadas em IA",
    stack: "React + Node.js + PostgreSQL + Tailwind",
    demoUrl: "https://fanflix-demo.vercel.app",
    startDate: "2023-06-01",
    endDate: null,
  },
  {
    name: "myJsonFormatter",
    repo: "myJsonFormatter",
    description: "Formatador de JSON com visualização interativa",
    stack: "React + TypeScript + Tailwind",
    demoUrl: "https://myjsonformatter.vercel.app",
    startDate: "2023-01-01",
    endDate: "2023-04-01",
  },
  {
    name: "myXmlFormatter",
    repo: "myXmlFormatter",
    description: "Formatador e validador de XML com diferenças",
    stack: "React + TypeScript + Tailwind",
    demoUrl: "https://myxmlformatter.vercel.app",
    startDate: "2023-02-01",
    endDate: "2023-05-01",
  },
  {
    name: "MyHome",
    repo: "myHome",
    description: "Dashboard pessoal com widgets e automações",
    stack: "React + Node.js + MongoDB + Tailwind",
    demoUrl: null,
    startDate: "2023-08-01",
    endDate: null,
  },
  {
    name: "me",
    repo: "me",
    description: "Portfólio pessoal e blog",
    stack: "Next.js + TypeScript + Tailwind",
    demoUrl: "https://geldopc.dev",
    startDate: "2023-03-01",
    endDate: null,
  },
  {
    name: "myPronunciationClass",
    repo: "myPronunciationClass",
    description: "Plataforma de aprendizado de pronúncia com IA",
    stack: "React + Firebase + Web Audio API",
    demoUrl: null,
    startDate: "2023-07-01",
    endDate: null,
  },
  {
    name: "myHub",
    repo: "myHub",
    description: "Dashboard de portfólio com status e progresso de projetos",
    stack: "Vite + React + TypeScript + Tailwind + GitHub Projects",
    demoUrl: "https://geldopc.github.io/myHub",
    startDate: "2024-06-01",
    endDate: null,
  },
  {
    name: "ordemProgresso",
    repo: "ordemProgresso",
    description: "Aplicação de gestão de pedidos e progresso",
    stack: "React + TypeScript + Tailwind",
    demoUrl: null,
    startDate: "2024-01-01",
    endDate: null,
  },
];

export function getProjectByRepo(repo: string): ProjectMetadata | undefined {
  return PROJECTS.find((p) => p.repo === repo);
}

export function getAllProjects(): ProjectMetadata[] {
  return PROJECTS;
}
