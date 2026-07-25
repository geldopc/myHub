import type { VercelRequest, VercelResponse } from "@vercel/node";

const USERNAME = "geldopc";

const ALLOWED_ORIGINS = [
  "https://geldopc.github.io",
  "http://localhost:5175",
  "http://localhost:3000",
];

function setCors(req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin ?? "";
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Vary", "Origin");
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCors(req, res);

  if (req.method === "OPTIONS") return res.status(204).end();

  const token = process.env.GITHUB_TOKEN;
  if (!token) return res.status(500).json({ error: "GITHUB_TOKEN not configured" });

  const repo = req.query.repo as string | undefined;
  if (!repo) return res.status(400).json({ error: "Missing required query param: repo" });

  const response = await fetch(
    `https://api.github.com/repos/${USERNAME}/${repo}/commits?per_page=100`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    }
  );

  if (response.status === 404) {
    return res.status(200).json([]);
  }

  if (!response.ok) {
    console.error("[commits] GitHub API error", response.status, repo);
    return res.status(502).json({ error: "GitHub API error", status: response.status });
  }

  const json = await response.json();

  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=60");
  return res.status(200).json(json);
}
