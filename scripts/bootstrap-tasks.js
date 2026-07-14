#!/usr/bin/env node
// Bootstrap: Cria tasks padrão para todos os projetos
// Usage: node scripts/bootstrap-tasks.js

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

// Tasks padrão para cada novo projeto
const TEMPLATE_TASKS = [
  { title: 'Setup do repositório', epic: 'Setup', priority: 'P1', size: 'XS' },
  { title: 'Configurar build e dev server', epic: 'Setup', priority: 'P1', size: 'S' },
  { title: 'Implementar deploy inicial', epic: 'Deploy', priority: 'P1', size: 'S' },
];

console.log('\n🚀 Bootstrap de Tasks para todos os projetos\n');

// 1. Buscar todos os projetos
console.log('1️⃣ Buscando projetos...');
const projData = await notion('POST', `/databases/${PROJECTS_DB}/query`, { page_size: 100 });
const projects = projData.results.map(p => ({
  id: p.id,
  name: p.properties['Name']?.title?.[0]?.plain_text ?? '?',
  repo: p.properties['Repo']?.rich_text?.[0]?.plain_text ?? '',
}));
console.log(`   Encontrados: ${projects.length} projetos`);

// 2. Buscar tarefas existentes para saber quais projetos já têm tasks
console.log('\n2️⃣ Verificando projetos com tasks...');
const tasksData = await notion('POST', `/databases/${TASKS_DB}/query`, { page_size: 100 });
const projectsWithTasks = new Set();
for (const t of tasksData.results) {
  const projRel = t.properties['Project']?.relation;
  if (projRel && projRel.length > 0) {
    projectsWithTasks.add(projRel[0].id);
  }
}
console.log(`   Projetos com tasks: ${projectsWithTasks.size}`);

// 3. Criar tasks para projetos sem tasks
console.log('\n3️⃣ Criando tasks padrão...\n');
let created = 0;
for (const proj of projects) {
  if (projectsWithTasks.has(proj.id)) {
    console.log(`   ✅ ${proj.name.padEnd(25)} (já tem tasks)`);
    continue;
  }

  console.log(`   🔄 ${proj.name.padEnd(25)} criando...`);
  for (const tmpl of TEMPLATE_TASKS) {
    try {
      await notion('POST', '/pages', {
        parent: { database_id: TASKS_DB },
        properties: {
          'Story':    { title: [{ text: { content: tmpl.title } }] },
          'Project':  { relation: [{ id: proj.id }] },
          'Status':   { select: { name: 'Backlog' } },
          'Priority': { select: { name: tmpl.priority } },
          'Size':     { select: { name: tmpl.size } },
          'Epic':     { select: { name: tmpl.epic } },
        },
      });
      created++;
    } catch (e) {
      console.log(`      ⚠️  Erro: ${e.message}`);
    }
  }
  console.log(`      ✅ +${TEMPLATE_TASKS.length} tasks`);
}

console.log(`\n✅ Bootstrap concluído! ${created} tasks criadas\n`);
console.log('Próximo passo:');
console.log('  1. Recarregue o Notion (F5)');
console.log('  2. Clique em cada projeto para ver as tasks\n');
