// Formas prontas para a IA: acha nos 9 mil ícones (Lucide ISC, Tabler MIT, Phosphor MIT) os desenhos que
// combinam com o pedido ("vaca" → cow) e manda o SVG no brief. A IA aplica material/relevo em cima de um
// desenho feito por designer em vez de inventar a forma do zero (é onde ela mais erra).
import fs from 'node:fs';
import path from 'node:path';

let sets = null;
function load(root) {
  if (sets) return sets;
  sets = [];
  for (const name of ['phosphor', 'tabler', 'lucide']) {
    try {
      const d = JSON.parse(fs.readFileSync(path.join(root, 'public', 'icons', `${name}.json`), 'utf8'));
      sets.push({ name, viewBox: d.viewBox, mode: d.mode, icons: d.icons });
    } catch {}
  }
  return sets;
}

let PT = null;
function dict(root) {
  if (PT) return PT;
  PT = {};
  try {
    const src = fs.readFileSync(path.join(root, 'src', 'editor', 'iconsPt.ts'), 'utf8');
    for (const m of src.matchAll(/(\w+):\s*'([^']+)'/g)) PT[strip(m[1].replace(/_/g, ' '))] = m[2].split(/\s+/);
  } catch {}
  return PT;
}
const strip = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const STOP = new Set('troca trocar troque substitui substituir muda mudar faz fazer coloca colocar poe esse essa este esta isso aqui por pra para com sem uma um uns umas de da do das dos na no nas nos numa num em e ou o a os as que cores cor pagina site card cartao bloco secao elemento estilo 3d versao bonito bonita moderno moderna grande pequeno'.split(' '));

/** Até `max` formas que combinam com o pedido. Só olha o que vem depois de "por"/"em" ("troca X por Y"). */
export function findShapes(root, instruction, max = 3) {
  let text = strip(instruction || '');
  const m = text.match(/\b(?:por|pelo|pela|em)\b\s+(.*)$/);
  if (m && /\b(troc|substitu|transform|vir)/.test(text)) text = m[1];
  const words = text.split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w));
  if (!words.length) return [];
  const pt = dict(root);
  const terms = new Map(); // termo → peso (palavra pedida pesa mais que sinônimo)
  words.forEach((w, i) => {
    const wt = 1 / (1 + i * 0.15);
    for (const t of pt[w] || []) terms.set(t, Math.max(terms.get(t) || 0, wt));
    if (!pt[w]) terms.set(w, Math.max(terms.get(w) || 0, wt * 0.6));
  });
  const hits = [];
  for (const set of load(root)) {
    for (const [name, tags, body] of set.icons) {
      let score = 0;
      const parts = name.split('-');
      for (const [t, wt] of terms) {
        if (name === t) score += 10 * wt;
        else if (parts.includes(t)) score += 4 * wt;
        else if (` ${tags} `.includes(` ${t} `)) score += 1 * wt;
      }
      if (score >= 4) hits.push({ set: set.name, name, viewBox: set.viewBox, mode: set.mode, body, score: score + (set.name === 'phosphor' ? 0.5 : 0) });
    }
  }
  hits.sort((a, b) => b.score - a.score);
  const out = [], seen = new Set();
  for (const h of hits) {
    if (out.length >= max) break;
    const k = h.set + h.name;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(h);
  }
  return out;
}
