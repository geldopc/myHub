#!/usr/bin/env node
// Migration: Tasks DB Project field Select → Relation (Projects DB)
// Run once: node scripts/migrate-to-relations.js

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

const TOKEN = process.env.NOTION_TOKEN;
const PROJECTS_DB = '3981d92d-dfd0-8131-b1a7-dd6301c59f3f';
const TASKS_DB    = '3981d92d-dfd0-81a0-95fa-c1919bf9b101';
const H = {
  Authorization: `Bearer ${TOKEN}`,
  'Content-Type': 'application/json',
  'Notion-Version': '2022-06-28',
};

async function notion(method, path, body) {
  const res = await fetch(`https://api.notion.com/v1${path}`, {
    method, headers: H, body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Notion ${method} ${path}: ${data.message}`);
  return data;
}

// Step 1 — get all projects (name → page ID map)
console.log('\n1. Buscando projetos...');
const projectsData = await notion('POST', `/databases/${PROJECTS_DB}/query`, { page_size: 100 });
const projectMap = {}; // repo name → page id
for (const page of projectsData.results) {
  const name = page.properties['Name']?.title?.[0]?.plain_text ?? '';
  const repo = page.properties['Repo']?.rich_text?.[0]?.plain_text ?? name;
  projectMap[repo] = page.id;
  projectMap[name] = page.id; // also index by display name
}
console.log(`   Encontrados: ${Math.ceil(Object.keys(projectMap).length / 2)} projetos`);
console.log('  ', Object.keys(projectMap).filter((_, i) => i % 2 === 0).join(', '));

// Step 2 — add Relation property to Tasks DB
console.log('\n2. Adicionando propriedade Relation ao Tasks DB...');
try {
  await notion('PATCH', `/databases/${TASKS_DB}`, {
    properties: {
      'Project Relation': {
        relation: {
          database_id: PROJECTS_DB,
          dual_property: {
            synced_property_name: 'Tasks',
          },
        },
      },
    },
  });
  console.log('   ✅ Propriedade "Project Relation" criada.');
} catch (e) {
  if (e.message.includes('already exists')) {
    console.log('   ℹ️  Propriedade já existe, continuando.');
  } else {
    throw e;
  }
}

// Step 3 — get all tasks
console.log('\n3. Buscando todas as tasks...');
const tasksData = await notion('POST', `/databases/${TASKS_DB}/query`, { page_size: 100 });
const tasks = tasksData.results.map(page => ({
  id: page.id,
  title: page.properties['Story']?.title?.[0]?.plain_text ?? '?',
  project: page.properties['Project']?.select?.name ?? null,
}));
console.log(`   Encontradas: ${tasks.length} tasks`);

// Step 4 — update each task with the relation
console.log('\n4. Migrando tasks para Relation...');
let ok = 0, skipped = 0;
for (const task of tasks) {
  if (!task.project) { skipped++; continue; }
  const projectId = projectMap[task.project];
  if (!projectId) {
    console.log(`   ⚠️  Projeto não encontrado para task "${task.title}" (project: "${task.project}")`);
    skipped++;
    continue;
  }
  try {
    await notion('PATCH', `/pages/${task.id}`, {
      properties: {
        'Project Relation': { relation: [{ id: projectId }] },
      },
    });
    process.stdout.write('.');
    ok++;
  } catch (e) {
    console.log(`\n   ❌ Falha em "${task.title}": ${e.message}`);
    skipped++;
  }
}
console.log(`\n   ✅ ${ok} tasks migradas, ${skipped} puladas`);

// Step 5 — verify
console.log('\n5. Verificando...');
const verification = await notion('POST', `/databases/${TASKS_DB}/query`, {
  page_size: 3,
  filter: {
    property: 'Project Relation',
    relation: { is_not_empty: true },
  },
});
console.log(`   Tasks com Relation preenchida: ${verification.results.length} (amostra de 3)`);
for (const p of verification.results) {
  const title = p.properties['Story']?.title?.[0]?.plain_text ?? '?';
  const rel = p.properties['Project Relation']?.relation?.[0]?.id ?? 'none';
  console.log(`   • ${title} → ${rel.slice(0, 8)}...`);
}

console.log(`
✅  Migração concluída!

Próximo passo no Notion:
  1. Abra o Tasks DB
  2. Renomeie "Project Relation" → "Project" (depois delete o select antigo se desejar)
  3. Em cada página de projeto, o Notion vai mostrar as tasks vinculadas automaticamente

Depois rode: node scripts/myhub.js status
`);
