// Generates public/icons/{lucide,tabler,phosphor}.json for the icon gallery (loaded only when opened).
// The icon packages are NOT project dependencies: install them anywhere and pass that node_modules:
//   npm i --prefix /tmp/icons lucide-static @tabler/icons @phosphor-icons/core
//   node scripts/build-icons.mjs /tmp/icons/node_modules
// Licenses: Lucide ISC, Tabler MIT, Phosphor MIT (notices kept in each JSON).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const NM = process.argv[2];
if (!NM) {
  console.error('uso: node scripts/build-icons.mjs <pasta node_modules com os pacotes de ícones>');
  process.exit(1);
}
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'public', 'icons');
fs.mkdirSync(OUT, { recursive: true });
const read = (p) => JSON.parse(fs.readFileSync(path.join(NM, p), 'utf8'));
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const nodesToSvg = (nodes) =>
  nodes.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${esc(v)}"`).join(' ')}/>`).join('');
const words = (...xs) => [...new Set(xs.flat().filter(Boolean).join(' ').toLowerCase().replace(/[-_]/g, ' ').split(/\s+/))].join(' ');
const license = (pkg) => fs.readFileSync(path.join(NM, pkg, 'LICENSE'), 'utf8').trim();
const write = (name, data) => {
  const file = path.join(OUT, `${name}.json`);
  fs.writeFileSync(file, JSON.stringify(data));
  console.log(`${name}: ${data.icons.length} ícones, ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
};

// Lucide: stroke, 24×24
{
  const nodes = read('lucide-static/icon-nodes.json');
  const tags = read('lucide-static/tags.json');
  write('lucide', {
    set: 'lucide', label: 'Lucide', viewBox: '0 0 24 24', mode: 'stroke', license: license('lucide-static'),
    icons: Object.keys(nodes).sort().map((n) => [n, words(n, tags[n] || []), nodesToSvg(nodes[n])]),
  });
}
// Tabler: stroke (outline), 24×24
{
  const nodes = read('@tabler/icons/tabler-nodes-outline.json');
  const meta = read('@tabler/icons/icons.json');
  write('tabler', {
    set: 'tabler', label: 'Tabler', viewBox: '0 0 24 24', mode: 'stroke', license: license('@tabler/icons'),
    icons: Object.keys(nodes).sort().map((n) => [n, words(n, meta[n]?.tags || [], meta[n]?.category || ''), nodesToSvg(nodes[n])]),
  });
}
// Phosphor: fill (regular weight), 256×256
{
  const { icons } = await import(pathToFileURL(path.join(NM, '@phosphor-icons/core/dist/index.mjs')).href);
  const dir = path.join(NM, '@phosphor-icons/core/assets/regular');
  const out = [];
  for (const ic of icons) {
    const f = path.join(dir, `${ic.name}.svg`);
    if (!fs.existsSync(f)) continue;
    const body = fs.readFileSync(f, 'utf8').replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
    out.push([ic.name, words(ic.name, ic.tags || [], ic.categories || []), body]);
  }
  write('phosphor', { set: 'phosphor', label: 'Phosphor', viewBox: '0 0 256 256', mode: 'fill', license: license('@phosphor-icons/core'), icons: out });
}
