// Workspaces: uma pasta por site ou plataforma, com workspace.json, index.html e (na plataforma) api/ e db/.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const TIPOS = {
  site: { label: 'Site', descricao: 'Só o front: páginas estáticas na CDN.' },
  plataforma: { label: 'Plataforma', descricao: 'Front e back: páginas, API e banco próprios.' },
};

const slug = (s) =>
  String(s || 'workspace')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'workspace';

const PLACEHOLDER = (nome) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${nome.replace(/</g, '')}</title>
<style>
:root{--cor-fundo:#f6f5f2;--cor-texto:#1c1b19;--cor-apoio:#6b6760;--fonte-texto:system-ui,sans-serif}
body{margin:0;min-height:100dvh;display:grid;place-items:center;background:var(--cor-fundo);color:var(--cor-texto);font-family:var(--fonte-texto)}
main{text-align:center;padding:24px}
p{color:var(--cor-apoio)}
</style>
</head>
<body>
<main><h1>${nome.replace(/</g, '')}</h1><p>Este site ainda está sendo criado.</p></main>
</body>
</html>
`;

// ── Back-end por recursos ──
// Cada recurso traz as rotas do Worker e as tabelas do D1. O onboarding da plataforma escolhe quais entram.
export const RECURSOS_BACK = {
  contato: {
    nome: 'Formulário de contato',
    rotas: ['POST /api/contato {nome, contato, mensagem}'],
    codigo: `    if (url.pathname === '/api/contato' && request.method === 'POST') {
      const data = await corpo(request);
      const nome = texto(data.nome, 120);
      const contato = texto(data.contato, 160);
      if (!nome || !contato) return json({ erro: 'Preencha nome e contato.' }, 400);
      await env.DB.prepare('INSERT INTO contatos (nome, contato, mensagem) VALUES (?, ?, ?)').bind(nome, contato, texto(data.mensagem, 4000)).run();
      return json({ ok: true });
    }`,
    sql: `CREATE TABLE IF NOT EXISTS contatos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  contato TEXT NOT NULL,
  mensagem TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);`,
  },
  agendamento: {
    nome: 'Agendamento',
    rotas: ['GET /api/horarios?data=AAAA-MM-DD (horários ocupados)', 'POST /api/agendamentos {nome, contato, data, horario, observacao}'],
    codigo: `    if (url.pathname === '/api/horarios' && request.method === 'GET') {
      const data = texto(url.searchParams.get('data'), 10);
      const { results } = await env.DB.prepare("SELECT horario FROM agendamentos WHERE data = ? AND status != 'cancelado'").bind(data).all();
      return json({ data, ocupados: results.map((r) => r.horario) });
    }
    if (url.pathname === '/api/agendamentos' && request.method === 'POST') {
      const d = await corpo(request);
      const nome = texto(d.nome, 120), contato = texto(d.contato, 160), data = texto(d.data, 10), horario = texto(d.horario, 5);
      if (!nome || !contato || !/^\\d{4}-\\d{2}-\\d{2}$/.test(data) || !/^\\d{2}:\\d{2}$/.test(horario)) return json({ erro: 'Preencha nome, contato, data e horário.' }, 400);
      const ocupado = await env.DB.prepare("SELECT 1 FROM agendamentos WHERE data = ? AND horario = ? AND status != 'cancelado'").bind(data, horario).first();
      if (ocupado) return json({ erro: 'Esse horário acabou de ser ocupado.' }, 409);
      await env.DB.prepare('INSERT INTO agendamentos (nome, contato, data, horario, observacao) VALUES (?, ?, ?, ?, ?)').bind(nome, contato, data, horario, texto(d.observacao, 1000)).run();
      return json({ ok: true });
    }`,
    sql: `CREATE TABLE IF NOT EXISTS agendamentos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  contato TEXT NOT NULL,
  data TEXT NOT NULL,
  horario TEXT NOT NULL,
  observacao TEXT,
  status TEXT NOT NULL DEFAULT 'pendente',
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS agendamentos_dia ON agendamentos (data, horario);`,
  },
  novidades: {
    nome: 'Lista de novidades',
    rotas: ['POST /api/novidades {email}'],
    codigo: `    if (url.pathname === '/api/novidades' && request.method === 'POST') {
      const email = texto((await corpo(request)).email, 200).toLowerCase();
      if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email)) return json({ erro: 'E-mail inválido.' }, 400);
      await env.DB.prepare('INSERT OR IGNORE INTO novidades (email) VALUES (?)').bind(email).run();
      return json({ ok: true });
    }`,
    sql: `CREATE TABLE IF NOT EXISTS novidades (
  email TEXT PRIMARY KEY,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);`,
  },
  catalogo: {
    nome: 'Catálogo',
    rotas: ['GET /api/itens (itens ativos)'],
    codigo: `    if (url.pathname === '/api/itens' && request.method === 'GET') {
      const { results } = await env.DB.prepare('SELECT id, nome, descricao, preco, imagem FROM itens WHERE ativo = 1 ORDER BY ordem, id').all();
      return json({ itens: results });
    }`,
    sql: `CREATE TABLE IF NOT EXISTS itens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  descricao TEXT,
  preco_centavos INTEGER,
  preco TEXT,
  imagem TEXT,
  ordem INTEGER NOT NULL DEFAULT 0,
  ativo INTEGER NOT NULL DEFAULT 1
);`,
  },
};
export const recursosValidos = (lista) => {
  const r = (Array.isArray(lista) ? lista : []).filter((x) => RECURSOS_BACK[x]);
  return r.length ? [...new Set(r)] : ['contato'];
};

const apiDe = (recursos) => `// Back-end do workspace: Cloudflare Worker com banco D1 próprio.
// Recursos: ${recursos.map((r) => RECURSOS_BACK[r].nome).join(', ')}.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/saude') return json({ ok: true });

