// AI swap support: build the tiny request for one element (+ design DNA), then apply
// the reply in place with variants, discard and a single undo step on accept.
import type { SwapRequestPayload } from '../shared/protocol';
import { byId, cssSelectorOf, idOf, INTERNAL_ATTR, labelOf } from './dom';
import { domRecord } from './history';
import { scanTokens } from './ops';

const SWAP_ATTR = 'data-es-swap';

function hex(c: string): string {
  const m = c.match(/\d+(\.\d+)?/g);
  if (!m || m.length < 3) return '';
  if (m.length >= 4 && parseFloat(m[3]) === 0) return '';
  return '#' + m.slice(0, 3).map((n) => Math.round(+n).toString(16).padStart(2, '0')).join('');
}

function clean(root: Element): Element {
  root.querySelectorAll(`[${INTERNAL_ATTR}]`).forEach((n) => n.remove());
  [root, ...Array.from(root.querySelectorAll('*'))].forEach((n) => {
    Array.from(n.attributes).forEach((a) => {
      if (a.name.startsWith('data-es-') || a.name === 'contenteditable') n.removeAttribute(a.name);
    });
  });
  return root;
}

/** Compact summary of how the page actually looks (0 tokens to build, ~200 to send). */
export function buildDesignDna(): string {
  const vis = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > 4 && r.height > 4 && !el.closest(`[${INTERNAL_ATTR}]`);
  };
  const px = (v: string) => Math.round(parseFloat(v) || 0);
  const bump = (m: Map<string, number>, k: string, w = 1) => k && m.set(k, (m.get(k) || 0) + w);
  const top = (m: Map<string, number>, n: number) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k]) => k);
  const lines: string[] = [];
  const typo = (sel: string, label: string) => {
    const el = Array.from(document.querySelectorAll(sel)).find(vis);
    if (!el) return;
    const cs = getComputedStyle(el);
    const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
    lines.push(`${label}: ${fam} ${px(cs.fontSize)}px/${cs.fontWeight}${cs.letterSpacing !== 'normal' ? ` · tracking ${cs.letterSpacing}` : ''}`);
  };
  typo('h1', 'H1');
  typo('h2', 'H2');
  typo('p', 'Texto');
  Array.from(document.querySelectorAll('a.btn, button, .btn, [class*="button"], a[class*="cta"]'))
    .filter(vis)
    .slice(0, 2)
    .forEach((el, i) => {
      const cs = getComputedStyle(el);
      const bg = cs.backgroundImage !== 'none' ? 'gradiente' : hex(cs.backgroundColor) || 'transparente';
      lines.push(
        `Botão ${i + 1}: fundo ${bg} · texto ${hex(cs.color)} · raio ${px(cs.borderTopLeftRadius)}px · padding ${px(cs.paddingTop)}/${px(cs.paddingLeft)}px · peso ${cs.fontWeight}${px(cs.borderTopWidth) ? ` · borda ${px(cs.borderTopWidth)}px ${hex(cs.borderTopColor)}` : ''}${cs.boxShadow !== 'none' ? ' · com sombra' : ''}`
      );
    });
  const radii = new Map<string, number>();
  const shadows = new Map<string, number>();
  const bgs = new Map<string, number>();
  const inks = new Map<string, number>();
  const all = Array.from(document.body.querySelectorAll('*')).slice(0, 1500);
  let gradient = false;
  for (const el of all) {
    if (!vis(el)) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const hasBg = hex(cs.backgroundColor);
    if (cs.backgroundImage.includes('gradient')) gradient = true;
    if ((hasBg || px(cs.borderTopWidth) || cs.boxShadow !== 'none') && px(cs.borderTopLeftRadius) > 0 && r.width > 120)
      bump(radii, px(cs.borderTopLeftRadius) + 'px');
    if (cs.boxShadow !== 'none' && r.width > 80) bump(shadows, cs.boxShadow.replace(/rgba?\([^)]*\)/g, (c) => hex(c) || c));
    if (hasBg) bump(bgs, hasBg, Math.min(40, (r.width * r.height) / 20000) + 1);
    if (Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent?.trim())) bump(inks, hex(cs.color));
  }
  if (radii.size) lines.push(`Raios de card mais usados: ${top(radii, 3).join(', ')}`);
  if (shadows.size) lines.push(`Sombra típica: ${top(shadows, 1)[0].slice(0, 90)}`);
  if (bgs.size) lines.push(`Fundos mais usados: ${top(bgs, 5).join(', ')}`);
  if (inks.size) lines.push(`Cores de texto: ${top(inks, 4).join(', ')}`);
  const pads = Array.from(document.querySelectorAll('section'))
    .filter(vis)
    .map((s) => px(getComputedStyle(s).paddingTop))
    .filter((n) => n > 0)
    .sort((a, b) => a - b);
  if (pads.length) lines.push(`Respiro das seções: ~${pads[Math.floor(pads.length / 2)]}px vertical`);
  lines.push(`Gradientes na página: ${gradient ? 'sim' : 'não'}`);
  return lines.join('\n');
}


