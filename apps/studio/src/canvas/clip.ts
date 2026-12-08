// Canva-style clipboard and group helpers: copy/cut/paste elements (also between pages),
// copy/paste effects (motion + effects + cut) like Premiere's "paste attributes",
// alignment/distribution of several selected elements, and "what can be grabbed".
import { byId, idOf, INTERNAL_ATTR, isEditable, isLocked, kindOf } from './dom';
import { attrSet, domChange, grouped, styleCommit } from './history';
import { applyClip, readDecor } from './decor';
import { MOTION_ATTR } from '../fx/motion';
import { EFFECT_ATTR } from '../fx/effects';
import type { AlignHow } from '../shared/protocol';
import type { ClipCfg, FadeCfg } from '../shared/shapes';

// ── what a drag-rectangle / ⌘A can grab ──
const transparent = (c: string) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);

/** Something a person sees as one object: text, button, image, icon, card (not an invisible wrapper). */
export function isGrabbable(el: Element): boolean {
  if (!isEditable(el) || el === document.body) return false;
  if (el.closest('[data-es-hidden="true"]')) return false;
  if (el instanceof SVGElement && !(el instanceof SVGSVGElement)) return false;
  const fx = el.getAttribute('data-esfx');
  if (fx === 'bg' || fx === 'edge' || fx === 'blend') return false;
  const k = kindOf(el);
  if (k === 'section') return false;
  if (k === 'text' || k === 'image' || k === 'icon' || k === 'button' || k === 'media' || fx === 'shape') return true;
  const cs = getComputedStyle(el);
  return (
    !transparent(cs.backgroundColor) ||
    cs.backgroundImage !== 'none' ||
    parseFloat(cs.borderTopWidth) > 0 ||
    cs.boxShadow !== 'none'
  );
}

/** Free (unlocked) grabbable elements inside root, outermost only (a card, not its texts). */
export function freeObjects(root: Element = document.body): { el: HTMLElement; r: DOMRect }[] {
  const out: { el: HTMLElement; r: DOMRect }[] = [];
  const walk = (node: Element, depth: number) => {
    for (const c of Array.from(node.children)) {
      if (c.hasAttribute(INTERNAL_ATTR) || c.tagName === 'SCRIPT' || c.tagName === 'STYLE') continue;
      if (isGrabbable(c)) {
        const r = c.getBoundingClientRect();
        if (r.width > 3 && r.height > 3 && !isLocked(c)) {
          out.push({ el: c as HTMLElement, r });
          continue; // outermost only
        }
      }
      if (depth < 30 && !(c instanceof SVGElement)) walk(c, depth + 1);
    }
  };
  walk(root, 0);
  return out;
}

// ── element clipboard (localStorage: same origin for every page the editor opens) ──
const CLIP_KEY = 'estudio-clip';
const FX_KEY = 'estudio-fxclip';
interface ClipItem {
  raw: string; // as it is on this page (classes keep working here)
  baked: string; // with the look written inline, for pasting into another page
  section: boolean;
  srcId: string;
}
interface Clip {
  page: string;
  items: ClipItem[];
}
let memClip: Clip | null = null;
let memFx: FxClip | null = null;
const store = {
  get<T>(k: string): T | null {
    try {
      const v = localStorage.getItem(k);
      return v ? (JSON.parse(v) as T) : null;
    } catch {
      return null;
    }
  },
  set(k: string, v: unknown) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  },
};

