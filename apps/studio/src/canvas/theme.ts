// Apply a ready-made palette or font pair to the whole page, in one undo step. Works on any page:
//
// Colours: we read the page's own roles from what is rendered (background, text, main button, card)
// and then rewrite every colour the page declares (its <style> sheets, :root variables and inline
// style attributes). Each colour follows the nearest role, keeping its offset in lightness, saturation
// and hue, and its alpha, so families (dark accent, light accent, muted text, hairlines…) stay
// coherent. Colours whose hue is far from every coloured role (status green/red, a brand second colour)
// are left alone.
//
// Fonts: the page's body / heading font variables when it has them; otherwise a small rule driven by
// two variables, so undo can clear it.
import type { ThemeApply } from '../shared/protocol';
import { INTERNAL_ATTR } from './dom';
import { themeCommit, tokenCancel, tokenPreview, type TextItem } from './history';
import { pageBlockLook } from './ops';

type HSLA = { h: number; s: number; l: number; a: number };

const probe = () => {
  let el = document.getElementById('es-color-probe');
  if (!el) {
    el = document.createElement('span');
    el.id = 'es-color-probe';
    el.setAttribute(INTERNAL_ATTR, 'true');
    el.style.display = 'none';
    document.body.appendChild(el);
  }
  return el;
};

function parse(c: string): HSLA | null {
  const p = probe();
  p.style.color = '';
  p.style.color = c;
  if (!p.style.color) return null;
  const m = getComputedStyle(p).color.match(/[\d.]+/g);
  if (!m || m.length < 3) return null;
  const [r, g, b] = m.slice(0, 3).map((n) => +n / 255);
  const a = m.length >= 4 ? +m[3] : 1;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = (max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  }
  return { h, s, l, a };
}

function hex(h: number, s: number, l: number) {
  const k = (n: number) => (n + h / 30) % 12;
  const f = (n: number) => l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)].map((x) => Math.round(Math.max(0, Math.min(1, x)) * 255));
}
const fmt = ({ h, s, l, a }: HSLA) => {
  const [r, g, b] = hex(h, s, l);
  return a < 1 ? `rgba(${r},${g},${b},${+a.toFixed(3)})` : '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('');
};

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const chromaOf = (c: HSLA) => c.s * (1 - Math.abs(2 * c.l - 1));
const hueDist = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
function dist(a: HSLA, b: HSLA) {
  const chroma = Math.min(chromaOf(a), chromaOf(b));
  return Math.abs(a.l - b.l) * 2 + Math.abs(chromaOf(a) - chromaOf(b)) * 1.2 + (hueDist(a.h, b.h) / 180) * chroma * 3;
}

type Palette = NonNullable<ThemeApply['palette']>;

/** colour literal → new colour literal, or null to leave it alone */
function makeMapper(p: Palette) {
  const look = pageBlockLook().resolved;
  const card = document.querySelector<HTMLElement>('[class*="card"], article');
  const anchorsOld: [HSLA | null, HSLA | null][] = [
    [parse(look.bg), parse(p.bg)],
    [parse(look.ink), parse(p.ink)],
    [parse(look.accent), parse(p.accent)],
  ];
  const cardBg = card ? getComputedStyle(card).backgroundColor : '';
  const cardOld = cardBg ? parse(cardBg) : null;
  if (cardOld && cardOld.a > 0.5 && dist(cardOld, anchorsOld[0][0]!) > 0.02) anchorsOld.push([cardOld, parse(p.card)]);
  const anchors = anchorsOld.filter((x): x is [HSLA, HSLA] => !!x[0] && !!x[1]);
  const memo = new Map<string, string | null>();
  return (lit: string): string | null => {
    if (memo.has(lit)) return memo.get(lit)!;
    const c = parse(lit);
    let res: string | null = null;
    if (c) {
      let best: [HSLA, HSLA] | null = null;
      let d = Infinity;
      for (const a of anchors) {
        const dd = dist({ ...c, a: 1 }, a[0]);
        if (dd < d) {
          d = dd;
          best = a;
        }
      }
      // far from every role and clearly coloured: a status or brand colour of its own; keep it
      const keep = chromaOf(c) > 0.12 && anchors.every(([a]) => chromaOf(a) < 0.05 || hueDist(c.h, a.h) > 45);
      if (best && !keep) {
        const [from, to] = best;
        const grey = chromaOf(from) < 0.03;
        res = fmt({
          h: grey ? to.h : (to.h + (c.h - from.h) + 360) % 360,
          s: grey ? clamp(to.s + c.s * 0.5) : clamp(from.s > 0.02 ? to.s * (c.s / from.s) : to.s),
          l: clamp(to.l + (c.l - from.l)),
          a: c.a,
        });
      }
    }
    memo.set(lit, res);
    return res;
  };
}

