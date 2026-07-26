export type ProjectStatus = "Live" | "In Progress" | "Planning" | "Paused";
export type ProjectType = "web app" | "api" | "saas" | "library" | "cli" | "game" | "mobile app" | "other";

export const STATUS_DOT: Record<ProjectStatus, string> = {
  Live: "bg-green-500",
  "In Progress": "bg-amber-400",
  Planning: "bg-zinc-500",
  Paused: "bg-zinc-400",
};
