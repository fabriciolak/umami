// Section library: shared types, base CSS and the template filler.
// Blocks are adapted from the MIT-licensed taste-skill section blueprints
// (github.com/Leonxlnx/taste-skill, library/heroes.json + sections.json).
//
// A block is plain HTML + CSS scoped under `.esb-<id>`. Colours, fonts and radii come from
// CSS variables that the canvas fills from the page it is inserted into, so the block
// takes the page's look instead of bringing its own.

export type BlockCat =
  | 'header' | 'hero' | 'intro' | 'about' | 'features' | 'showcase' | 'how' | 'stats' | 'work' | 'gallery' | 'list'
  | 'testimonial' | 'proof' | 'pricing' | 'faq' | 'contact' | 'cta' | 'footer';

export interface BlockDef {
  id: string;
  cat: BlockCat;
  name: string;
  /** taste-skill blueprint it was built from */
  from: string;
  html: string;
  css: string;
}

export const BLOCK_CATS: { id: BlockCat; label: string }[] = [
  { id: 'header', label: 'Cabeçalho' },
  { id: 'hero', label: 'Hero (topo)' },
  { id: 'intro', label: 'Apresentação' },
  { id: 'about', label: 'Sobre' },
  { id: 'features', label: 'Recursos' },
  { id: 'showcase', label: 'Vitrine' },
  { id: 'how', label: 'Como funciona' },
  { id: 'stats', label: 'Números' },
  { id: 'work', label: 'Trabalhos' },
  { id: 'gallery', label: 'Galeria' },
  { id: 'list', label: 'Listas e agenda' },
  { id: 'testimonial', label: 'Depoimentos' },
  { id: 'proof', label: 'Logos / prova' },
  { id: 'pricing', label: 'Preços' },
  { id: 'faq', label: 'Perguntas' },
  { id: 'contact', label: 'Contato' },
  { id: 'cta', label: 'Chamada final' },
  { id: 'footer', label: 'Rodapé' },
];

/** Variables every block reads. The canvas sets them on the inserted <section>. */
export interface BlockLook {
  bg: string;
  ink: string;
  accent: string;
  accentInk: string;
  display: string;
  body: string;
  radius: string; // cards / tiles
  btnRadius: string;
}

export interface BlockFill {
  brand: string;
  cta: string;
  year: string;
  hasNav: boolean;
}

