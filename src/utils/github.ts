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

async function githubFetch<T>(path: string, fallbackOn404?: T): Promise<T> {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
  };

  const res = await fetch(`${BASE_URL}${path}`, { headers });
  if (res.status === 404 && fallbackOn404 !== undefined) return fallbackOn404;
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
  // perPage is fixed at 100 on the proxy; param kept for interface compatibility
  _perPage = 100
): Promise<GitHubCommit[]> {
  const apiBase = import.meta.env.VITE_API_URL as string | undefined;
  if (!apiBase) return [];

  const res = await fetch(
    `${apiBase}/api/commits?repo=${encodeURIComponent(repo)}`
  );
  if (res.status === 404) return [];
  if (!res.ok) {
    throw new Error(`Commits proxy ${res.status}: ${res.statusText}`);
  }

  const raw: RawCommit[] = await res.json();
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
};

export async function fetchIssues(
  repo: string,
  perPage = 100
): Promise<GitHubIssue[]> {
  const raw = await githubFetch<RawIssue[]>(
    `/repos/${USERNAME}/${repo}/issues?per_page=${perPage}&state=all`,
    []
  );

  return raw.map((i) => ({
    number: i.number,
    title: i.title,
    state: i.state,
    createdAt: i.created_at,
    updatedAt: i.updated_at,
    htmlUrl: i.html_url,
    labels: i.labels.map((l) => l.name),
  }));
}
