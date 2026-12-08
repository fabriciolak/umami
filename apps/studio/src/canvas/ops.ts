// Structural operations and page-level tokens. New elements borrow the page's own look
// (fonts are inherited; colors, radius and button classes are read from the page).
import type { Field, FieldSection, InsertKind, PageToken } from '../shared/protocol';
import { editableChildren, idOf, INTERNAL_ATTR, isBoxLike, kindOf, labelOf } from './dom';
import { domChange, domRecord, grouped, styleBegin, styleCommit } from './history';

const transparent = (c: string) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);

export function scanTokens(): PageToken[] {
  const out = new Map<string, PageToken>();
  const rootStyle = getComputedStyle(document.documentElement);
  const visit = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule && /(^|,)\s*(:root|html)\s*(,|$)/.test(rule.selectorText)) {
        for (const name of Array.from(rule.style)) {
          if (!name.startsWith('--')) continue;
          const value = rootStyle.getPropertyValue(name).trim();
          const kind: PageToken['kind'] = /^(#|rgb|hsl|oklch|color\()/i.test(value)
            ? 'color'
            : /(sans|serif|mono|font|family)/i.test(name) || /,\s*(sans-serif|serif|monospace)/i.test(value)
              ? 'font'
              : 'other';
          out.set(name, { name, value, kind });
        }
      } else if (rule instanceof CSSMediaRule || rule instanceof CSSSupportsRule) visit(rule.cssRules);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules);
    } catch {
      /* cross-origin stylesheet */
    }
  }
  return [...out.values()].filter((t) => t.kind !== 'other').slice(0, 60);
}

export function accentColor(): string {
  return pageLook().accent;
}

/** A few facts about the page so inserted elements match it. */
/** How "colourful" a background is (0 = white/black/grey/transparent). */
function chroma(c: string): number {
  const m = c.match(/[\d.]+/g);
  if (!m || m.length < 3) return 0;
  if (m.length >= 4 && +m[3] < 0.5) return 0;
  const [r, g, b] = m.slice(0, 3).map(Number);
  return Math.max(r, g, b) - Math.min(r, g, b);
}

/** The page's main action button: the most colourful visible button (ties: the biggest). */
export function mainButton(): HTMLElement | undefined {
  const cands = Array.from(document.querySelectorAll<HTMLElement>('a, button')).filter((b) => kindOf(b) === 'button' && b.offsetWidth > 40);
  let best: HTMLElement | undefined;
  let score = -1;
  for (const b of cands) {
    const cs = getComputedStyle(b);
    const s = chroma(cs.backgroundColor) * 1000 + b.offsetWidth * b.offsetHeight / 100;
    if (s > score) {
      score = s;
      best = b;
    }
  }
  return best;
}

function pageLook() {
  const btn = mainButton();
  const cards = Array.from(document.querySelectorAll<HTMLElement>('div, article, li')).filter(
    (d) => d.offsetWidth > 160 && d.offsetWidth < window.innerWidth * 0.7 && isBoxLike(d)
  );
  const card = cards[0];
  const ccs = card ? getComputedStyle(card) : null;
  const bcs = btn ? getComputedStyle(btn) : null;
  return {
    btnClass: btn?.className && typeof btn.className === 'string' ? btn.className.replace(/\bpc-[\w-]+/g, '').trim() : '',
    accent: bcs && !transparent(bcs.backgroundColor) ? bcs.backgroundColor : '#2563eb',
    accentInk: bcs ? bcs.color : '#ffffff',
    cardBg: ccs && !transparent(ccs.backgroundColor) ? ccs.backgroundColor : '#ffffff',
    cardRadius: ccs ? ccs.borderTopLeftRadius : '16px',
    cardShadow: ccs && ccs.boxShadow !== 'none' ? ccs.boxShadow : '0 1px 2px rgba(0,0,0,.06), 0 8px 24px -12px rgba(0,0,0,.18)',
    cardBorder: ccs && parseFloat(ccs.borderTopWidth) > 0 ? `${ccs.borderTopWidth} solid ${ccs.borderTopColor}` : '',
  };
}

