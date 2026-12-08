// Skills: arquivos .md com cabeçalho (nome, escopo, etapas, ordem) que entram no prompt de cada etapa.
// Lidos a cada pedido para que editar uma skill valha na hora, sem reiniciar o servidor.
import fs from 'node:fs';
import path from 'node:path';

/** Lê o cabeçalho simples entre linhas `---`. Aceita `chave: valor` e listas `[a, b]`. */
export function parseSkill(raw, file = '') {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  const meta = {};
  const body = (m ? m[2] : raw).trim();
  if (m) {
    for (const line of m[1].split(/\r?\n/)) {
      const kv = /^([\w-]+)\s*:\s*(.*?)\s*(#.*)?$/.exec(line);
      if (!kv) continue;
      let v = kv[2];
      if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean);
      meta[kv[1]] = v;
    }
  }
  const etapas = Array.isArray(meta.etapas) ? meta.etapas : meta.etapas ? [meta.etapas] : [];
  return {
    file,
    nome: String(meta.nome || path.basename(file, '.md')),
    escopo: ['front', 'back', 'ambos'].includes(meta.escopo) ? meta.escopo : 'front',
    etapas,
    ordem: Number(meta.ordem) || 100,
    body,
    tokens: Math.ceil(body.length / 3.6), // estimativa grosseira, só para mostrar na tela
  };
}

export function loadSkills(dir) {
  if (!dir || !fs.existsSync(dir)) return [];
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith('.md') && e.name.toLowerCase() !== 'readme.md') {
        out.push(parseSkill(fs.readFileSync(full, 'utf8'), path.relative(dir, full).replace(/\\/g, '/')));
      }
    }
  };
  walk(dir);
  return out.sort((a, b) => a.ordem - b.ordem || a.file.localeCompare(b.file));
}

/** Skills de uma etapa para um tipo de workspace. Site só leva front; plataforma leva front e back. */
export function skillsFor(all, { etapa, tipo }) {
  return all.filter((s) => {
    if (!s.etapas.includes(etapa)) return false;
    if (s.escopo === 'back') return tipo === 'plataforma';
    return true;
  });
}

/** Texto único e estável (mesma ordem sempre) para ir num bloco de prompt em cache. */
export function skillsText(list) {
  return list.map((s) => `## ${s.nome}\n${s.body}`).join('\n\n');
}