// font names come with double quotes ("Plus Jakarta Sans"), which would end the style="" attribute
const q = (v: string) => v.replace(/"/g, "'");
export const lookVars = (l0: BlockLook) => {
  const l = Object.fromEntries(Object.entries(l0).map(([k, v]) => [k, q(String(v))])) as unknown as BlockLook;
  return `--esb-bg:${l.bg};--esb-ink:${l.ink};--esb-accent:${l.accent};--esb-accent-ink:${l.accentInk};--esb-display:${l.display};--esb-body:${l.body};--esb-radius:${l.radius};--esb-btn-radius:${l.btnRadius}`;
};

/** Base styles shared by every block (included in each inserted section, so it is self-contained). */
export const BASE_CSS = `
.esb{--esb-soft:color-mix(in srgb,var(--esb-ink) 58%,var(--esb-bg));--esb-tone:color-mix(in srgb,var(--esb-ink) 6%,var(--esb-bg));--esb-tone2:color-mix(in srgb,var(--esb-ink) 12%,var(--esb-bg));--esb-deep:color-mix(in srgb,var(--esb-accent) 55%,#000);--esb-accent-soft:color-mix(in srgb,var(--esb-accent) 18%,var(--esb-bg));
  position:relative;box-sizing:border-box;background:var(--esb-bg);color:var(--esb-ink);font-family:var(--esb-body);font-size:17px;line-height:1.5;overflow:hidden;padding:0 clamp(20px,4vw,48px)}
.esb *,.esb *::before,.esb *::after{box-sizing:border-box}
.esb h1,.esb h2,.esb h3,.esb p,.esb ul,.esb ol,.esb dl,.esb dd,.esb blockquote,.esb figure{margin:0}
.esb ul,.esb ol{padding:0;list-style:none}
.esb a{color:inherit}
.esb .esb-d{font-family:var(--esb-display)}
.esb .esb-soft{color:var(--esb-soft)}
.esb .esb-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 24px;border-radius:var(--esb-btn-radius);background:var(--esb-accent);color:var(--esb-accent-ink);font-weight:600;font-size:16px;text-decoration:none;white-space:nowrap;transition:transform .2s cubic-bezier(.22,1,.36,1),filter .2s}
.esb .esb-btn:hover{filter:brightness(1.06);transform:translateY(-1px)}
.esb .esb-btn:focus-visible,.esb a:focus-visible,.esb summary:focus-visible{outline:2px solid var(--esb-accent);outline-offset:3px}
.esb .esb-link{text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px}
.esb .esb-top{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:24px 0;font-size:15px}
.esb.esb-nonav .esb-top{display:none}
.esb .esb-top nav{display:flex;gap:24px;align-items:center}
:where(.esb) img.esb-ph{display:block;width:100%;height:100%;object-fit:cover;background:var(--esb-tone2)}
@media (prefers-reduced-motion:reduce){.esb *{transition:none!important;animation:none!important}}
`;

const PH_SVG = (label: string) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9d6d0"/><stop offset="1" stop-color="#b9b4ac"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><g fill="none" stroke="#8f8a82" stroke-width="6" stroke-linejoin="round" opacity=".7"><rect x="520" y="330" width="160" height="128" rx="14"/><path d="m520 430 44-44 36 36 24-24 56 56"/></g><text x="600" y="510" text-anchor="middle" font-family="system-ui,sans-serif" font-size="26" fill="#6f6a63">${label}</text></svg>`
  );

/** Fill {{brand}}, {{cta}}, {{year}} and {{img:Rótulo}} placeholders. */
export function fillBlock(html: string, f: BlockFill): string {
  const [b1, b2] = splitBrand(f.brand);
  return html
    .replace(/\{\{brand1\}\}/g, escapeHtml(b1))
    .replace(/\{\{brand2\}\}/g, escapeHtml(b2))
    .replace(/\{\{brandLen\}\}/g, String(Math.max(4, f.brand.length)))
    .replace(/\{\{brandChars\}\}/g, () => Array.from(f.brand.trim() || 'Marca').map((c) => (c === ' ' ? '<i></i>' : `<span>${escapeHtml(c)}</span>`)).join(''))
    .replace(/\{\{brand\}\}/g, escapeHtml(f.brand))
    .replace(/\{\{cta\}\}/g, escapeHtml(f.cta))
    .replace(/\{\{year\}\}/g, f.year)
    .replace(/\{\{uid\}\}/g, Math.random().toString(36).slice(2, 8))
    .replace(/\{\{img:([^}]+)\}\}/g, (_, label) => PH_SVG(`Troque esta foto · ${label}`));
}

/** "Casa Norte" → ["Casa", "Norte"]; "Planejamento" → ["Planeja-", "mento"] */
function splitBrand(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  if (words.length > 1) {
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  }
  const w = words[0] || 'Sua marca';
  if (w.length < 6) return [w, ''];
  // cut near the middle, after a vowel and before a consonant (a syllable edge in Portuguese)
  const mid = Math.ceil(w.length / 2);
  const vowel = (c: string) => /[aeiouáéíóúâêôãõà]/i.test(c);
  let cut = mid;
  for (const d of [0, -1, 1, -2, 2, -3, 3]) {
    const i = mid + d;
    if (i > 1 && i < w.length - 1 && vowel(w[i - 1]) && !vowel(w[i])) {
      cut = i;
      break;
    }
  }
  return [w.slice(0, cut) + '-', w.slice(cut)];
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
}

export const b = (id: string, cat: BlockCat, name: string, from: string, html: string, css: string): BlockDef => ({
  id,
  cat,
  name,
  from,
  html: html.trim(),
  css: css.trim(),
});