const PLACEHOLDER_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#e5e7eb"/><g fill="none" stroke="#9ca3af" stroke-width="10" stroke-linejoin="round"><rect x="300" y="170" width="200" height="160" rx="16"/><path d="m300 300 60-60 50 50 30-30 60 60"/></g><circle cx="455" cy="215" r="14" fill="#9ca3af"/></svg>'
  );

const FIELD_CSS = 'padding:10px 12px;border:1px solid rgba(0,0,0,.2);border-radius:8px;font:inherit;background:transparent;color:inherit';

function templateFor(item: InsertKind): string {
  const L = pageLook();
  switch (item.kind) {
    case 'section':
      return `<section style="padding:96px 24px;position:relative"><div style="max-width:1100px;margin:0 auto"><h2>Nova seção</h2><p>Clique duas vezes para editar este texto.</p></div></section>`;
    case 'section-empty':
      return `<section style="padding:96px 24px;min-height:240px;position:relative"></section>`;
    case 'section-cols2':
      return `<section style="padding:96px 24px;position:relative"><div style="max-width:1100px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:48px;align-items:center"><div><h2>Título</h2><p>Texto da primeira coluna.</p></div><div><p>Texto da segunda coluna.</p></div></div></section>`;
    case 'section-cols3':
      return `<section style="padding:96px 24px;position:relative"><div style="max-width:1100px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:32px"><div><h3>Item um</h3><p>Texto.</p></div><div><h3>Item dois</h3><p>Texto.</p></div><div><h3>Item três</h3><p>Texto.</p></div></div></section>`;
    case 'box':
      return `<div style="min-height:80px;padding:16px"></div>`;
    case 'stack':
      return `<div style="display:flex;flex-direction:column;gap:16px;min-height:80px;padding:16px"></div>`;
    case 'row':
      return `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:16px;min-height:80px;padding:16px"></div>`;
    case 'grid':
      return `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;min-height:80px;padding:16px"></div>`;
    case 'link':
      return `<a href="#">Link novo</a>`;
    case 'list':
      return `<ul><li>Primeiro item</li><li>Segundo item</li><li>Terceiro item</li></ul>`;
    case 'quote':
      return `<blockquote style="margin:0;padding-left:20px;border-left:3px solid currentColor">Uma citação.</blockquote>`;
    case 'video':
      return `<video controls playsinline style="display:block;width:100%;max-width:720px;aspect-ratio:16/9;background:rgba(0,0,0,.06);border-radius:${L.cardRadius}"></video>`;
    case 'form':
      return `<form style="display:flex;flex-direction:column;gap:12px;max-width:420px" onsubmit="return false"><label style="display:flex;flex-direction:column;gap:6px">Nome<input type="text" name="nome" style="${FIELD_CSS}"></label><label style="display:flex;flex-direction:column;gap:6px">E-mail<input type="email" name="email" style="${FIELD_CSS}"></label><button type="submit" style="align-self:flex-start;padding:12px 20px;border:0;border-radius:999px;background:${L.accent};color:${L.accentInk};font:inherit;font-weight:600">Enviar</button></form>`;
    case 'input':
      return `<label style="display:flex;flex-direction:column;gap:6px;max-width:420px">Campo<input type="text" name="campo" style="${FIELD_CSS}"></label>`;
    case 'textarea':
      return `<label style="display:flex;flex-direction:column;gap:6px;max-width:420px">Mensagem<textarea name="mensagem" rows="4" style="${FIELD_CSS}"></textarea></label>`;
    case 'checkbox':
      return `<label style="display:inline-flex;align-items:center;gap:8px"><input type="checkbox" name="opcao"> Opção</label>`;
    case 'select':
      return `<label style="display:flex;flex-direction:column;gap:6px;max-width:420px">Escolha<select name="escolha" style="${FIELD_CSS}"><option>Opção um</option><option>Opção dois</option></select></label>`;
    case 'container':
      return `<div style="padding:28px;max-width:360px;border-radius:${L.cardRadius};background:${L.cardBg};box-shadow:${L.cardShadow};${L.cardBorder ? `border:${L.cardBorder};` : ''}"><h3 style="margin:0 0 8px">Título do card</h3><p style="margin:0">Texto do card.</p></div>`;
    case 'heading':
      return `<h2>Título novo</h2>`;
    case 'text':
      return `<p>Texto novo. Clique duas vezes para editar.</p>`;
    case 'button':
      return L.btnClass
        ? `<a href="#" class="${L.btnClass}">Botão novo</a>`
        : `<a href="#" style="display:inline-flex;align-items:center;gap:8px;padding:14px 24px;border-radius:999px;background:${L.accent};color:${L.accentInk};font-weight:600;text-decoration:none">Botão novo</a>`;
    case 'image':
      return `<img src="${PLACEHOLDER_IMG}" alt="" style="display:block;width:100%;max-width:560px;height:auto;border-radius:${L.cardRadius}">`;
    case 'shape-rect':
      return `<div style="width:180px;height:180px;border-radius:24px;background:${L.accent}"></div>`;
    case 'shape-circle':
      return `<div style="width:180px;height:180px;border-radius:999px;background:${L.accent}"></div>`;
    case 'spacer':
      return `<div style="height:64px" aria-hidden="true"></div>`;
    case 'divider':
      return `<hr style="border:0;border-top:1px solid currentColor;opacity:.15;margin:32px 0">`;
    case 'icon':
      return item.mode === 'fill'
        ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${item.viewBox || '0 0 256 256'}" width="40" height="40" fill="currentColor" style="color:${L.accent}">${item.icon || ''}</svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${item.viewBox || '0 0 24 24'}" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:${L.accent}">${item.icon || ''}</svg>`;
  }
}

