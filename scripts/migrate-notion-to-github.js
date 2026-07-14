#!/usr/bin/env node
// Migrate Notion → GitHub Projects v2
// Usage: node scripts/migrate-notion-to-github.js [--project hub] [--dry-run]

import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

function loadEnv() {
  const p = resolve(process.cwd(), '.env.local');
  if (existsSync(p)) {
    const env = readFileSync(p, 'utf-8');
    for (const line of env.split('\n')) {
      const eq = line.indexOf('=');
      if (eq > 0) process.env[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
    }
  }
}
loadEnv();

const NOTION_TOKEN = process.env.NOTION_TOKEN;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const PROJECTS_DB = '3981d92d-dfd0-8131-b1a7-dd6301c59f3f';
const TASKS_DB    = '3981d92d-dfd0-81a0-95fa-c1919bf9b101';
const OWNER = 'geldopc';
const REPO = 'hub';

if (!NOTION_TOKEN || !GITHUB_TOKEN) {
  console.error('❌ NOTION_TOKEN e GITHUB_TOKEN são obrigatórios em .env.local');
  process.exit(1);
}

const args = process.argv.slice(2);
const filterProject = args.find(a => a.startsWith('--project='))?.split('=')[1] || null;
const dryRun = args.includes('--dry-run');

const NOTION_H = { Authorization: `Bearer ${NOTION_TOKEN}`, 'Content-Type': 'application/json', 'Notion-Version': '2022-06-28' };
const GITHUB_H = { Authorization: `Bearer ${GITHUB_TOKEN}`, 'Content-Type': 'application/json' };

async function notion(method, path, body) {
  const res = await fetch(`https://api.notion.com/v1${path}`, { method, headers: NOTION_H, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json();
  if (!res.ok) throw new Error(`Notion: ${data.message}`);
  return data;
}

async function github(method, path, body) {
  const res = await fetch(`https://api.github.com${path}`, { method, headers: GITHUB_H, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json();
  if (!res.ok) throw new Error(`GitHub: ${data.message}`);
  return data;
}

console.log('\n📦 Migrando Notion → GitHub Projects v2\n');

// 1. Fetch Notion data
console.log('1️⃣ Buscando dados do Notion...');
const projData = await notion('POST', `/databases/${PROJECTS_DB}/query`, { page_size: 100 });
const projects = projData.results.map(p => ({
  id: p.id,
  name: p.properties['Name']?.title?.[0]?.plain_text ?? '?',
  repo: p.properties['Repo']?.rich_text?.[0]?.plain_text ?? '',
}));

const tasksData = await notion('POST', `/databases/${TASKS_DB}/query`, { page_size: 100 });
const tasks = tasksData.results.map(t => {
  const p = t.properties;
  return {
    id: t.id,
    title: p['Story']?.title?.[0]?.plain_text ?? '?',
    project: p['Project']?.relation?.[0]?.id ?? null,
    status: p['Status']?.select?.name ?? 'Backlog',
    priority: p['Priority']?.select?.name ?? 'P3',
    size: p['Size']?.select?.name ?? 'M',
    epic: p['Epic']?.select?.name ?? 'General',
  };
});

console.log(`   ✅ ${projects.length} projetos, ${tasks.length} tasks`);

// Filter if specified
const filteredProjects = filterProject
  ? projects.filter(p => p.name.toLowerCase() === filterProject.toLowerCase())
  : projects;
const filteredTasks = tasks.filter(t =>
  !filterProject || filteredProjects.some(p => p.id === t.project)
);

console.log(`   Será migrado: ${filteredProjects.length} projetos, ${filteredTasks.length} tasks`);

if (dryRun) {
  console.log('\n🔍 DRY RUN - Nenhuma mudança será feita\n');
  for (const proj of filteredProjects) {
    const count = filteredTasks.filter(t => t.project === proj.id).length;
    console.log(`   ${proj.name}: ${count} tasks`);
  }
  process.exit(0);
}

// 2. Create GitHub issues
console.log('\n2️⃣ Criando issues no GitHub...');
const issues = [];
for (const task of filteredTasks) {
  try {
    const res = await github('POST', `/repos/${OWNER}/${REPO}/issues`, {
      title: task.title,
      labels: [`migration:notion`, `epic:${task.epic.toLowerCase()}`, `priority:${task.priority.toLowerCase()}`],
      body: `Migrado do Notion\n\n- Epic: ${task.epic}\n- Priority: ${task.priority}\n- Size: ${task.size}\n- Status: ${task.status}`,
    });
    issues.push({ title: task.title, number: res.number, notionId: task.id });
    process.stdout.write('.');
  } catch (e) {
    console.log(`\n   ⚠️  Erro em "${task.title}": ${e.message}`);
  }
}
console.log(`\n   ✅ ${issues.length} issues criadas`);

// 3. Create Project
console.log('\n3️⃣ Criando Project no GitHub...');
try {
  const projectRes = await github('POST', `/repos/${OWNER}/${REPO}/projects`, {
    name: 'myHub',
    body: 'Portfólio projects e tasks',
  });
  console.log(`   ✅ Project criado: ${projectRes.html_url}`);
  console.log(`\n✅ Migração concluída!\n`);
  console.log('Próximos passos:');
  console.log('  1. Abra: https://github.com/geldopc/hub/projects');
  console.log('  2. Configure os campos do Project');
  console.log('  3. Teste a API: node scripts/query-github-projects.js\n');
} catch (e) {
  console.log(`   ⚠️  Project: ${e.message}`);
  console.log('\n✅ Issues criadas. Crie o Project manualmente no GitHub.\n');
}
