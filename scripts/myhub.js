#!/usr/bin/env node
// myHub project manager — Notion + GitHub + Vercel
// Usage: node scripts/myhub.js <command> [options]

import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { execSync } from "child_process";
import { createInterface } from "readline";

// Load .env.local — walk candidates from cwd
function loadEnv() {
  const candidates = [
    resolve(process.cwd(), ".env.local"),
    resolve(process.cwd(), "../hub/.env.local"),
  ];
  for (const p of candidates) {
    if (existsSync(p)) {
      const env = readFileSync(p, "utf-8");
      for (const line of env.split("\n")) {
        const eq = line.indexOf("=");
        if (eq > 0) {
          const key = line.slice(0, eq).trim();
          const val = line.slice(eq + 1).trim();
          if (!process.env[key]) process.env[key] = val;
        }
      }
      return;
    }
  }
}
loadEnv();

const TOKEN       = process.env.NOTION_TOKEN;
const PROJECTS_DB = "3981d92d-dfd0-8131-b1a7-dd6301c59f3f";
const TASKS_DB    = "3981d92d-dfd0-81a0-95fa-c1919bf9b101";

if (!TOKEN) {
  console.error("❌  NOTION_TOKEN not set. Add to .env.local");
  process.exit(1);
}

const HEADERS = {
  Authorization: `Bearer ${TOKEN}`,
  "Content-Type": "application/json",
  "Notion-Version": "2022-06-28",
};