${recursos.map((r) => RECURSOS_BACK[r].codigo).join('\n\n')}

    return json({ erro: 'Rota não encontrada.' }, 404);
  },
};

const corpo = (request) => request.json().catch(() => ({}));
const texto = (v, max) => String(v ?? '').trim().slice(0, max);
function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });
}
`;

const schemaDe = (recursos) => `-- Banco do workspace (D1 / SQLite). Rode com: wrangler d1 execute <banco> --file db/schema.sql
${recursos.map((r) => `\n-- ${RECURSOS_BACK[r].nome}\n${RECURSOS_BACK[r].sql}`).join('\n')}
`;

const WRANGLER_TEMPLATE = (id) => `# Configuração do Worker deste workspace.
name = "site-${id}"
main = "api/index.js"
compatibility_date = "2026-11-01"

[assets]
directory = "."

[[d1_databases]]
binding = "DB"
database_name = "site-${id}"
database_id = "preencher-ao-provisionar"
`;

const backReadme = (recursos) => `# Back-end

- \`api/index.js\`: rotas da API (Cloudflare Worker).
- \`db/schema.sql\`: tabelas do banco D1 deste workspace.
- \`wrangler.toml\`: nome do Worker e ligação com o banco.

Cada workspace tem o próprio Worker e o próprio banco. Nada aqui é compartilhado com outro cliente.

## Rotas

${recursos.flatMap((r) => RECURSOS_BACK[r].rotas.map((x) => `- ${x}`)).join('\n')}
`;

function escreverBackend(dir, recursos) {
  fs.mkdirSync(path.join(dir, 'api'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'db'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'api', 'index.js'), apiDe(recursos), 'utf8');
  fs.writeFileSync(path.join(dir, 'db', 'schema.sql'), schemaDe(recursos), 'utf8');
  fs.writeFileSync(path.join(dir, 'BACKEND.md'), backReadme(recursos), 'utf8');
}