/** O que a IA precisa saber do LUGAR: seção, textos em volta, e o que mexe ali (3D, scroll, faces, animações, efeitos). */
function compositionOf(el: HTMLElement): string {
  const txt = (e: Element | null) => (e?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 90);
  const lines: string[] = [];
  const sec = el.closest('section, header, footer, main, [data-esb]') as HTMLElement | null;
  const heads = sec ? [...sec.querySelectorAll('h1, h2, h3')].filter((h) => !el.contains(h)).slice(0, 4).map(txt).filter(Boolean) : [];
  if (heads.length) lines.push(`Textos da seção: ${heads.map((h) => `"${h}"`).join(' · ')}`);
  const name = (a: Element) => a.id ? `#${a.id}` : typeof a.className === 'string' && a.className.trim() ? '.' + a.className.trim().split(/\s+/)[0] : a.tagName.toLowerCase();
  for (let a: HTMLElement | null = el; a && a !== document.body && a !== sec?.parentElement; a = a.parentElement) {
    const cs = getComputedStyle(a);
    const n: string[] = [];
    if (cs.transformStyle === 'preserve-3d') n.push('preserve-3d');
    if (cs.perspective && cs.perspective !== 'none') n.push(`perspective ${cs.perspective}`);
    const inl = a.style.transform || a.style.rotate || a.style.translate;
    if (inl) n.push(`transform posto por script agora: ${inl.slice(0, 70)}`);
    if (cs.animationName && cs.animationName !== 'none') n.push(`animação CSS ${cs.animationName}`);
    if (cs.position === 'sticky') n.push('sticky (fica preso na tela enquanto a pessoa rola)');
    if (cs.transitionProperty && cs.transitionProperty !== 'all' && cs.transitionDuration !== '0s') n.push(`transição em ${cs.transitionProperty.slice(0, 40)}`);
    const data = [...a.attributes].filter((x) => x.name.startsWith('data-') && !x.name.startsWith('data-es-') && x.name !== 'data-essw').map((x) => `${x.name}="${x.value.slice(0, 40)}"`);
    if (data.length) n.push(data.slice(0, 3).join(' '));
    if (n.length) lines.push(`${a === el ? 'o próprio elemento' : name(a)}: ${n.join(' · ')}`);
  }
  // irmãos escondidos agora = outras faces/estados que aparecem em outro momento (viradas, abas, slides)
  const hid: string[] = [];
  for (const p of [el.parentElement, el.parentElement?.parentElement, el.parentElement?.parentElement?.parentElement]) {
    for (const c of [...(p?.children || [])]) {
      if (c === el || c.contains(el)) continue;
      const cs = getComputedStyle(c);
      if (cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') hid.push(name(c));
    }
  }
  if (hid.length) lines.push(`Escondidos agora, aparecem em outro momento (outras faces/estados): ${[...new Set(hid)].slice(0, 5).join(', ')}`);
  if (/data-stage|preserve-3d/.test(lines.join(' '))) lines.push('Leitura: é um palco 3D controlado por script (gira/troca de face com o scroll ou cliques). O elemento novo tem que funcionar em qualquer ângulo e não pode quebrar a troca de faces.');
  return lines.join('\n');
}

export function buildSwapRequest(el: HTMLElement): SwapRequestPayload {
  const swapToken = el.getAttribute(SWAP_ATTR) || 'sw_' + Date.now().toString(36);
  el.setAttribute(SWAP_ATTR, swapToken);
  const parent = el.closest('section') || el.parentElement;
  let parentStructureHtml = '';
  if (parent && parent !== el && parent !== document.body) parentStructureHtml = clean(parent.cloneNode(true) as Element).outerHTML.slice(0, 3200);
  const tokens = scanTokens();
  const bcs = getComputedStyle(document.body);
  const accentTok = tokens.find((t) => t.kind === 'color' && /accent|primary|brand|main/i.test(t.name));
  let dna = '';
  try {
    dna = buildDesignDna();
  } catch {}
  return {
    swapToken,
    selector: cssSelectorOf(el),
    friendlyName: labelOf(el),
    elementHtml: clean(el.cloneNode(true) as Element).outerHTML,
    totalHtmlChars: document.documentElement.outerHTML.length,
    designDna: dna,
    palette: { bg: hex(bcs.backgroundColor) || '#ffffff', ink: hex(bcs.color) || '#111111', accent: accentTok?.value || '' },
    pageContext: {
      bodyBg: hex(bcs.backgroundColor),
      bodyColor: hex(bcs.color),
      bodyFont: bcs.fontFamily,
      cssVars: tokens.map((t) => ({ name: t.name, value: t.value })),
    },
    parentStructureHtml,
    context: (() => { try { return compositionOf(el); } catch { return ''; } })(),
    box: (() => {
      const r = el.getBoundingClientRect(), pr = el.parentElement?.getBoundingClientRect();
      const position = getComputedStyle(el).position;
      const fills = !!pr && position === 'absolute' && Math.abs(r.width - pr.width) < 4 && Math.abs(r.height - pr.height) < 4;
      // o que fica POR CIMA do elemento (irmãos/vizinhos posicionados que cobrem parte dele)
      const over: { what: string; x: number; y: number; w: number; h: number }[] = [];
      const near = [...(el.parentElement?.children || []), ...(el.parentElement?.parentElement?.children || [])];
      for (const o of near) {
        if (o === el || o.contains(el) || el.contains(o) || !(o instanceof HTMLElement)) continue;
        const b = o.getBoundingClientRect();
        if (!b.width || getComputedStyle(o).visibility === 'hidden') continue;
        const ix = Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left)), iy = Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top));
        if (ix * iy > 0.02 * r.width * r.height) over.push({ what: (o.className && typeof o.className === 'string' ? '.' + o.className.trim().split(/\s+/)[0] : o.tagName.toLowerCase()) + ((o.textContent || '').trim() ? ` "${(o.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"` : ''), x: Math.round(b.left - r.left), y: Math.round(b.top - r.top), w: Math.round(b.width), h: Math.round(b.height) });
      }
      // palco 3D: algum ancestral com preserve-3d/perspective, ou o próprio elemento girado em 3D
      let stage3d = false;
      for (let a: HTMLElement | null = el; a && a !== document.body; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.transformStyle === 'preserve-3d' || (cs.perspective && cs.perspective !== 'none')) { stage3d = true; break; }
      }
      return { w: el.offsetWidth || r.width, h: el.offsetHeight || r.height, position, fills, over: over.slice(0, 4), stage3d };
    })(),
  };
}