function fragment(html: string): Element {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild!;
}

const CONTAINER_KINDS = new Set(['body', 'section', 'container']);

/** Insert inside the selection if it's a container, otherwise right after it. */
export function insertElement(item: InsertKind, selected: HTMLElement | null): HTMLElement {
  const node = fragment(templateFor(item)) as HTMLElement;
  const sel = selected || document.body;
  const selKind = kindOf(sel);
  let parent: Element;
  let before: Node | null;
  if (item.kind.startsWith('section')) {
    // sections go at top level, after the section containing the selection
    // nada selecionado: no fim do <main> (ou do body), antes do rodapé
    if (sel === document.body) {
      parent = document.querySelector('main') || document.body;
      before = Array.from(parent.children).find((c) => c.tagName === 'FOOTER' || c.tagName === 'SCRIPT') || null;
    } else {
      let top: Element = sel;
      while (top.parentElement && top.parentElement !== document.body && top.parentElement.tagName !== 'MAIN') top = top.parentElement;
      parent = top.parentElement || document.body;
      before = top.nextSibling;
    }
  } else if (CONTAINER_KINDS.has(selKind)) {
    // inside: into the section's inner wrapper if it has a single one
    let host: Element = sel;
    const kids = editableChildren(sel);
    if (selKind === 'section' && kids.length === 1 && kindOf(kids[0]) === 'container') host = kids[0];
    parent = host;
    before = null;
  } else {
    parent = sel.parentElement || document.body;
    before = sel.nextSibling;
  }
  if (parent === document.body && !before) {
    // keep before trailing scripts
    const scripts = Array.from(document.body.children).filter((c) => c.tagName === 'SCRIPT');
    before = scripts[0] || null;
  }
  domChange(parent, () => parent.insertBefore(node, before));
  idOf(node);
  return node;
}

export function deleteElement(el: HTMLElement): HTMLElement | null {
  if (el === document.body) return null;
  const parent = el.parentElement!;
  const next = (el.nextElementSibling || el.previousElementSibling || parent) as HTMLElement;
  domChange(parent, () => el.remove());
  return next;
}

export function duplicateElement(el: HTMLElement): HTMLElement | null {
  if (el === document.body) return null;
  const parent = el.parentElement!;
  const copy = el.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('[data-es-id]').forEach((n) => n.removeAttribute('data-es-id'));
  copy.removeAttribute('data-es-id');
  if (copy.id) copy.id = `${copy.id}-copia`;
  domChange(parent, () => el.after(copy));
  return copy;
}

/** Seções de primeiro nível (dentro do body ou do main), na ordem da página. */
export function topSections(): HTMLElement[] {
  const out: HTMLElement[] = [];
  const walk = (parent: Element, depth: number) => {
    for (const c of Array.from(parent.children) as HTMLElement[]) {
      if (c.hasAttribute(INTERNAL_ATTR) || /^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT)$/.test(c.tagName)) continue;
      if (kindOf(c) === 'section' || depth > 0) out.push(c);
      else if (c.tagName === 'MAIN' || (depth === 0 && c.children.length > 1 && Array.from(c.children).some((k) => kindOf(k) === 'section'))) walk(c, depth + 1);
      else out.push(c);
    }
  };
  walk(document.body, 0);
  return out;
}