const LIT = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g;
const rewrite = (text: string, map: (l: string) => string | null) => text.replace(LIT, (lit) => map(lit) ?? lit);

/** Every place the page declares colours, with its current text. */
function colourSources(): { node: Element; kind: 'css' | 'style'; text: string }[] {
  const out: { node: Element; kind: 'css' | 'style'; text: string }[] = [];
  const internal = (el: Element) => !!el.closest(`[${INTERNAL_ATTR}]`);
  for (const st of Array.from(document.querySelectorAll('style'))) {
    if (internal(st) || st.closest('.esb')) continue; // library blocks follow the page through variables
    out.push({ node: st, kind: 'css', text: st.textContent || '' });
  }
  for (const el of Array.from(document.querySelectorAll('[style]'))) {
    if (internal(el)) continue;
    out.push({ node: el, kind: 'style', text: el.getAttribute('style') || '' });
  }
  return out;
}

const THEME_STYLE = 'data-esfx-theme';
const serif = /serif|garamond|bodoni|playfair|lora|cormorant|crimson|merriweather|newsreader|baskerville|fraunces|cinzel|abril|caslon/i;
const stack = (n: string) => `"${n}", ${serif.test(n) && !/sans/i.test(n) ? 'Georgia, serif' : 'system-ui, sans-serif'}`;

function fontVars(f: NonNullable<ThemeApply['fonts']>): Record<string, string> {
  const { look } = pageBlockLook();
  const tok = (v: string) => (v.startsWith('var(') ? v.slice(4, -1) : '');
  const bodyTok = tok(look.body);
  const dispTok = tok(look.display);
  const out: Record<string, string> = {};
  const rules: string[] = [];
  if (bodyTok) out[bodyTok] = stack(f.body);
  else {
    out['--esft-body'] = stack(f.body);
    rules.push('body{font-family:var(--esft-body)}');
  }
  if (dispTok && dispTok !== bodyTok) out[dispTok] = stack(f.display);
  else {
    out['--esft-display'] = stack(f.display);
    rules.push('h1,h2,h3{font-family:var(--esft-display)}');
  }
  let st = document.querySelector<HTMLStyleElement>(`style[${THEME_STYLE}]`);
  if (rules.length && !st) {
    st = document.createElement('style');
    st.setAttribute(THEME_STYLE, '');
    document.head.appendChild(st);
  }
  if (st) for (const r of rules) if (!(st.textContent || '').includes(r)) st.textContent += r;
  return out;
}

function ensureFonts(names: string[]) {
  for (const fam of names) {
    const href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fam).replace(/%20/g, '+')}:wght@300;400;500;600;700;800&display=swap`;
    if (document.querySelector(`link[href="${href}"]`)) continue;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }
}

// a preview changes the page; keep what it replaced so it can be undone or turned into one commit
let shown: { key: string; vars: Record<string, string>; items: TextItem[] } | null = null;

function revert() {
  if (!shown) return;
  for (const it of shown.items) {
    if (it.kind === 'css') it.node.textContent = it.before;
    else if (it.before) it.node.setAttribute('style', it.before);
    else it.node.removeAttribute('style');
  }
  tokenCancel(Object.keys(shown.vars));
  shown = null;
}

function show(m: ThemeApply, key: string) {
  const vars = m.fonts ? (ensureFonts([m.fonts.display, m.fonts.body]), fontVars(m.fonts)) : {};
  const items: TextItem[] = [];
  if (m.palette) {
    const map = makeMapper(m.palette);
    for (const src of colourSources()) {
      const after = rewrite(src.text, map);
      if (after === src.text) continue;
      items.push({ node: src.node, kind: src.kind, before: src.text, after });
      if (src.kind === 'css') src.node.textContent = after;
      else src.node.setAttribute('style', after);
    }
  }
  for (const [k, v] of Object.entries(vars)) tokenPreview(k, v);
  shown = { key, vars, items };
}

/** Returns how many places changed (0 means the page had nothing we could recolour). */
export function applyTheme(m: ThemeApply): number {
  const key = JSON.stringify([m.palette, m.fonts]);
  if (m.phase === 'cancel') {
    revert();
    return 0;
  }
  if (!shown || shown.key !== key) {
    revert();
    show(m, key);
  }
  const n = shown!.items.length + Object.keys(shown!.vars).length;
  if (m.phase === 'commit') {
    const { vars, items } = shown!;
    // the page already shows the result; tokenCancel + themeCommit re-applies vars as one entry
    tokenCancel(Object.keys(vars));
    themeCommit(vars, items);
    shown = null;
  }
  return n;
}