/** Replace `target` with AI html. <style> stays inline next to it so undo covers it. */
function insertFragment(target: Element, html: string): HTMLElement | null {
  const tpl = document.createElement('template');
  tpl.innerHTML = String(html).trim();
  const nodes = Array.from(tpl.content.childNodes).filter(
    (n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent?.trim())
  );
  if (!nodes.some((n) => n.nodeType === 1 && (n as Element).tagName !== 'STYLE' && (n as Element).tagName !== 'SCRIPT')) return null;
  target.replaceWith(...nodes);
  nodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    const el = n as Element;
    const scripts = el.tagName === 'SCRIPT' ? [el] : Array.from(el.querySelectorAll('script'));
    scripts.forEach((old) => {
      const sc = document.createElement('script');
      Array.from(old.attributes).forEach((a) => sc.setAttribute(a.name, a.value));
      sc.textContent = old.textContent;
      old.replaceWith(sc);
    });
  });
  const first = nodes.find((n) => n.nodeType === 1 && !['STYLE', 'SCRIPT'].includes((n as Element).tagName)) as HTMLElement;
  idOf(first);
  return first;
}

const live = new Map<string, { parentId: string; before: string; token: string; selector: string }>();

function findTarget(token: string, selector: string): Element | null {
  let t = token ? document.querySelector(`[${SWAP_ATTR}="${CSS.escape(token)}"]`) : null;
  if (!t && selector) {
    try {
      t = document.querySelector(selector);
    } catch {}
  }
  return t;
}

export function applyAiSwap(id: string, token: string, selector: string, html: string): { el: HTMLElement | null; reason?: string } {
  const rec = live.get(id);
  if (rec) {
    // switching variant: restore the original container, then insert the new variant
    const parent = byId(rec.parentId);
    if (!parent) return { el: null, reason: 'O bloco sumiu da página' };
    parent.innerHTML = rec.before;
    const t = findTarget(rec.token, rec.selector);
    if (!t) return { el: null, reason: 'Elemento não encontrado' };
    return { el: insertFragment(t, html) };
  }
  const target = findTarget(token, selector);
  if (!target) return { el: null, reason: 'Elemento não encontrado na página' };
  const parent = target.parentElement;
  if (!parent) return { el: null, reason: 'Elemento sem bloco pai' };
  const entry = { parentId: idOf(parent), before: parent.innerHTML, token: target.getAttribute(SWAP_ATTR) || '', selector };
  const el = insertFragment(target, html);
  if (!el) return { el: null, reason: 'A resposta não tinha HTML visível' };
  live.set(id, entry);
  return { el };
}

export function discardAiSwap(id: string): HTMLElement | null {
  const rec = live.get(id);
  if (!rec) return null;
  live.delete(id);
  const parent = byId(rec.parentId);
  if (!parent) return null;
  parent.innerHTML = rec.before;
  const t = findTarget(rec.token, rec.selector) as HTMLElement | null;
  t?.removeAttribute(SWAP_ATTR);
  return t;
}

export function acceptAiSwap(id: string) {
  const rec = live.get(id);
  if (!rec) return;
  live.delete(id);
  const parent = byId(rec.parentId);
  if (parent) domRecord(parent, rec.before);
}