const SIMPLE = /^(BR|STRONG|EM|B|I|SPAN|SMALL|MARK|U|SUP|SUB)$/;
const tagLabel = (el: Element) => {
  const t = el.tagName;
  if (/^H[1-6]$/.test(t)) return 'Título';
  if (t === 'A') return 'Link';
  if (t === 'BUTTON') return 'Botão';
  if (t === 'LI') return 'Item';
  if (t === 'LABEL') return 'Rótulo';
  if (t === 'BLOCKQUOTE') return 'Citação';
  return 'Texto';
};

/** Campos do modo Conteúdo: só texto puro (sem marcação dentro), links e imagens. */
export function contentFields(): FieldSection[] {
  return topSections().map((sec) => {
    const fields: Field[] = [];
    const seen = new Set<Element>();
    sec.querySelectorAll<HTMLElement>('*').forEach((el) => {
      if (el.closest(`[${INTERNAL_ATTR}]`) || el.closest('svg, style, script, noscript, template') || seen.has(el)) return;
      if (/^(STYLE|SCRIPT|NOSCRIPT|TEMPLATE|OPTION|SELECT|TEXTAREA|INPUT)$/.test(el.tagName)) return;
      if (el.tagName === 'IMG') {
        const img = el as HTMLImageElement;
        fields.push({ id: idOf(img), kind: 'image', label: 'Imagem', value: img.getAttribute('src') || '', alt: img.getAttribute('alt') || '' });
        return;
      }
      const kids = Array.from(el.children);
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      // ícone em SVG ao lado do texto não impede editar o texto (o SET_TEXT preserva o ícone)
      const pure = kids.every((k) => (SIMPLE.test(k.tagName) && !k.children.length) || k.tagName.toLowerCase() === 'svg');
      if (el.tagName === 'A') {
        const href = el.getAttribute('href') || '';
        if (pure && text) {
          fields.push({ id: idOf(el), kind: 'link', label: tagLabel(el), value: text, href });
          kids.forEach((k) => seen.add(k));
        } else fields.push({ id: idOf(el), kind: 'link', label: 'Link', value: '', href });
        return;
      }
      if (!text || !pure) return;
      if (el.parentElement?.closest('a') && el.closest('a') !== el) return;
      kids.forEach((k) => seen.add(k));
      fields.push({ id: idOf(el), kind: 'text', label: tagLabel(el), value: text, long: text.length > 70 });
    });
    return { id: idOf(sec), label: labelOf(sec), fields };
  });
}

export function moveElementBy(el: HTMLElement, by: number): boolean {
  let moved = false;
  grouped(() => {
    for (let i = 0; i < Math.abs(by); i++) if (moveElement(el, by < 0 ? -1 : 1)) moved = true;
  });
  return moved;
}

export function moveElement(el: HTMLElement, dir: -1 | 1): boolean {
  const parent = el.parentElement;
  if (!parent || el === document.body) return false;
  const sib = dir < 0 ? el.previousElementSibling : el.nextElementSibling;
  if (!sib) return false;
  domChange(parent, () => (dir < 0 ? sib.before(el) : sib.after(el)));
  return true;
}

export function toggleHidden(el: HTMLElement) {
  const hidden = el.getAttribute('data-es-hidden') === 'true';
  styleBegin(el, ['display']);
  if (hidden) {
    el.removeAttribute('data-es-hidden');
    el.style.removeProperty('display');
  } else {
    el.setAttribute('data-es-hidden', 'true');
    el.style.setProperty('display', 'none');
  }
  styleCommit(el);
}

// ── Copy / paste style (visual only: never text, never children) ──
const STYLE_PROPS = [
  'background-color', 'background-image', 'background-size', 'background-position', 'background-repeat',
  'color', 'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
  'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius',
  'box-shadow', 'opacity', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'font-family', 'font-size', 'font-weight', 'letter-spacing', 'line-height', 'text-transform', 'filter',
  'backdrop-filter', 'clip-path',
];
let styleClipboard: Record<string, string> | null = null;