export function createWorkspaces(rootDir) {
  fs.mkdirSync(rootDir, { recursive: true });
  const dirOf = (id) => {
    const clean = slug(id);
    if (clean !== id) throw new Error('Workspace inválido.');
    return path.join(rootDir, id);
  };
  const metaPath = (id) => path.join(dirOf(id), 'workspace.json');

  function read(id) {
    try {
      return JSON.parse(fs.readFileSync(metaPath(id), 'utf8'));
    } catch {
      return null;
    }
  }
  function write(ws) {
    ws.atualizadoEm = new Date().toISOString();
    fs.writeFileSync(metaPath(ws.id), JSON.stringify(ws, null, 2), 'utf8');
    return ws;
  }

  return {
    rootDir,
    dirOf,
    list() {
      if (!fs.existsSync(rootDir)) return [];
      return fs
        .readdirSync(rootDir, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => read(e.name))
        .filter(Boolean)
        .sort((a, b) => String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));
    },
    get: read,
    create({ nome, tipo, cliente }) {
      const n = String(nome || '').trim().slice(0, 80);
      if (!n) throw new Error('Dê um nome ao workspace.');
      if (!TIPOS[tipo]) throw new Error('Escolha site ou plataforma.');
      const id = `${slug(n)}-${crypto.randomBytes(2).toString('hex')}`;
      const dir = path.join(rootDir, id);
      fs.mkdirSync(path.join(dir, 'referencias'), { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), PLACEHOLDER(n), 'utf8');
      if (tipo === 'plataforma') {
        fs.mkdirSync(path.join(dir, 'api'), { recursive: true });
        fs.mkdirSync(path.join(dir, 'db'), { recursive: true });
        fs.writeFileSync(path.join(dir, 'wrangler.toml'), WRANGLER_TEMPLATE(id), 'utf8');
        escreverBackend(dir, ['contato']);
      }
      const now = new Date().toISOString();
      return write({
        id,
        nome: n,
        tipo,
        cliente: String(cliente || '').trim().slice(0, 80),
        status: 'onboarding',
        criadoEm: now,
        onboarding: { etapa: 'conversa', briefing: {}, orientacao: {}, referencias: [], recursos: tipo === 'plataforma' ? ['contato'] : [], direcao: null, aprovadoEm: null },
        config: { dominio: '' },
        uso: [],
      });
    },
    update(id, patch) {
      const ws = read(id);
      if (!ws) throw new Error('Workspace não encontrado.');
      for (const k of ['nome', 'cliente', 'status']) if (patch[k] !== undefined) ws[k] = String(patch[k]).slice(0, 80);
      if (patch.onboarding) {
        ws.onboarding = { ...ws.onboarding, ...patch.onboarding };
        // enquanto o onboarding não terminou, o back-end acompanha os recursos escolhidos
        if (patch.onboarding.recursos && ws.tipo === 'plataforma' && ws.status === 'onboarding') {
          ws.onboarding.recursos = recursosValidos(patch.onboarding.recursos);
          escreverBackend(dirOf(id), ws.onboarding.recursos);
        }
      }
      if (patch.config) ws.config = { ...ws.config, ...patch.config };
      return write(ws);
    },
    /** Registra o gasto de uma chamada de IA (mantém as últimas 500). */
    logUso(id, entry) {
      const ws = read(id);
      if (!ws) return;
      ws.uso = [...(ws.uso || []), { em: new Date().toISOString(), ...entry }].slice(-500);
      write(ws);
    },
    saveReference(id, dataUrl, nota) {
      const m = /^data:image\/(png|jpe?g|webp);base64,(.+)$/.exec(String(dataUrl || ''));
      if (!m) throw new Error('Envie uma imagem PNG, JPG ou WebP.');
      const buf = Buffer.from(m[2], 'base64');
      if (buf.length > 4 * 1024 * 1024) throw new Error('Imagem grande demais (máx. 4 MB).');
      const ws = read(id);
      if (!ws) throw new Error('Workspace não encontrado.');
      const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
      const file = `ref-${Date.now().toString(36)}.${ext}`;
      fs.writeFileSync(path.join(dirOf(id), 'referencias', file), buf);
      const refs = [...(ws.onboarding.referencias || []), { file, nota: String(nota || '').slice(0, 200) }].slice(-6);
      ws.onboarding.referencias = refs;
      write(ws);
      return refs;
    },
    removeReference(id, file) {
      const ws = read(id);
      if (!ws) throw new Error('Workspace não encontrado.');
      const name = path.basename(String(file));
      fs.rmSync(path.join(dirOf(id), 'referencias', name), { force: true });
      ws.onboarding.referencias = (ws.onboarding.referencias || []).filter((r) => r.file !== name);
      write(ws);
      return ws.onboarding.referencias;
    },
    /** Arquivos do back-end para a aba Back-end (só leitura por enquanto). */
    backendFiles(id) {
      const dir = dirOf(id);
      const rels = ['api/index.js', 'db/schema.sql', 'wrangler.toml', 'BACKEND.md'];
      return rels
        .filter((r) => fs.existsSync(path.join(dir, r)))
        .map((r) => ({ path: r, content: fs.readFileSync(path.join(dir, r), 'utf8').slice(0, 20000) }));
    },
  };
}
