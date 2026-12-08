// Phase 2 in the page: cuts/masks, section edge transitions and decorative shapes.
// Settings are stored on the elements as data-esfx-* attributes (kept when saving),
// so the inspector can re-open and adjust them later.
import {
  clipCss, decorHtml, EDGE_PATHS, fadeCss, type BlendCfg, type ClipCfg, type DecorShape, type EdgeCfg, type FadeCfg,
} from '../shared/shapes';
import { idOf, kindOf } from './dom';
import { domRecord } from './history';

const transparent = (c: string) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);

// ── one undo step for a burst of previews ──
const tx = new Map<string, { container: Element; before: string }>();
function begin(key: string, container: Element) {
  if (!tx.has(key)) tx.set(key, { container, before: container.innerHTML });
}
function end(key: string) {
  const t = tx.get(key);
  if (!t) return;
  tx.delete(key);
  domRecord(t.container, t.before);
}

const readJson = <T>(el: Element | null, attr: string): T | null => {
  try {
    const v = el?.getAttribute(attr);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
};

/** Effective background color behind an element (walks up until something opaque). */
export function bgOf(el: Element | null): string {
  for (let cur = el; cur; cur = cur.parentElement) {
    const c = getComputedStyle(cur).backgroundColor;
    if (!transparent(c)) return c;
  }
  return getComputedStyle(document.body).backgroundColor || '#ffffff';
}

function neighbor(section: Element, edge: 'top' | 'bottom'): Element | null {
  for (let cur: Element | null = section; cur && cur !== document.body; cur = cur.parentElement) {
    let sib = edge === 'bottom' ? cur.nextElementSibling : cur.previousElementSibling;
    while (sib && (sib.tagName === 'SCRIPT' || sib.tagName === 'STYLE' || (sib as HTMLElement).offsetHeight === 0))
      sib = edge === 'bottom' ? sib.nextElementSibling : sib.previousElementSibling;
    if (sib) return sib;
  }
  return null;
}

export function neighborColor(section: Element, edge: 'top' | 'bottom'): string {
  const n = neighbor(section, edge);
  if (!n) return getComputedStyle(document.body).backgroundColor;
  // the color at the touching edge: the neighbor's own bg, or what's behind it
  return bgOf(n);
}

const BG_PROPS = ['background-color', 'background-image', 'background-size', 'background-position', 'background-repeat', 'box-shadow'];
const bgLayerOf = (el: Element) => el.querySelector(':scope > [data-esfx="bg"]') as HTMLElement | null;

/** Split the element's visual background into its own layer so cuts don't touch the content. */
function ensureBgLayer(el: HTMLElement): HTMLElement {
  const existing = bgLayerOf(el);
  if (existing) return existing;
  const cs = getComputedStyle(el);
  const orig: Record<string, string> = {};
  for (const p of [...BG_PROPS, 'position', 'isolation']) orig[p] = el.style.getPropertyValue(p);
  const layer = document.createElement('div');
  layer.setAttribute('data-esfx', 'bg');
  layer.setAttribute('aria-hidden', 'true');
  layer.setAttribute('data-orig', JSON.stringify(orig));
  layer.style.cssText = 'position:absolute;inset:0;z-index:-1;border-radius:inherit;pointer-events:none;';
  for (const p of BG_PROPS) layer.style.setProperty(p, cs.getPropertyValue(p));
  el.style.setProperty('background-color', 'transparent');
  el.style.setProperty('background-image', 'none');
  el.style.setProperty('box-shadow', 'none');
  if (cs.position === 'static') el.style.setProperty('position', 'relative');
  el.style.setProperty('isolation', 'isolate');
  el.prepend(layer);
  return layer;
}

/** Undo ensureBgLayer: give the background back to the element. */
function removeBgLayer(el: HTMLElement) {
  const layer = bgLayerOf(el);
  if (!layer) return;
  const orig = readJson<Record<string, string>>(layer, 'data-orig') || {};
  for (const [p, v] of Object.entries(orig)) v ? el.style.setProperty(p, v) : el.style.removeProperty(p);
  layer.remove();
}

export function readDecor(el: HTMLElement) {
  const layer = bgLayerOf(el);
  const src = layer || el;
  const edgeOf = (edge: 'top' | 'bottom') =>
    readJson<EdgeCfg>(el.querySelector(`:scope > [data-esfx="edge"][data-edge="${edge}"]`), 'data-cfg');
  return {
    clip: readJson<ClipCfg>(src, 'data-esfx-clip'),
    fade: readJson<FadeCfg>(src, 'data-esfx-fade'),
    scope: (layer ? 'bg' : 'all') as 'all' | 'bg',
    edges: { top: edgeOf('top'), bottom: edgeOf('bottom') },
    neighbor: { top: neighborColor(el, 'top'), bottom: neighborColor(el, 'bottom') },
    blend: readBlend(el),
    canBlend: !!neighbor(el, 'bottom'),
  };
}

function setMask(el: HTMLElement, mask: string) {
  for (const p of ['mask', '-webkit-mask']) {
    if (mask) el.style.setProperty(p, mask);
    else el.style.removeProperty(p);
  }
}

/** Cut (clip-path or mask) + edge fade. A mask-based cut and the fade share `mask`. */
export function applyClip(
  host: HTMLElement,
  clip: ClipCfg | null,
  fade: FadeCfg | null,
  phase: 'preview' | 'commit',
  scope: 'all' | 'bg' = 'all'
) {
  const container = host.parentElement || document.body;
  const key = 'clip:' + idOf(host);
  begin(key, container);
  // where the cut goes: the whole element, or only its separated background layer
  let el = host;
  if (scope === 'bg') {
    for (const p of ['clip-path', 'mask', '-webkit-mask']) host.style.removeProperty(p);
    host.removeAttribute('data-esfx-clip');
    host.removeAttribute('data-esfx-fade');
    el = ensureBgLayer(host);
  } else {
    const layer = bgLayerOf(host);
    if (layer) removeBgLayer(host);
  }
  const c = clip && clip.id !== 'none' ? clipCss(clip) : null;
  if (c?.clip) el.style.setProperty('clip-path', c.clip);
  else el.style.removeProperty('clip-path');
  const fadeMask = fade && fade.dir !== 'none' ? fadeCss(fade) : '';
  setMask(el, c?.mask || fadeMask);
  if (clip && clip.id !== 'none') el.setAttribute('data-esfx-clip', JSON.stringify(clip));
  else el.removeAttribute('data-esfx-clip');
  if (fadeMask && !c?.mask) el.setAttribute('data-esfx-fade', JSON.stringify(fade));
  else el.removeAttribute('data-esfx-fade');
  if (phase === 'commit') end(key);
}

function edgeHtml(edge: 'top' | 'bottom', cfg: EdgeCfg, color: string): string {
  const pos = edge === 'bottom' ? 'bottom:-1px' : 'top:-1px';
  const common = `data-esfx="edge" data-edge="${edge}" data-cfg='${JSON.stringify(cfg).replace(/'/g, '&#39;')}' aria-hidden="true"`;
  const op = Math.max(0, Math.min(100, cfg.strength)) / 100;
  if (cfg.shape === 'fade') {
    return `<div ${common} style="position:absolute;left:0;right:0;${pos};height:${cfg.height}px;pointer-events:none;z-index:2;opacity:${op};background:linear-gradient(${edge === 'bottom' ? 'to bottom' : 'to top'}, transparent, ${color})"></div>`;
  }
  const transforms = [edge === 'top' ? 'rotate(180deg)' : '', cfg.flip ? 'scaleX(-1)' : ''].filter(Boolean).join(' ');
  return `<div ${common} style="position:absolute;left:0;right:0;${pos};height:${cfg.height}px;pointer-events:none;z-index:2;line-height:0;opacity:${op};${transforms ? `transform:${transforms};` : ''}"><svg viewBox="0 0 1200 120" preserveAspectRatio="none" style="display:block;width:100%;height:100%"><path fill="${color}" d="${EDGE_PATHS[cfg.shape]}"/></svg></div>`;
}

/** Add/replace/remove the transition at one edge of a section. */
export function applyEdge(section: HTMLElement, edge: 'top' | 'bottom', cfg: EdgeCfg | null, phase: 'preview' | 'commit') {
  const container = section.parentElement || document.body;
  const key = `edge:${idOf(section)}:${edge}`;
  begin(key, container);
  section.querySelector(`:scope > [data-esfx="edge"][data-edge="${edge}"]`)?.remove();
  if (cfg) {
    if (getComputedStyle(section).position === 'static') section.style.setProperty('position', 'relative');
    const color = cfg.color || neighborColor(section, edge);
    const tpl = document.createElement('template');
    tpl.innerHTML = edgeHtml(edge, cfg, color);
    const node = tpl.content.firstElementChild!;
    if (edge === 'top') section.prepend(node);
    else section.append(node);
  }
  if (phase === 'commit') end(key);
}

/** Decorative shape behind the content of the section/card that holds the selection. */
export function insertShape(shape: DecorShape, selected: HTMLElement | null, color: string): HTMLElement {
  let host: HTMLElement = selected || document.body;
  while (host !== document.body && !['section', 'container', 'button'].includes(kindOf(host))) host = host.parentElement!;
  if (host.getAttribute('data-esfx') === 'shape') host = host.parentElement!;
  const container = host === document.body ? document.body : host.parentElement!;
  const before = container.innerHTML;
  if (host !== document.body) {
    if (getComputedStyle(host).position === 'static') host.style.setProperty('position', 'relative');
    host.style.setProperty('isolation', 'isolate');
    if (!host.style.overflow && kindOf(host) !== 'section') host.style.setProperty('overflow', 'hidden');
  }
  const tpl = document.createElement('template');
  tpl.innerHTML = decorHtml(shape, color);
  const node = tpl.content.firstElementChild as HTMLElement;
  host.prepend(node);
  domRecord(container, before);
  idOf(node);
  return node;
}

// ── Degradê entre seções ──
// Duas camadas atrás do conteúdo (z-index:-1 numa seção isolada): a de cima vai de transparente até a
// cor do meio na emenda; a de baixo sai da cor do meio até transparente. Mesma altura em px nas duas, então
// a curva é contínua (sem "degrau" na emenda). Brilho = uma elipse com o mesmo tamanho cortada ao meio.
// É só CSS escrito no HTML: roda igual no site publicado.
const blendLayer = (el: Element, edge: 'top' | 'bottom') =>
  el.querySelector(`:scope > [data-esfx="blend"][data-edge="${edge}"]`) as HTMLElement | null;

export function readBlend(el: Element): BlendCfg | null {
  return readJson<BlendCfg>(blendLayer(el, 'bottom'), 'data-cfg');
}

/** A seção que está logo abaixo (a que recebe a outra metade do degradê). */
export function blendPartner(a: Element): HTMLElement | null {
  const n = neighbor(a, 'bottom') as HTMLElement | null;
  if (!n) return null;
  const k = kindOf(n);
  if (k === 'section' || n.tagName === 'FOOTER' || n.tagName === 'SECTION') return n;
  // um invólucro (main/div) que começa com a seção: desce até ela
  let cur: Element | null = n;
  while (cur && cur.firstElementChild && kindOf(cur) !== 'section') cur = cur.firstElementChild;
  return (cur && kindOf(cur) === 'section' ? cur : n) as HTMLElement;
}

const parseRgb = (c: string): [number, number, number] => {
  const m = c.match(/[\d.]+/g) || ['255', '255', '255'];
  return [+m[0], +m[1], +m[2]];
};
const mix = (a: string, b: string) => {
  const x = parseRgb(a), y = parseRgb(b);
  return `rgb(${x.map((v, i) => Math.round((v + y[i]) / 2)).join(', ')})`;
};
const toRgb = (c: string) => {
  const d = document.createElement('div');
  d.style.color = c;
  document.body.appendChild(d);
  const r = getComputedStyle(d).color;
  d.remove();
  return r;
};
const withAlpha = (c: string, a: number) => {
  const [r, g, b] = parseRgb(c);
  return `rgba(${r}, ${g}, ${b}, ${+a.toFixed(3)})`;
};

/** Curva t² até a emenda: a outra seção usa a mesma, espelhada, então cor e inclinação casam na emenda. */
function easedStops(mid: string): string {
  const out: string[] = [];
  for (let i = 0; i <= 10; i++) out.push(`${withAlpha(mid, (i / 10) ** 2)} ${i * 10}%`);
  return out.join(', ');
}

function blendLayerHtml(edge: 'top' | 'bottom', cfg: BlendCfg, mid: string, glowColor: string, h: number): string {
  const atSeam = edge === 'bottom' ? '100%' : '0%';
  const layers: string[] = [];
  if (cfg.glow > 0) {
    const a = Math.min(1, cfg.glow / 100) * 0.85;
    layers.push(`radial-gradient(60% ${h}px at 50% ${atSeam}, ${withAlpha(glowColor, a)}, ${withAlpha(glowColor, a * 0.35)} 45%, ${withAlpha(glowColor, 0)} 100%)`);
  }
  layers.push(`linear-gradient(to ${edge === 'bottom' ? 'bottom' : 'top'}, ${easedStops(mid)})`);
  const cfgAttr = JSON.stringify(cfg).replace(/'/g, '&#39;');
  return `<div data-esfx="blend" data-edge="${edge}" data-cfg='${cfgAttr}' aria-hidden="true" style="position:absolute;left:0;right:0;${edge}:0;height:${h}px;max-height:100%;z-index:-1;pointer-events:none;background:${layers.join(', ')}"></div>`;
}

const blendTx = new Map<string, { container: Element; before: string }>();
const commonParent = (a: Element, b: Element) => {
  let p: Element | null = a.parentElement;
  while (p && !p.contains(b)) p = p.parentElement;
  return p || document.body;
};

/** Liga/ajusta/desliga o degradê entre a seção `a` e a de baixo. Retorna false se não há seção embaixo. */
export function applyBlend(a: HTMLElement, cfg: BlendCfg | null, phase: 'preview' | 'commit'): boolean {
  const b = blendPartner(a);
  if (!b) return false;
  const container = commonParent(a, b);
  const key = 'blend:' + idOf(a);
  if (!blendTx.has(key)) blendTx.set(key, { container, before: container.innerHTML });
  blendLayer(a, 'bottom')?.remove();
  blendLayer(b, 'top')?.remove();
  if (cfg) {
    const ca = bgOf(a), cb = bgOf(b);
    const mid = cfg.color ? toRgb(cfg.color) : mix(ca, cb);
    const glow = cfg.color ? toRgb(cfg.color) : mid;
    const h = Math.max(24, Math.round((Math.max(5, Math.min(100, cfg.amount)) / 100) * Math.min(a.offsetHeight, b.offsetHeight)));
    for (const [el, edge] of [[a, 'bottom'], [b, 'top']] as const) {
      if (getComputedStyle(el).position === 'static') el.style.setProperty('position', 'relative');
      el.style.setProperty('isolation', 'isolate');
      const tpl = document.createElement('template');
      tpl.innerHTML = blendLayerHtml(edge, cfg, mid, glow, h);
      const node = tpl.content.firstElementChild!;
      if (edge === 'top') el.prepend(node);
      else el.append(node);
    }
  }
  if (phase === 'commit') {
    const t = blendTx.get(key)!;
    blendTx.delete(key);
    domRecord(t.container, t.before);
  }
  return true;
}