export function copyStyle(el: HTMLElement) {
  const cs = getComputedStyle(el);
  styleClipboard = {};
  for (const p of STYLE_PROPS) styleClipboard[p] = cs.getPropertyValue(p);
}

export function pasteStyle(el: HTMLElement): boolean {
  if (!styleClipboard) return false;
  styleBegin(el, Object.keys(styleClipboard));
  for (const [k, v] of Object.entries(styleClipboard)) el.style.setProperty(k, v);
  styleCommit(el);
  return true;
}

// ── Section library support ──
const toHex = (c: string) => {
  const m = c.match(/[\d.]+/g);
  if (!m || m.length < 3) return c.trim().toLowerCase();
  return '#' + m.slice(0, 3).map((n) => Math.round(+n).toString(16).padStart(2, '0')).join('');
};

/** The page's look for library blocks: resolved values + the same mapped to :root tokens. */
export function pageBlockLook() {
  const L = pageLook();
  const bcs = getComputedStyle(document.body);
  const h1 = document.querySelector('h1, h2');
  const p = document.querySelector('p');
  const btn = mainButton();
  const transparentBg = (c: string) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);
  const resolved = {
    bg: transparentBg(bcs.backgroundColor) ? '#ffffff' : bcs.backgroundColor,
    ink: bcs.color,
    accent: L.accent,
    accentInk: L.accentInk,
    display: (h1 ? getComputedStyle(h1) : bcs).fontFamily,
    body: (p ? getComputedStyle(p) : bcs).fontFamily,
    // pills (999px) make sense for buttons, not for cards/tiles: cap the card radius
    radius: `${Math.min(28, parseFloat(L.cardRadius) || 12)}px`,
    btnRadius: btn ? getComputedStyle(btn).borderTopLeftRadius : '999px',
  };
  // prefer the page's own variables, so changing a global colour later also changes the block
  const tokens = scanTokens();
  const colorTok = (v: string) => tokens.find((t) => t.kind === 'color' && toHex(t.value) === toHex(v));
  const fontTok = (v: string) => {
    const first = v.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
    return tokens.find((t) => t.kind === 'font' && t.value.split(',')[0].replace(/["']/g, '').trim().toLowerCase() === first);
  };
  const look = { ...resolved };
  for (const k of ['bg', 'ink', 'accent', 'accentInk'] as const) {
    const t = colorTok(resolved[k]);
    if (t) look[k] = `var(${t.name})`;
  }
  for (const k of ['display', 'body'] as const) {
    const t = fontTok(resolved[k]);
    if (t) look[k] = `var(${t.name})`;
  }
  const title = (document.title || '').split(/\s[|–—:-]\s/)[0].trim();
  const brand = title && title.length <= 32 ? title : 'Sua marca';
  const ctaText = (btn?.textContent || '').trim().replace(/\s+/g, ' ');
  const hasNav = !!Array.from(document.querySelectorAll('nav, header')).find((n) => {
    const r = n.getBoundingClientRect();
    return r.width > 200 && r.top + window.scrollY < 200;
  });
  const fontLinks = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href*="fonts."]')).map((l) => l.href);
  return {
    look,
    resolved,
    fill: { brand, cta: ctaText && ctaText.length <= 28 ? ctaText : 'Começar agora', year: String(new Date().getFullYear()), hasNav },
    fontLinks,
  };
}

/** The top-level section that holds `el` (direct child of body/main). */
export function topSectionOf(el: Element | null): HTMLElement | null {
  let cur = el;
  while (cur && cur.parentElement && cur.parentElement !== document.body && cur.parentElement.tagName !== 'MAIN') cur = cur.parentElement;
  return cur && cur !== document.body ? (cur as HTMLElement) : null;
}

export function insertSectionHtml(html: string, selected: HTMLElement | null, mode: 'after' | 'replace'): HTMLElement {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  const node = tpl.content.firstElementChild as HTMLElement;
  const top = topSectionOf(selected);
  const parent = top?.parentElement || document.querySelector('main') || document.body;
  domChange(parent, () => {
    if (top && mode === 'replace') top.replaceWith(node);
    else if (top) top.after(node);
    else {
      const scripts = Array.from(parent.children).filter((c) => c.tagName === 'SCRIPT');
      parent.insertBefore(node, parent === document.body ? scripts[0] || null : null);
    }
  });
  idOf(node);
  return node;
}

/** Best guess of what kind of section this is, so the library opens on the right shelf. */
export function detectSectionCat(sec: HTMLElement | null): import('../shared/blocks/base').BlockCat | null {
  if (!sec) return null;
  const esb = sec.getAttribute('data-esb');
  if (esb) {
    const map: Record<string, import('../shared/blocks/base').BlockCat> = {
      head: 'header', hero: 'hero', intro: 'intro', about: 'about', show: 'showcase', work: 'work', gal: 'gallery', list: 'list', contact: 'contact', feat: 'features', how: 'how', stats: 'stats', testi: 'testimonial', proof: 'proof', price: 'pricing', faq: 'faq', cta: 'cta', foot: 'footer',
    };
    return map[esb.split('-')[0]] || null;
  }
  const key = `${sec.id} ${typeof sec.className === 'string' ? sec.className : ''}`.toLowerCase();
  const text = (sec.textContent || '').toLowerCase();
  const has = (re: RegExp) => re.test(key);
  if (sec.tagName === 'FOOTER' || has(/foot|rodape|rodapé/)) return 'footer';
  if (sec.tagName === 'HEADER' || sec.tagName === 'NAV' || has(/header|cabecalho|cabeçalho|navbar|\bnav\b/)) return 'header';
  if (has(/contato|contact/)) return 'contact';
  if (has(/galeria|gallery/)) return 'gallery';
  if (has(/portf|trabalho|work|projeto/)) return 'work';
  if (has(/agenda|cardapio|cardápio|menu|lista|schedule/)) return 'list';
  if (has(/faq|duvida|dúvida|pergunta/) || sec.querySelectorAll('details').length >= 3) return 'faq';
  if (has(/pre(c|ç)o|pricing|plano|plan/) || (/r\$\s?\d/.test(text) && /m(ê|e)s|plano|ano/.test(text))) return 'pricing';
  if (has(/depoi|testi|review|avalia/) || sec.querySelector('blockquote')) return 'testimonial';
  if (has(/como|how|passo|step|etapa/)) return 'how';
  if (has(/sobre|about|quem-somos|historia|história/)) return 'about';
  if (has(/num|stat|metric|resultado/)) return 'stats';
  if (has(/logo|client|parceir|proof|marca/)) return 'proof';
  if (has(/cta|comecar|começar|final/)) return 'cta';
  if (has(/hero|inicio|início|topo|banner/) || sec.querySelector('h1')) return 'hero';
  if (has(/feat|recurso|benef|vantag/)) return 'features';
  return null;
}

/** All the page's CSS, so saved sections render right inside gallery thumbnails. */
export function pageCssText(): string {
  const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')).map((l) => `<link rel="stylesheet" href="${l.href}">`);
  const styles = Array.from(document.querySelectorAll('style')).filter((s) => !s.closest('[data-es-internal]') && !s.hasAttribute('data-es-internal')).map((s) => `<style>${s.textContent}</style>`);
  return [...links, ...styles].join('');
}

// ── Preview a section in place (no history until approved) ──
let preview: { node: HTMLElement; original: HTMLElement | null; parent: Element; before: string } | null = null;

export function previewSection(html: string, selected: HTMLElement | null, mode: 'after' | 'replace'): HTMLElement {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  const node = tpl.content.firstElementChild as HTMLElement;
  if (preview) {
    preview.node.replaceWith(node);
    preview.node = node;
  } else {
    const top = topSectionOf(selected);
    const parent = top?.parentElement || document.querySelector('main') || document.body;
    const before = parent.innerHTML;
    if (top && mode === 'replace') top.replaceWith(node);
    else if (top) top.after(node);
    else parent.appendChild(node);
    preview = { node, original: top && mode === 'replace' ? top : null, parent, before };
  }
  idOf(node);
  return node;
}

export function endPreview(commit: boolean): HTMLElement | null {
  if (!preview) return null;
  const p = preview;
  preview = null;
  if (commit) {
    domRecord(p.parent, p.before);
    return p.node;
  }
  if (p.original) p.node.replaceWith(p.original);
  else p.node.remove();
  return p.original;
}

export function isPreviewing() {
  return !!preview;
}
