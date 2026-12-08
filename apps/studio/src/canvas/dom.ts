// DOM helpers for the canvas runtime: stable ids, element classification, labels, tree.
import type { ElementInfo, ElementKind, PathItem, TreeNode } from '../shared/protocol';

export const ID_ATTR = 'data-es-id';
export const INTERNAL_ATTR = 'data-es-internal';

let counter = 1;

export function idOf(el: Element): string {
  let id = el.getAttribute(ID_ATTR);
  if (!id) {
    id = 'e' + (counter++).toString(36);
    el.setAttribute(ID_ATTR, id);
  }
  return id;
}

export function byId(id: string | null | undefined): HTMLElement | null {
  if (!id) return null;
  return document.querySelector(`[${ID_ATTR}="${CSS.escape(id)}"]`) as HTMLElement | null;
}

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'NOSCRIPT', 'TEMPLATE', 'BR', 'HEAD', 'TITLE']);
const SECTION_TAGS = new Set(['SECTION', 'HEADER', 'FOOTER', 'MAIN', 'NAV', 'ASIDE', 'ARTICLE']);
const TEXT_TAGS = new Set([
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'P', 'SPAN', 'LI', 'BLOCKQUOTE', 'LABEL', 'SMALL', 'STRONG', 'EM', 'B', 'I',
  'FIGCAPTION', 'CAPTION', 'TD', 'TH', 'DT', 'DD', 'CITE', 'Q', 'MARK', 'SUP', 'SUB', 'CODE', 'PRE', 'TIME',
]);
const INLINE_TAGS = new Set(['SPAN', 'STRONG', 'EM', 'B', 'I', 'A', 'BR', 'SMALL', 'MARK', 'SUP', 'SUB', 'CODE', 'U', 'S', 'TIME', 'ABBR']);

export function isInternal(el: Element | null): boolean {
  return !!el && !!el.closest(`[${INTERNAL_ATTR}]`);
}

export function isEditable(el: Element | null): boolean {
  if (!el || !(el instanceof HTMLElement || el instanceof SVGElement)) return false;
  if (isInternal(el)) return false;
  if (SKIP_TAGS.has(el.tagName)) return false;
  return el === document.body || document.body.contains(el);
}

function hasOnlyInlineContent(el: Element): boolean {
  if (!el.textContent?.trim()) return false;
  for (const c of Array.from(el.children)) if (!INLINE_TAGS.has(c.tagName)) return false;
  return true;
}

const transparent = (c: string) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);

export function isBoxLike(el: Element): boolean {
  const k = kindOf(el);
  if (k === 'image' || k === 'icon' || k === 'media' || k === 'button' || k === 'section') return true;
  if (el.querySelector(':scope > [data-esfx="bg"]')) return true; // background split into its own layer
  const cs = getComputedStyle(el);
  return (
    !transparent(cs.backgroundColor) ||
    cs.backgroundImage !== 'none' ||
    parseFloat(cs.borderTopWidth) > 0 ||
    parseFloat(cs.borderLeftWidth) > 0 ||
    cs.boxShadow !== 'none'
  );
}

export function kindOf(el: Element): ElementKind {
  if (el === document.body) return 'body';
  const tag = el.tagName.toUpperCase();
  if (tag === 'IMG' || tag === 'PICTURE') return 'image';
  if (tag === 'SVG' || el instanceof SVGElement) return 'icon';
  if (tag === 'VIDEO' || tag === 'IFRAME' || tag === 'CANVAS') return 'media';
  if (tag === 'BUTTON') return 'button';
  if (tag === 'A') {
    const cs = getComputedStyle(el);
    const boxy =
      !transparent(cs.backgroundColor) || parseFloat(cs.borderTopWidth) > 0 || /btn|button|cta/i.test(el.className.toString());
    return boxy ? 'button' : 'text';
  }
  if (SECTION_TAGS.has(tag)) return 'section';
  if (el.parentElement === document.body || el.parentElement?.tagName === 'MAIN') {
    const r = el.getBoundingClientRect();
    if (r.width >= window.innerWidth * 0.9 && r.height > 120) return 'section';
  }
  if (TEXT_TAGS.has(tag)) return 'text';
  if (hasOnlyInlineContent(el)) return 'text';
  return 'container';
}

