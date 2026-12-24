import type { GitHubCommit, GitHubIssue, GitHubUser } from "@/utils/github";

export type GitHubSnapshot = {
  generatedAt: string;
  user: GitHubUser;
  commits: Record<string, GitHubCommit[]>;
  issues: Record<string, GitHubIssue[]>;
};
