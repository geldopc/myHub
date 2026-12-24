#!/usr/bin/env node
// Saves commits, tasks and profile to public/github.json at deploy time.
// The token stays on the build machine and never reaches the published site.

import { writeFileSync } from "fs";
import { createServer } from "vite";

const token = process.env.GITHUB_TOKEN;
if (token) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (url, init = {}) =>
    String(url).startsWith("https://api.github.com/")
      ? originalFetch(url, { ...init, headers: { ...init.headers, Authorization: `Bearer ${token}` } })
      : originalFetch(url, init);
}

const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
});

try {
  const { PROJECTS } = await server.ssrLoadModule("/src/data/projects.ts");
  const { fetchCommits, fetchIssues, fetchUser } = await server.ssrLoadModule("/src/utils/github.ts");

  const snapshot = {
    generatedAt: new Date().toISOString(),
    user: await fetchUser(),
    commits: {},
    issues: {},
  };

  for (const { repo } of PROJECTS) {
    try {
      snapshot.commits[repo] = await fetchCommits(repo);
      snapshot.issues[repo] = await fetchIssues(repo);
      console.log(`${repo}: ${snapshot.commits[repo].length} commits, ${snapshot.issues[repo].length} tasks`);
    } catch (error) {
      // The site falls back to the public API for this repo.
      console.warn(`${repo}: skipped (${error.message})`);
    }
  }

  writeFileSync("public/github.json", JSON.stringify(snapshot));
} catch (error) {
  // A GitHub outage must not block the deploy.
  console.warn(`No snapshot saved (${error.message})`);
} finally {
  await server.close();
}