const KIND_LABEL: Record<ElementKind, string> = {
  body: 'Página',
  section: 'Seção',
  container: 'Bloco',
  text: 'Texto',
  button: 'Botão',
  image: 'Imagem',
  icon: 'Ícone',
  media: 'Mídia',
};

const SHAPE_LABEL: Record<string, string> = {
  glow: 'Brilho', blob: 'Bolha', ring: 'Anel', dots: 'Pontos', grid: 'Grade', sparkle: 'Estrela', arc: 'Arco', stripe: 'Faixa', square: 'Quadrado',
};

/** Nome curto de uma seção, como num construtor: Cabeçalho, Rodapé ou o título que ela mostra. */
function sectionName(el: HTMLElement, esb: string | null): string {
  const tag = el.tagName;
  const r = el.getBoundingClientRect();
  if (tag === 'HEADER' || tag === 'NAV' || (el.querySelector('nav') && r.top < 40 && r.height < 200)) return 'Cabeçalho';
  if (tag === 'FOOTER') return 'Rodapé';
  const h = el.querySelector('h1, h2, h3');
  const t = (h?.textContent || '').replace(/\s+/g, ' ').trim();
  const corta = (x: string) => (x.length > 34 ? `${x.slice(0, 33)}…` : x);
  if (t) return corta(t);
  // sem título: o primeiro texto que aparece (citação, frase, rodapé)
  const p = el.querySelector('blockquote, p, figcaption, li, a');
  const pt = (p?.textContent || '').replace(/\s+/g, ' ').replace(/^[“"]+/, '').trim();
  if (pt) return corta(pt);
  return esb || 'Seção';
}

export function labelOf(el: Element): string {
  const fx = el.getAttribute('data-esfx');
  if (fx === 'shape') return `Forma · ${SHAPE_LABEL[el.getAttribute('data-shape') || ''] || 'decorativa'}`;
  if (fx === 'bg') return 'Fundo separado do card';
  const esb = el.getAttribute('data-esb-name');
  if (kindOf(el) === 'section' || esb) return sectionName(el as HTMLElement, esb);
  if (fx === 'blend') return `Degradê entre seções · ${el.getAttribute('data-edge') === 'top' ? 'em cima' : 'embaixo'}`;
  if (fx === 'edge') return `Transição · ${el.getAttribute('data-edge') === 'top' ? 'em cima' : 'embaixo'}`;
  const kind = kindOf(el);
  const tag = el.tagName.toLowerCase();
  let base = KIND_LABEL[kind];
  if (kind === 'text' && /^h[1-6]$/.test(tag)) base = `Título ${tag.toUpperCase()}`;
  if (kind === 'container' && isBoxLike(el)) base = 'Card';
  const snippet = (el.textContent || '').trim().replace(/\s+/g, ' ');
  if ((kind === 'text' || kind === 'button') && snippet) return `${base} · ${snippet.slice(0, 28)}${snippet.length > 28 ? '…' : ''}`;
  const name = el.id || (typeof el.className === 'string' ? el.className.split(/\s+/).filter(Boolean)[0] : '');
  return name ? `${base} · ${name}` : base;
}

/** Saved in the HTML (no data-es- prefix): "1" locks anything, "0" frees a section. */
export const LOCK_ATTR = 'data-eslock';

/** Locked by the person (the cadeado): itself or any box around it. Locks everything inside. */
export function lockedByHand(el: Element | null): Element | null {
  return el ? el.closest(`[${LOCK_ATTR}="1"]`) : null;
}

/**
 * Doesn't move: locked by hand (itself or a box around it), or a section / the page
 * (those come with "only the background locked", like Canva's background: what's inside stays free).
 */
export function isLocked(el: Element | null): boolean {
  if (!el) return false;
  if (el === document.body) return true;
  if (lockedByHand(el)) return true;
  if (el.getAttribute(LOCK_ATTR) === '0') return false;
  return kindOf(el) === 'section';
}

export function editableChildren(el: Element): Element[] {
  return Array.from(el.children).filter((c) => isEditable(c));
}

export function buildTree(root: Element = document.body, depth = 0, budget = { n: 0 }): TreeNode {
  const children: TreeNode[] = [];
  if (depth < 14) {
    for (const c of editableChildren(root)) {
      if (budget.n++ > 1500) break;
      children.push(buildTree(c, depth + 1, budget));
    }
  }
  const hidden = root instanceof HTMLElement && root.getAttribute('data-es-hidden') === 'true';
  return { id: idOf(root), label: labelOf(root), kind: kindOf(root), hidden, locked: root !== document.body && isLocked(root), children };
}

export function pathOf(el: Element): PathItem[] {
  const out: PathItem[] = [];
  let cur: Element | null = el;
  while (cur && cur !== document.documentElement) {
    out.unshift({ id: idOf(cur), label: labelOf(cur), kind: kindOf(cur) });
    if (cur === document.body) break;
    cur = cur.parentElement;
  }
  return out;
}

/**
 * What a click on `target` should select.
 * - Always the nearest "box" under the pointer (card, button, image, section…), whatever
 *   was selected before — so clicking a card's background selects the card.
 * - Clicking again on the box that is already selected goes one level inside it
 *   (towards what was clicked: a text, an icon, an inner card).
 * - Cmd/Ctrl-click picks the exact element.
 */
export function pickTarget(target: Element, selected: Element | null, exact: boolean): HTMLElement | null {
  let t: Element | null = target;
  while (t && !isEditable(t)) t = t.parentElement;
  if (!t) return null;
  if (t instanceof SVGElement && !(t instanceof SVGSVGElement)) t = t.ownerSVGElement || t;
  if (exact) return t as HTMLElement;

  const chain: Element[] = [];
  for (let c: Element | null = t; c && c !== document.documentElement; c = c.parentElement) {
    chain.push(c);
    if (c === document.body) break;
  }
  const nearest = chain.find((c) => c !== document.body && isBoxLike(c)) || t;

  if (selected && selected !== document.body && nearest === selected) {
    // second click on the selected box: go one meaningful level deeper towards the click
    const idx = chain.indexOf(selected);
    for (let i = idx - 1; i >= 0; i--) if (isBoxLike(chain[i]) || kindOf(chain[i]) === 'text') return chain[i] as HTMLElement;
    return t === selected ? (selected as HTMLElement) : (t as HTMLElement);
  }
  if (selected && selected !== document.body && selected !== nearest && nearest.contains(selected) && chain.includes(selected)) {
    // clicking again on something already selected inside this box keeps it (no jump back out)
    return selected as HTMLElement;
  }
  return nearest as HTMLElement;
}

/**
 * Purely decorative layer (light reflection, blurred floor shadow, tint overlay): no content,
 * faint or blurred. Clicks pass through them to the real object (⌘-click still picks them).
 */
function isDecorativeOverlay(el: Element): boolean {
  if (el.getAttribute('data-esfx') === 'shape') return false;
  if (el.children.length || (el.textContent || '').trim()) return false;
  const k = kindOf(el);
  if (k === 'image' || k === 'icon' || k === 'media') return false;
  const cs = getComputedStyle(el);
  if (parseFloat(cs.opacity) < 0.6) return true;
  if (cs.filter.includes('blur')) return true;
  if (cs.mixBlendMode !== 'normal') return true;
  const m = cs.backgroundColor.match(/[\d.]+/g);
  const bgAlpha = !m ? 0 : m.length >= 4 ? +m[3] : 1;
  return cs.backgroundImage.includes('gradient') && !cs.backgroundImage.includes('url(') && bgAlpha < 0.3;
}

/** Something worth selecting on its own (not an invisible wrapper/overlay). */
function isMeaningful(el: Element): boolean {
  const k = kindOf(el);
  return k === 'text' || k === 'image' || k === 'icon' || k === 'button' || k === 'media' || isBoxLike(el);
}

/**
 * Like pickTarget, but looks at everything stacked under the pointer: transparent
 * overlays (3D scenes, grids, wrappers) no longer steal the click from the card below.
 */
export function pickAt(x: number, y: number, fallback: Element, selected: Element | null, exact: boolean): HTMLElement | null {
  const stack = document.elementsFromPoint(x, y).filter((e) => isEditable(e) && e !== document.documentElement);
  if (!stack.length) return pickTarget(fallback, selected, exact);
  if (exact) return stack[0] as HTMLElement;
  // the selected element is under the pointer (maybe below an overlay): click again = go inside
  if (selected && selected !== document.body && stack.includes(selected)) {
    const inner = stack.find((e) => e !== selected && selected.contains(e));
    return pickTarget(inner || selected, selected, false);
  }
  const top = stack[0];
  const good = (e: Element) => e !== document.body && isMeaningful(e) && kindOf(e) !== 'section' && !isDecorativeOverlay(e);
  if (good(top)) return pickTarget(top, selected, false);
  const hit = stack.find(good);
  return pickTarget(hit || top, selected, false);
}

export const INSPECT_PROPS = [
  'color', 'background-color', 'background-image', 'background-size', 'background-position', 'background-repeat',
  'background-blend-mode', 'background-attachment', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing',
  'text-align', 'text-transform', 'text-decoration-line', 'width', 'height', 'min-height', 'max-width',
  'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'margin-top', 'margin-right', 'margin-bottom',
  'margin-left', 'border-top-width', 'border-top-style', 'border-top-color', 'border-top-left-radius',
  'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius', 'box-shadow', 'opacity',
  'display', 'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'gap', 'position', 'top', 'left',
  'z-index', 'overflow', 'translate', 'rotate', 'scale', 'filter', 'backdrop-filter', 'mix-blend-mode', 'clip-path',
  'object-fit', 'object-position', 'aspect-ratio', 'cursor',
];

export function infoOf(el: HTMLElement): ElementInfo {
  const cs = getComputedStyle(el);
  const computed: Record<string, string> = {};
  const inline: Record<string, string> = {};
  for (const p of INSPECT_PROPS) {
    computed[p] = cs.getPropertyValue(p);
    const v = el.style?.getPropertyValue(p);
    if (v) inline[p] = v;
  }
  const r = el.getBoundingClientRect();
  computed['--box-width'] = String(Math.round(r.width));
  computed['--box-height'] = String(Math.round(r.height));
  const kind = kindOf(el);
  return {
    id: idOf(el),
    tag: el.tagName.toLowerCase(),
    kind,
    label: labelOf(el),
    path: pathOf(el),
    computed,
    inline,
    text: (el.textContent || '').trim().slice(0, 200),
    canEditText: kind === 'text' || kind === 'button',
    locked: isLocked(el),
    lockAll: !!lockedByHand(el),
    lockedBy: (() => {
      const by = lockedByHand(el);
      return by && by !== el ? labelOf(by) : undefined;
    })(),
    src: el instanceof HTMLImageElement ? el.getAttribute('src') || '' : undefined,
    href: el instanceof HTMLAnchorElement ? el.getAttribute('href') || '' : undefined,
    htmlId: el.id || '',
    className: typeof el.className === 'string' ? el.className : '',
    childCount: editableChildren(el).length,
    cssText: el.getAttribute('style') || '',
    attrs: {
      alt: el.getAttribute('alt') || '',
      target: el.getAttribute('target') || '',
      'stroke-width': el.getAttribute('stroke-width') || '',
    },
  };
}

export function cssSelectorOf(el: Element): string {
  if (el.id) return `#${CSS.escape(el.id)}`;
  const parts: string[] = [];
  let cur: Element | null = el;
  while (cur && cur !== document.body && parts.length < 5) {
    let part = cur.tagName.toLowerCase();
    if (cur.id) {
      parts.unshift(`#${CSS.escape(cur.id)}`);
      break;
    }
    const parent: Element | null = cur.parentElement;
    if (parent) {
      const same = Array.from(parent.children).filter((c) => c.tagName === cur!.tagName);
      if (same.length > 1) part += `:nth-of-type(${same.indexOf(cur) + 1})`;
    }
    parts.unshift(part);
    cur = parent;
  }
  return parts.join(' > ');
}
