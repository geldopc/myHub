import type { GitHubSnapshot } from "@/data/snapshot";

const BASE_URL = "https://api.github.com";
const USERNAME = "geldopc";

export type GitHubRepo = {
  name: string;
  description: string | null;
  htmlUrl: string;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
  pushedAt: string;
};

export type GitHubCommit = {
  sha: string;
  message: string;
  date: string;
  author: string;
  htmlUrl: string;
};

let snapshotPromise: Promise<GitHubSnapshot | null> | undefined;

// The deploy writes github.json with a server-side token, so visitors don't
// need one. Without it (local dev), calls go to the public API.
function loadSnapshot(): Promise<GitHubSnapshot | null> {
  snapshotPromise ??= fetch(`${import.meta.env.BASE_URL}github.json`)
    .then((res) => (res.ok ? res.json() : null))
    .catch(() => null);
  return snapshotPromise;
}

async function githubFetch<T>(path: string, fallbackOn404?: T): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  // 409 covers "Git Repository is empty" — same fallback as a missing resource.
  if ((res.status === 404 || res.status === 409) && fallbackOn404 !== undefined) {
    return fallbackOn404;
  }
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

type RawRepo = {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

type RawCommit = {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
};

export async function fetchRepos(): Promise<GitHubRepo[]> {
  const raw = await githubFetch<RawRepo[]>(
    `/users/${USERNAME}/repos?sort=pushed&per_page=100`
  );

  return raw
    .filter((r) => !r.fork && !r.archived)
    .map((r) => ({
      name: r.name,
      description: r.description,
      htmlUrl: r.html_url,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      updatedAt: r.updated_at,
      pushedAt: r.pushed_at,
    }));
}

export async function fetchCommits(
  repo: string,
  perPage = 100
): Promise<GitHubCommit[]> {
  const saved = (await loadSnapshot())?.commits[repo];
  if (saved) return saved;

  const raw = await githubFetch<RawCommit[]>(
    `/repos/${USERNAME}/${repo}/commits?per_page=${perPage}`,
    []
  );

  return raw.map((c) => ({
    sha: c.sha,
    message: c.commit.message,
    date: c.commit.author.date,
    author: c.commit.author.name,
    htmlUrl: c.html_url,
  }));
}

export type GitHubIssue = {
  number: number;
  title: string;
  state: "open" | "closed";
  createdAt: string;
  updatedAt: string;
  htmlUrl: string;
  labels: string[];
};

type RawIssue = {
  number: number;
  title: string;
  state: "open" | "closed";
  created_at: string;
  updated_at: string;
  html_url: string;
  labels: Array<{ name: string }>;
  pull_request?: unknown;
};

// The issues endpoint also returns pull requests, and "[commit]" issues only
// mirror finished commits. Neither is a task to be done.
function isTask(issue: RawIssue): boolean {
  return !issue.pull_request && !issue.title.startsWith("[commit]");
}

export async function fetchIssues(
  repo: string,
  perPage = 100
): Promise<GitHubIssue[]> {
  const saved = (await loadSnapshot())?.issues[repo];
  if (saved) return saved;

  const raw = await githubFetch<RawIssue[]>(
    `/repos/${USERNAME}/${repo}/issues?per_page=${perPage}&state=all`,
    []
  );

  return raw.filter(isTask).map((i) => ({
    number: i.number,
    title: i.title,
    state: i.state,
    createdAt: i.created_at,
    updatedAt: i.updated_at,
    htmlUrl: i.html_url,
    labels: i.labels.map((l) => l.name),
  }));
}

export type GitHubUser = {
  login: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
  publicRepos: number;
  followers: number;
  htmlUrl: string;
};

type RawUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  html_url: string;
};

export async function fetchUser(): Promise<GitHubUser> {
  const saved = (await loadSnapshot())?.user;
  if (saved) return saved;

  const raw = await githubFetch<RawUser>(`/users/${USERNAME}`);

  return {
    login: raw.login,
    name: raw.name,
    avatarUrl: raw.avatar_url,
    bio: raw.bio,
    publicRepos: raw.public_repos,
    followers: raw.followers,
    htmlUrl: raw.html_url,
  };
}