async function notion(method, path, body) {
  const res = await fetch(`https://api.notion.com/v1${path}`, {
    method,
    headers: HEADERS,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("❌  Notion API error:", data.message);
    process.exit(1);
  }
  return data;
}

// ── Projects ──────────────────────────────────────────────────────────────────

async function getProjects() {
  const data = await notion("POST", `/databases/${PROJECTS_DB}/query`, {
    sorts: [{ property: "Name", direction: "ascending" }],
  });
  return data.results.map((page) => {
    const p = page.properties;
    return {
      id:          page.id,
      repo:        p["Repo"]?.rich_text?.[0]?.plain_text ?? p["Name"]?.title?.[0]?.plain_text ?? "",
      name:        p["Name"]?.title?.[0]?.plain_text ?? "(sem nome)",
      status:      p["Status"]?.select?.name ?? "—",
      progress:    Math.round((p["Progress"]?.number ?? 0) * 100),
      tasksTotal:  p["Tasks Total"]?.number ?? 0,
      tasksDone:   p["Tasks Done"]?.number ?? 0,
      description: p["Description"]?.rich_text?.[0]?.plain_text ?? "",
      stack:       p["Stack"]?.rich_text?.[0]?.plain_text ?? "",
    };
  });
}

async function createProject({ name, repo, description, stack, demoUrl, status = "Planning" }) {
  const properties = {
    "Name":   { title: [{ text: { content: name } }] },
    "Status": { select: { name: status } },
  };
  if (repo)        properties["Repo"]        = { rich_text: [{ text: { content: repo } }] };
  if (description) properties["Description"] = { rich_text: [{ text: { content: description } }] };
  if (stack)       properties["Stack"]       = { rich_text: [{ text: { content: stack } }] };
  if (demoUrl)     properties["Demo URL"]    = { url: demoUrl };

  return notion("POST", "/pages", { parent: { database_id: PROJECTS_DB }, properties });
}

// ── Tasks ──────────────────────────────────────────────────────────────────────

async function getTasks({ project, status } = {}) {
  const filters = [];
  if (project) filters.push({ property: "Project", select: { equals: project } });
  if (status)  filters.push({ property: "Status",  select: { equals: status } });

  const body = {
    page_size: 100,
    sorts: [
      { property: "Priority", direction: "ascending" },
      { property: "Epic",     direction: "ascending" },
    ],
  };
  if (filters.length === 1) body.filter = filters[0];
  if (filters.length  >  1) body.filter = { and: filters };

  const data = await notion("POST", `/databases/${TASKS_DB}/query`, body);
  return data.results.map((page) => {
    const p = page.properties;
    return {
      id:      page.id,
      title:   p["Story"]?.title?.[0]?.plain_text    ?? "(sem título)",
      project: p["Project"]?.relation?.[0]?.id ?? p["Project"]?.select?.name ?? "—",
      status:  p["Status"]?.select?.name              ?? "—",
      epic:    p["Epic"]?.select?.name                ?? "—",
      priority:p["Priority"]?.select?.name            ?? "—",
      size:    p["Size"]?.select?.name                ?? "—",
    };
  });
}

async function createTask({ title, project, epic, priority = "P2", size = "M", status = "Backlog" }) {
  const properties = {
    "Story":    { title: [{ text: { content: title } }] },
    "Status":   { select: { name: status } },
    "Priority": { select: { name: priority } },
    "Size":     { select: { name: size } },
  };
  if (project) properties["Project"] = { select: { name: project } };
  if (epic)    properties["Epic"]    = { select: { name: epic } };

  return notion("POST", "/pages", { parent: { database_id: TASKS_DB }, properties });
}

async function setTaskStatus(title, project, newStatus) {
  const all = [
    ...(await getTasks({ project, status: "Backlog" })),
    ...(await getTasks({ project, status: "In Progress" })),
    ...(await getTasks({ project, status: "Backlog" })),
  ];
  const task = all.find((t) => t.title.toLowerCase() === title.toLowerCase());
  if (!task) {
    console.error(`❌  Task não encontrada: "${title}"${project ? ` (projeto: ${project})` : ""}`);
    process.exit(1);
  }
  await notion("PATCH", `/pages/${task.id}`, {
    properties: { "Status": { select: { name: newStatus } } },
  });
  return task;
}

// ── CLI ────────────────────────────────────────────────────────────────────────

function parseArgs(args) {
  const flags = {};
  const positional = [];
  let i = 0;
  while (i < args.length) {
    if (args[i].startsWith("--")) {
      flags[args[i].slice(2)] = args[i + 1] ?? true;
      i += 2;
    } else {
      positional.push(args[i]);
      i++;
    }
  }
  return { flags, positional };
}

const STATUS_ICON = { "Live": "🟢", "In Progress": "🟡", "Planning": "⚪", "Paused": "⏸️" };

const [, , command, ...rest] = process.argv;
const { flags, positional } = parseArgs(rest);

// ─ status ────────────────────────────────────────────────────────────────────
if (command === "status") {
  const projects = await getProjects();
  console.log(`\n📊  myHub Projects (${projects.length})\n`);
  for (const p of projects) {
    const icon     = STATUS_ICON[p.status] ?? "❓";
    const tasks    = p.tasksTotal > 0 ? `  ${p.tasksDone}/${p.tasksTotal} tasks` : "";
    const progress = p.progress   > 0 ? `  ${p.progress}%` : "";
    console.log(`  ${icon}  ${p.name.padEnd(24)} ${p.status.padEnd(13)}${progress}${tasks}`);
  }
  console.log("");

// ─ next ──────────────────────────────────────────────────────────────────────
} else if (command === "next") {
  const project    = flags.project ?? positional[0];
  const inProgress = await getTasks({ project, status: "In Progress" });
  const todo       = await getTasks({ project, status: "Backlog" });
  const candidate  = inProgress[0] ?? todo[0];

  if (!candidate) {
    console.log(`🎉  Nenhuma task pendente${project ? ` para "${project}"` : ""}!\n`);
    process.exit(0);
  }
  console.log(`\n📌  Próxima task\n`);
  console.log(`  Título:     ${candidate.title}`);
  console.log(`  Projeto:    ${candidate.project}`);
  console.log(`  Epic:       ${candidate.epic}`);
  console.log(`  Status:     ${candidate.status}`);
  console.log(`  Prioridade: ${candidate.priority}   Tamanho: ${candidate.size}\n`);

// ─ list ──────────────────────────────────────────────────────────────────────
} else if (command === "list") {
  const project  = flags.project ?? positional[0];
  const filterSt = flags.status;
  const tasks    = await getTasks({ project, status: filterSt });

  if (!tasks.length) {
    console.log(project ? `📭  Nenhuma task para "${project}"` : "📭  Nenhuma task encontrada");
    process.exit(0);
  }

  const grouped = {};
  for (const t of tasks) {
    const key = `${t.project} › ${t.epic}`;
    (grouped[key] ??= []).push(t);
  }

  console.log(`\n📋  Tasks (${tasks.length})\n`);
  for (const [group, items] of Object.entries(grouped)) {
    console.log(`  ${group}`);
    for (const t of items) {
      const icon = t.status === "Done" ? "✅" : t.status === "In Progress" ? "🔄" : "⬜";
      console.log(`    ${icon}  ${t.title.padEnd(42)} ${t.size} · ${t.priority}`);
    }
    console.log("");
  }

// ─ start ─────────────────────────────────────────────────────────────────────
} else if (command === "start") {
  const title = positional.join(" ");
  if (!title) { console.error('Usage: start "Task title" [--project repo]'); process.exit(1); }
  const task = await setTaskStatus(title, flags.project, "In Progress");
  console.log(`🔄  Marcada como In Progress: "${task.title}"`);

// ─ done ──────────────────────────────────────────────────────────────────────
} else if (command === "done") {
  const title = positional.join(" ");
  if (!title) { console.error('Usage: done "Task title" [--project repo]'); process.exit(1); }
  const task = await setTaskStatus(title, flags.project, "Done");
  console.log(`✅  Marcada como Done: "${task.title}"`);

// ─ add-task ──────────────────────────────────────────────────────────────────
} else if (command === "add-task") {
  const title = positional.join(" ");
  if (!title)         { console.error('Usage: add-task "Título" --project repo [--epic nome] [--priority P1] [--size M]'); process.exit(1); }
  if (!flags.project) { console.error("❌  --project é obrigatório"); process.exit(1); }

  await createTask({
    title,
    project:  flags.project,
    epic:     flags.epic,
    priority: flags.priority,
    size:     flags.size,
  });
  console.log(`✅  Task criada: "${title}" → ${flags.project}`);

// ─ new-project ───────────────────────────────────────────────────────────────
} else if (command === "new-project") {
  console.log("\n🆕  Novo projeto no myHub\n");
  const rl  = createInterface({ input: process.stdin, output: process.stdout });
  const ask = (label, required) =>
    new Promise((r) => rl.question(`  ${label}${required ? " *" : " (opcional)"}: `, r));

  const name        = await ask("Nome do projeto", true);
  const repo        = await ask("GitHub repo slug (ex: myJsonFormatter)", true);
  const description = await ask("Descrição");
  const stack       = await ask("Stack (ex: Vite + React + TS)");
  const demoUrl     = await ask("Demo URL");
  rl.close();

  if (!name || !repo) { console.error("\n❌  Nome e repo são obrigatórios\n"); process.exit(1); }

  const page = await createProject({
    name,
    repo,
    description: description || undefined,
    stack:       stack       || undefined,
    demoUrl:     demoUrl     || undefined,
  });

  console.log(`\n✅  Projeto criado: ${name}`);
  console.log(`   Notion: ${page.url}\n`);
  console.log("💡  Próximos passos:");
  console.log(`   1. gh repo create geldopc/${repo} --public`);
  console.log(`   2. node scripts/myhub.js add-task "Setup inicial" --project ${repo} --epic "Setup" --priority P1 --size S`);
  console.log(`   3. node scripts/myhub.js sync\n`);

// ─ sync ──────────────────────────────────────────────────────────────────────
} else if (command === "sync") {
  console.log("🚀  Deploy para Vercel production...");
  try {
    execSync("vercel --prod", { stdio: "inherit", cwd: process.cwd() });
    console.log("✅  Dashboard: https://geldopc.github.io/myHub/");
  } catch {
    console.error("❌  Deploy falhou. Verifique se `vercel` está instalado e autenticado.");
    process.exit(1);
  }

// ─ help ──────────────────────────────────────────────────────────────────────
} else {
  console.log(`
Usage: node scripts/myhub.js <command>

  status                                    Todos os projetos e progresso
  next   [--project <repo>]                 Próxima task pendente
  list   [--project <repo>] [--status X]   Listar tasks
  start  "título" [--project <repo>]        Iniciar task (In Progress)
  done   "título" [--project <repo>]        Concluir task (Done)
  add-task "título" --project <repo>        Criar nova task
              [--epic <nome>]
              [--priority P1|P2|P3]
              [--size XS|S|M|L|XL]
  new-project                               Wizard: criar projeto no Notion
  sync                                      Deploy vercel --prod

Databases (Notion):
  Projects: ${PROJECTS_DB}
  Tasks:    ${TASKS_DB}
`);
}