/** Look written inline so a copied card keeps its face on a page without its CSS. */
const BAKE = [
  'display', 'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'gap', 'grid-template-columns',
  'position', 'top', 'right', 'bottom', 'left', 'z-index',
  'max-width', 'min-height', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'margin-top', 'margin-bottom',
  'background-color', 'background-image', 'background-size', 'background-position', 'background-repeat',
  'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
  'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius',
  'box-shadow', 'opacity', 'filter', 'backdrop-filter', 'overflow',
  'color', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing',
  'text-align', 'text-transform', 'text-decoration-line', 'object-fit', 'aspect-ratio',
];
const INHERITED = new Set(['color', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-align', 'text-transform']);
const BORING = new Set(['none', 'normal', 'auto', '0px', 'rgba(0, 0, 0, 0)', 'static', 'visible', 'nowrap', 'repeat', '0% 0%', 'solid none', 'start', '1']);
const BORDER_STYLE = /^border-.*-(style|color)$/;

function cleanClone(el: Element): Element {
  const c = el.cloneNode(true) as Element;
  c.querySelectorAll(`[${INTERNAL_ATTR}], [data-esfx-rt]`).forEach((n) => n.remove());
  [c, ...Array.from(c.querySelectorAll('*'))].forEach((n) =>
    Array.from(n.attributes).forEach((a) => {
      if (a.name.startsWith('data-es-') || a.name === 'contenteditable') n.removeAttribute(a.name);
    })
  );
  return c;
}

export function bake(el: Element): string {
  const clone = el.cloneNode(true) as Element;
  const src = [el, ...Array.from(el.querySelectorAll('*'))];
  const dst = [clone, ...Array.from(clone.querySelectorAll('*'))];
  src.forEach((s, i) => {
    const d = dst[i] as HTMLElement;
    if (!(s instanceof HTMLElement || s instanceof SVGSVGElement) || s.closest(`[${INTERNAL_ATTR}]`)) return;
    if (s.parentElement?.closest('svg')) return; // inside an icon: the svg keeps its own attributes
    const cs = getComputedStyle(s);
    const ess = i > 0 && s.parentElement ? getComputedStyle(s.parentElement) : null;
    const noBorder = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderRightWidth) + parseFloat(cs.borderBottomWidth) + parseFloat(cs.borderLeftWidth) === 0;
    for (const p of BAKE) {
      if (d.style.getPropertyValue(p)) continue; // inline already
      let v = cs.getPropertyValue(p);
      if (!v) continue;
      if (INHERITED.has(p)) {
        if (ess && ess.getPropertyValue(p) === v) continue;
      } else if (BORING.has(v)) continue;
      if (p === 'display' && (v === 'block' || v === 'inline')) continue;
      if (p === 'opacity' && v === '1') continue;
      if (noBorder && BORDER_STYLE.test(p)) continue;
      if (['top', 'right', 'bottom', 'left', 'z-index'].includes(p) && cs.position === 'static') continue;
      if (p === 'background-image') v = v.split(location.origin).join('');
      d.style.setProperty(p, v);
    }
    if (s instanceof HTMLImageElement || s instanceof SVGSVGElement || kindOf(s) === 'media') {
      const r = s.getBoundingClientRect();
      if (!d.style.width) d.style.setProperty('width', `${Math.round(r.width)}px`);
      if (!d.style.height && !(s instanceof HTMLImageElement)) d.style.setProperty('height', `${Math.round(r.height)}px`);
    }
  });
  return cleanClone(clone).outerHTML;
}

export function copyElements(els: HTMLElement[]): number {
  const items = els
    .filter((e) => e !== document.body)
    .map((e) => ({ raw: cleanClone(e).outerHTML, baked: bake(e), section: kindOf(e) === 'section', srcId: idOf(e) }));
  if (!items.length) return 0;
  memClip = { page: location.pathname, items };
  store.set(CLIP_KEY, memClip);
  return items.length;
}

export const hasClip = () => !!(store.get<Clip>(CLIP_KEY) || memClip);

const sectionAtCenter = (): HTMLElement | null => {
  const stack = document.elementsFromPoint(window.innerWidth / 2, window.innerHeight / 2);
  return (stack.find((e) => isEditable(e) && kindOf(e) === 'section' && e !== document.body) as HTMLElement) || null;
};
const topSection = (el: Element | null): HTMLElement | null => {
  let top: HTMLElement | null = null;
  for (let c = el; c && c !== document.body; c = c.parentElement) if (kindOf(c) === 'section') top = c as HTMLElement;
  return top;
};
/** The inner wrapper of a section (section > .container > …) where content lives. */
function innerOf(el: HTMLElement): HTMLElement {
  let cur = el;
  for (let i = 0; i < 4; i++) {
    const kids = Array.from(cur.children).filter((c) => isEditable(c) && !c.hasAttribute('data-esfx'));
    if (kids.length === 1 && kindOf(kids[0]) === 'container' && !isGrabbable(kids[0])) cur = kids[0] as HTMLElement;
    else break;
  }
  return cur;
}

/** Paste what was copied: next to the original, inside the selected section, or next to the selection. */
export function pasteElements(selected: HTMLElement | null): HTMLElement[] {
  const clip = store.get<Clip>(CLIP_KEY) || memClip;
  if (!clip?.items.length) return [];
  const samePage = clip.page === location.pathname;
  return placeHtml(
    clip.items.map((it) => (samePage ? it.raw : it.baked)).join(''),
    selected,
    clip.items.every((it) => it.section),
    samePage ? clip.items.map((it) => it.srcId) : []
  );
}

/**
 * Put HTML in the page the way Canva would: sections after the current section; anything else
 * next to the selection (or right after its original, when it is a copy), or inside the section in view.
 */
export function placeHtml(html: string, selected: HTMLElement | null, asSections: boolean, srcIds: string[] = []): HTMLElement[] {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  const nodes = Array.from(tpl.content.children) as HTMLElement[];
  if (!nodes.length) return [];
  for (const n of [...nodes, ...nodes.flatMap((n) => Array.from(n.querySelectorAll<HTMLElement>('[id]')))]) {
    if (n.id && document.getElementById(n.id)) {
      const base = n.id.replace(/-copia(-\d+)?$/, '');
      let k = 1;
      let id = `${base}-copia`;
      while (document.getElementById(id)) id = `${base}-copia-${++k}`;
      n.id = id;
    }
  }
  let parent: HTMLElement;
  let before: Node | null;
  const sel = selected && selected !== document.body && selected.isConnected ? selected : null;
  if (asSections) {
    const anchor = topSection(sel) || sectionAtCenter();
    parent = (anchor?.parentElement as HTMLElement) || document.querySelector('main') || document.body;
    before = anchor ? anchor.nextSibling : null;
  } else if (sel && srcIds.includes(idOf(sel))) {
    const src = srcIds.map((i) => byId(i)).filter(Boolean).pop() || sel;
    parent = src.parentElement || document.body;
    before = src.nextSibling;
  } else if (sel && kindOf(sel) !== 'section' && !isLocked(sel)) {
    parent = sel.parentElement || document.body;
    before = sel.nextSibling;
  } else {
    const host = sel || sectionAtCenter() || document.body;
    parent = host === document.body ? document.body : innerOf(host);
    before = null;
  }
  if (parent === document.body && !before) before = Array.from(document.body.children).find((c) => c.tagName === 'SCRIPT') || null;
  domChange(parent, () => nodes.forEach((n) => parent.insertBefore(n, before)));
  return nodes.filter((n) => n.isConnected).map((n) => (idOf(n), n));
}

// ── effect clipboard: motion + effects + cut ──
interface FxClip {
  motion: string | null;
  effects: string | null;
  clip: { clip: ClipCfg | null; fade: FadeCfg | null; scope: 'all' | 'bg' } | null;
}

export function copyFx(el: HTMLElement): FxClip {
  let clip: FxClip['clip'] = null;
  try {
    const d = readDecor(el);
    if (d.clip || d.fade) clip = { clip: d.clip, fade: d.fade, scope: d.scope };
  } catch {}
  memFx = { motion: el.getAttribute(MOTION_ATTR), effects: el.getAttribute(EFFECT_ATTR), clip };
  store.set(FX_KEY, memFx);
  return memFx;
}

export function fxSummary(f: FxClip): string {
  const parts: string[] = [];
  if (f.effects) {
    try {
      const n = (JSON.parse(f.effects) as unknown[]).length;
      parts.push(`${n} ${n === 1 ? 'efeito' : 'efeitos'}`);
    } catch {}
  }
  if (f.motion) parts.push('movimento');
  if (f.clip) parts.push('recorte');
  return parts.join(' + ');
}

/** Same effects on every target, one ⌘Z. Returns how many got it (0 = nothing copied). */
export function pasteFx(targets: HTMLElement[]): number {
  const f = store.get<FxClip>(FX_KEY) || memFx;
  if (!f || (!f.motion && !f.effects && !f.clip)) return 0;
  const ok = targets.filter((t) => t !== document.body);
  grouped(() => {
    for (const t of ok) {
      attrSet(t, MOTION_ATTR, f.motion);
      attrSet(t, EFFECT_ATTR, f.effects);
    }
  });
  // cuts rebuild a background layer: recorded per element, applied after (separate step only if present)
  if (f.clip) grouped(() => ok.forEach((t) => applyClip(byId(idOf(t)) || t, f.clip!.clip, f.clip!.fade, 'commit', f.clip!.scope)));
  return ok.length;
}

// ── align / distribute several elements (moves them with translate, layout untouched) ──
function readTranslate(el: Element): [number, number] {
  const t = getComputedStyle(el).translate;
  if (!t || t === 'none') return [0, 0];
  const p = t.split(/\s+/);
  return [parseFloat(p[0]) || 0, parseFloat(p[1] || '0') || 0];
}
function nudge(el: HTMLElement, dx: number, dy: number) {
  if (!dx && !dy) return;
  const [x, y] = readTranslate(el);
  const nx = Math.round(x + dx);
  const ny = Math.round(y + dy);
  styleCommit(el, { translate: nx || ny ? `${nx}px ${ny}px` : '' });
}

export function align(els: HTMLElement[], how: AlignHow) {
  const list = els.filter((e) => e !== document.body && !isLocked(e));
  if (list.length < 2) return;
  const rs = list.map((e) => ({ e, r: e.getBoundingClientRect() }));
  const L = Math.min(...rs.map((x) => x.r.left));
  const R = Math.max(...rs.map((x) => x.r.right));
  const T = Math.min(...rs.map((x) => x.r.top));
  const B = Math.max(...rs.map((x) => x.r.bottom));
  grouped(() => {
    if (how === 'hspace' || how === 'vspace') {
      const h = how === 'hspace';
      const sorted = [...rs].sort((a, b) => (h ? a.r.left - b.r.left : a.r.top - b.r.top));
      const total = sorted.reduce((n, x) => n + (h ? x.r.width : x.r.height), 0);
      const gap = ((h ? R - L : B - T) - total) / (sorted.length - 1);
      let pos = h ? L : T;
      for (const x of sorted) {
        nudge(x.e, h ? pos - x.r.left : 0, h ? 0 : pos - x.r.top);
        pos += (h ? x.r.width : x.r.height) + gap;
      }
      return;
    }
    for (const { e, r } of rs) {
      const dx = how === 'left' ? L - r.left : how === 'right' ? R - r.right : how === 'hcenter' ? (L + R) / 2 - (r.left + r.right) / 2 : 0;
      const dy = how === 'top' ? T - r.top : how === 'bottom' ? B - r.bottom : how === 'vcenter' ? (T + B) / 2 - (r.top + r.bottom) / 2 : 0;
      nudge(e, dx, dy);
    }
  });
}
