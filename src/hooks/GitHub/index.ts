import { useQuery, useQueries } from "@tanstack/react-query";
import { fetchRepos, fetchCommits, fetchIssues, fetchUser } from "@/utils/github";
import type { GitHubCommit, GitHubIssue } from "@/utils/github";
import { groupCommitsIntoStories } from "@/utils/commitGrouper";
import type { DerivedStory } from "@/utils/commitGrouper";
import type { ProjectStatus } from "@/data/config";

export type RepoCommits = {
  repo: string;
  commits: GitHubCommit[];
};

export type { DerivedStory };

export function useGitHubRepos() {
  return useQuery({
    queryKey: ["github", "repos"],
    queryFn: fetchRepos,
    staleTime: 1000 * 60 * 5,
  });
}

export function useGitHubUser() {
  return useQuery({
    queryKey: ["github", "user"],
    queryFn: fetchUser,
    staleTime: 1000 * 60 * 10,
  });
}

export function useGitHubCommits(repo: string) {
  return useQuery({
    queryKey: ["github", "commits", repo],
    queryFn: () => fetchCommits(repo),
    enabled: !!repo,
    staleTime: 1000 * 60 * 5,
  });
}

export function useAllProjectStories(repos: string[]) {
  const queries = useQueries({
    queries: repos.map((repo) => ({
      queryKey: ["github", "commits", repo],
      queryFn: () => fetchCommits(repo),
      staleTime: 1000 * 60 * 5,
      enabled: repos.length > 0,
    })),
  });

  const isLoading = queries.some((q) => q.isLoading);
  const isError = queries.some((q) => q.isError);

  const data = new Map<string, DerivedStory[]>();
  repos.forEach((repo, i) => {
    const commits = queries[i].data;
    if (commits) {
      data.set(repo, groupCommitsIntoStories(commits));
    }
  });

  return { data, isLoading, isError };
}

export function useProjectStories(repo: string) {
  const query = useGitHubCommits(repo);

  const data = query.data ? groupCommitsIntoStories(query.data) : undefined;

  return {
    data,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

export type ProjectIssueStats = {
  total: number;
  open: number;
  closed: number;
  status: ProjectStatus;
};

export function useProjectStatus(repo: string) {
  const query = useQuery({
    queryKey: ["github", "issues", repo],
    queryFn: () => fetchIssues(repo),
    enabled: !!repo,
    staleTime: 1000 * 60 * 5,
  });

  const stats: ProjectIssueStats | undefined = query.data
    ? {
        total: query.data.length,
        open: query.data.filter((i) => i.state === "open").length,
        closed: query.data.filter((i) => i.state === "closed").length,
        status: calculateProjectStatus(query.data),
      }
    : undefined;

  return {
    stats,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}

function calculateProjectStatus(issues: GitHubIssue[]): ProjectStatus {
  const total = issues.length;
  const open = issues.filter((i) => i.state === "open").length;

  if (total === 0) return "Planning";
  if (open === 0) return "Live";
  return "In Progress";
}
