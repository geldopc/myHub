# hub

Portfolio dashboard tracking status, progress, and commit history for all of my projects.

**Live →** [geldopc.github.io/myHub](https://geldopc.github.io/myHub/)

![Home](docs/assets/screenshot-home.png)

---

## What it does

- Lists every project with its status, tasks and progress
- Reads tasks and commit history from the **GitHub REST API**, refreshed on every deploy and once a day
- Groups commits into derived "stories" using conventional commit scopes (`feat(scope): ...`)
- Shows a timeline of stories per project with expandable commit lists

![Project Detail](docs/assets/screenshot-detail.png)

---

## Stack

| Layer | Choice |
|---|---|
| Build | Vite 6 + TypeScript |
| UI | React 19 + Tailwind v4 + shadcn/ui (zinc, dark) |
| Data fetching | TanStack Query v5 |
| Data source | GitHub REST API |
| Deploy | GitHub Pages via GitHub Actions |
| Tests | Playwright (E2E) + Vitest (unit) |

---

## Architecture

- **No token in the browser** — `scripts/snapshot-github.js` runs at deploy time and saves tasks and commits to `github.json`. If the file is missing, the site calls the public API
- **Project list** — name, status, stack and dates live in `src/data/projects.ts`
- **Atomic design** — `elements` → `widgets` → `modules` → `templates` → `pages`
- **Commit grouper** — `src/utils/commitGrouper.ts` groups commits by conventional commit scope, falling back to consecutive type grouping

---

## Running locally

```bash
npm install
```

```bash
npm run dev       # dev server
npm run snapshot  # optional: save GitHub data to public/github.json
npm run build     # production build
npm run typecheck # type check (separate from build)
npx playwright test  # E2E tests
```

---

## CI/CD

Push to `main` → GitHub Actions builds → deploys to GitHub Pages automatically.
It also runs once a day to refresh the data. It uses the token GitHub Actions provides, so there are no secrets to set up.
