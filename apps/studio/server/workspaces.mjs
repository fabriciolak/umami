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

const API_TEMPLATE = `// Back-end do workspace: Cloudflare Worker com banco D1 próprio.
// Rotas começam em /api. O front chama fetch('/api/contato', { method: 'POST', body }).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/saude') return json({ ok: true });

    if (url.pathname === '/api/contato' && request.method === 'POST') {
      const data = await request.json().catch(() => null);
      const nome = String(data?.nome || '').trim().slice(0, 120);
      const contato = String(data?.contato || '').trim().slice(0, 160);
      const mensagem = String(data?.mensagem || '').trim().slice(0, 4000);
      if (!nome || !contato) return json({ erro: 'Preencha nome e contato.' }, 400);
      await env.DB.prepare('INSERT INTO contatos (nome, contato, mensagem) VALUES (?, ?, ?)').bind(nome, contato, mensagem).run();
      return json({ ok: true });
    }

    return json({ erro: 'Rota não encontrada.' }, 404);
  },
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });
}
`;

const SCHEMA_TEMPLATE = `-- Banco do workspace (D1 / SQLite). Rode com: wrangler d1 execute <banco> --file db/schema.sql
CREATE TABLE IF NOT EXISTS contatos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  contato TEXT NOT NULL,
  mensagem TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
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

const BACK_README = `# Back-end

- \`api/index.js\`: rotas da API (Cloudflare Worker).
- \`db/schema.sql\`: tabelas do banco D1 deste workspace.
- \`wrangler.toml\`: nome do Worker e ligação com o banco.

Cada workspace tem o próprio Worker e o próprio banco. Nada aqui é compartilhado com outro cliente.
`;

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
        fs.writeFileSync(path.join(dir, 'api', 'index.js'), API_TEMPLATE, 'utf8');
        fs.writeFileSync(path.join(dir, 'db', 'schema.sql'), SCHEMA_TEMPLATE, 'utf8');
        fs.writeFileSync(path.join(dir, 'wrangler.toml'), WRANGLER_TEMPLATE(id), 'utf8');
        fs.writeFileSync(path.join(dir, 'BACKEND.md'), BACK_README, 'utf8');
      }
      const now = new Date().toISOString();
      return write({
        id,
        nome: n,
        tipo,
        cliente: String(cliente || '').trim().slice(0, 80),
        status: 'onboarding',
        criadoEm: now,
        onboarding: { etapa: 'conversa', briefing: {}, orientacao: {}, referencias: [], direcao: null, aprovadoEm: null },
        config: { dominio: '' },
        uso: [],
      });
    },
    update(id, patch) {
      const ws = read(id);
      if (!ws) throw new Error('Workspace não encontrado.');
      for (const k of ['nome', 'cliente', 'status']) if (patch[k] !== undefined) ws[k] = String(patch[k]).slice(0, 80);
      if (patch.onboarding) ws.onboarding = { ...ws.onboarding, ...patch.onboarding };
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
