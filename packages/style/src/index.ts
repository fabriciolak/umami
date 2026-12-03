/**
 * Compilador de estilo: SiteDocument → CSS.
 *
 * - Tokens viram variáveis CSS em :root (`--color-primary`, `--space-md`...).
 * - Estilos de tipo de texto (`textStyle`) viram variáveis por estilo, com tamanho próprio no celular.
 * - Cada nó com estilo vira uma classe `.n-<id>`; `tablet` e `mobile` viram media queries; `hover` vira :hover.
 *
 * O editor e a exportação usam exatamente esta saída.
 */
import {
  type SiteDocument,
  type Style,
  type Tokens,
  type Node,
  type NodeId,
  type Size,
  type Background,
  type Shadow,
  isTokenRef,
  subtreeIds,
} from '@sb/schema';

export const BREAKPOINT_MAX = { tablet: 1023, mobile: 767 } as const;
export const VIEWPORT_WIDTH = { base: 1280, tablet: 834, mobile: 390 } as const;

export const nodeClass = (id: NodeId) => `n-${id}`;

export const tokenVar = (ref: string) => {
  const [group, key] = ref.split('.');
  return `var(--${group}-${key})`;
};

// ─── Valores ────────────────────────────────────────────────────────────────

const px = (n: number) => (n === 0 ? '0' : `${n}px`);

function num(v: unknown): string {
  if (isTokenRef(v)) return tokenVar(v.token);
  return px(v as number);
}

function color(v: unknown): string {
  if (isTokenRef(v)) return tokenVar(v.token);
  return String(v);
}

function size(v: Size): string {
  if (typeof v === 'number') return px(v);
  if (v === 'fill') return '100%';
  if (v === 'fit') return 'fit-content';
  return v;
}

function shadows(list: Shadow[]): string {
  return list.map((s) => `${px(s.x)} ${px(s.y)} ${px(s.blur)}${s.spread ? ` ${px(s.spread)}` : ''} ${s.color}`).join(', ');
}

const cssUrl = (u: string) => `url("${u.replace(/["\\\n]/g, '')}")`;

function background(b: Background): Record<string, string> {
  switch (b.kind) {
    case 'color':
      return { background: color(b.color) };
    case 'gradient':
      return {
        background: `linear-gradient(${b.angle}deg, ${b.stops.map((s) => `${color(s.color)} ${s.at}%`).join(', ')})`,
      };
    case 'image': {
      const layers = [cssUrl(b.src)];
      if (b.overlay) layers.unshift(`linear-gradient(${color(b.overlay)}, ${color(b.overlay)})`);
      return { background: `${layers.join(', ')} center / ${b.fit ?? 'cover'} no-repeat` };
    }
  }
}

const FLEX_ALIGN = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch' } as const;
const FLEX_JUSTIFY = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
} as const;

// ─── Style → declarações ────────────────────────────────────────────────────

/** Converte um objeto Style em declarações CSS. Pura; não sabe nada de nós. */
export function styleToDeclarations(s: Style): Record<string, string> {
  const d: Record<string, string> = {};

  if (s.background) Object.assign(d, background(s.background));
  if (s.radius !== undefined) {
    d['border-radius'] = Array.isArray(s.radius) ? s.radius.map(px).join(' ') : num(s.radius);
  }
  if (s.border) d.border = `${px(s.border.width)} ${s.border.style} ${color(s.border.color)}`;
  if (s.shadow) d['box-shadow'] = isTokenRef(s.shadow) ? tokenVar(s.shadow.token) : shadows(s.shadow);
  if (s.opacity !== undefined) d.opacity = String(s.opacity);

  if (s.display) d.display = s.display;
  if (s.direction) d['flex-direction'] = s.direction;
  if (s.wrap !== undefined) d['flex-wrap'] = s.wrap ? 'wrap' : 'nowrap';
  if (s.gap !== undefined) d.gap = num(s.gap);
  if (s.padding !== undefined) d.padding = Array.isArray(s.padding) ? s.padding.map(num).join(' ') : num(s.padding);
  if (s.align) d['align-items'] = FLEX_ALIGN[s.align];
  if (s.justify) d['justify-content'] = FLEX_JUSTIFY[s.justify];
  if (s.alignSelf) {
    d['align-self'] = FLEX_ALIGN[s.alignSelf];
    // Centralizar um bloco com largura máxima também precisa de margem automática
    // quando o pai não é flex.
    if (s.alignSelf === 'center') d['margin-inline'] = 'auto';
  }
  if (s.columns !== undefined) d['grid-template-columns'] = `repeat(${s.columns}, minmax(0, 1fr))`;
  if (s.width !== undefined) d.width = size(s.width);
  if (s.height !== undefined) d.height = size(s.height);
  if (s.maxWidth !== undefined) d['max-width'] = size(s.maxWidth);
  if (s.minHeight !== undefined) d['min-height'] = size(s.minHeight);
  if (s.aspect) d['aspect-ratio'] = s.aspect.replace('/', ' / ');

  if (s.position) d.position = s.position;
  for (const side of ['top', 'right', 'bottom', 'left'] as const) {
    const v = s[side];
    if (v !== undefined) d[side] = typeof v === 'number' ? px(v) : v;
  }
  if (s.zIndex !== undefined) d['z-index'] = String(s.zIndex);

  if (s.textStyle) {
    const k = s.textStyle;
    d['font-family'] = `var(--type-${k}-font)`;
    d['font-size'] = `var(--type-${k}-size)`;
    d['font-weight'] = `var(--type-${k}-weight)`;
    d['line-height'] = `var(--type-${k}-line)`;
    d['letter-spacing'] = `var(--type-${k}-tracking)`;
    d['text-transform'] = `var(--type-${k}-case)`;
  }
  if (s.fontSize !== undefined) d['font-size'] = num(s.fontSize);
  if (s.fontWeight !== undefined) d['font-weight'] = String(s.fontWeight);
  if (s.lineHeight !== undefined) d['line-height'] = String(s.lineHeight);
  if (s.letterSpacing !== undefined) d['letter-spacing'] = `${s.letterSpacing}em`;
  if (s.textAlign) d['text-align'] = s.textAlign;
  if (s.color !== undefined) d.color = color(s.color);

  return d;
}

const block = (selector: string, decls: Record<string, string>, indent = '') => {
  const entries = Object.entries(decls);
  if (!entries.length) return '';
  return `${indent}${selector} { ${entries.map(([k, v]) => `${k}: ${v};`).join(' ')} }`;
};

// ─── Tokens ─────────────────────────────────────────────────────────────────

const fontStack = (f: Tokens['font']['heading']) => `"${f.family}", ${f.fallback}`;

export function compileTokens(tokens: Tokens): string {
  const root: Record<string, string> = {};
  const mobile: Record<string, string> = {};

  for (const [k, v] of Object.entries(tokens.color)) root[`--color-${k}`] = v;
  root['--font-heading'] = fontStack(tokens.font.heading);
  root['--font-body'] = fontStack(tokens.font.body);
  for (const [k, v] of Object.entries(tokens.space)) root[`--space-${k}`] = px(v);
  for (const [k, v] of Object.entries(tokens.radius)) root[`--radius-${k}`] = px(v);
  for (const [k, v] of Object.entries(tokens.shadow)) root[`--shadow-${k}`] = v.length ? shadows(v) : 'none';
  for (const [k, t] of Object.entries(tokens.type)) {
    root[`--type-${k}-font`] = `var(--font-${t.font})`;
    root[`--type-${k}-size`] = px(t.size);
    root[`--type-${k}-weight`] = String(t.weight);
    root[`--type-${k}-line`] = String(t.lineHeight);
    root[`--type-${k}-tracking`] = `${t.letterSpacing ?? 0}em`;
    root[`--type-${k}-case`] = t.uppercase ? 'uppercase' : 'none';
    if (t.mobileSize !== undefined) mobile[`--type-${k}-size`] = px(t.mobileSize);
  }

  return [
    block(':root', root),
    Object.keys(mobile).length ? `@media (max-width: ${BREAKPOINT_MAX.mobile}px) {\n${block(':root', mobile, '  ')}\n}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

/** Folha base: reset curto, padrões por tipo de nó e variantes de botão. */
export function baseCss(): string {
  return `
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--color-background); color: var(--color-text); font-family: var(--font-body); font-size: 17px; line-height: 1.6; -webkit-font-smoothing: antialiased; }
h1, h2, h3, h4, p { margin: 0; }
img { display: block; max-width: 100%; }
a { color: inherit; }
.sb-page { display: flex; flex-direction: column; min-height: 100vh; }
.sb-section { position: relative; display: flex; flex-direction: column; overflow: hidden; }
.sb-section > :not(.sb-shape) { position: relative; z-index: 1; }
.sb-stack, .sb-card { display: flex; flex-direction: column; min-width: 0; }
.sb-grid { display: grid; min-width: 0; }
.sb-text { white-space: pre-line; overflow-wrap: break-word; }
.sb-image { width: 100%; height: auto; object-fit: cover; }
.sb-image-placeholder { display: flex; align-items: center; justify-content: center; padding: 24px; text-align: center; background: repeating-linear-gradient(135deg, var(--color-surface) 0 14px, var(--color-border) 14px 15px); color: var(--color-muted); font: 500 13px/1.4 var(--font-body); }
.sb-icon { display: inline-flex; flex: none; }
.sb-shape { position: absolute; pointer-events: none; }
.sb-shape svg { width: 100%; height: 100%; display: block; }
.sb-divider { width: 100%; border: 0; border-top: 1px solid currentColor; margin: 0; opacity: 0.6; }
.sb-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 22px; border-radius: var(--radius-pill, 999px); font: 500 15px/1.2 var(--font-body); text-decoration: none; border: 1px solid transparent; cursor: pointer; transition: background-color .15s ease, color .15s ease, border-color .15s ease; white-space: nowrap; }
.sb-btn--primary { background: var(--color-primary); color: var(--color-onPrimary); }
.sb-btn--primary:hover { filter: brightness(1.08); }
.sb-btn--secondary { background: transparent; color: var(--color-text); border-color: var(--color-text); }
.sb-btn--secondary:hover { background: var(--color-text); color: var(--color-background); }
.sb-btn--ghost { background: transparent; color: var(--color-text); padding-inline: 12px; }
.sb-btn--ghost:hover { background: var(--color-surface); }
`.trim();
}

// ─── Nós ────────────────────────────────────────────────────────────────────

export function compileNode(node: Node): string {
  const sel = `.${nodeClass(node.id)}`;
  const out: string[] = [];
  const { base, tablet, mobile, hover } = node.style;
  out.push(block(sel, styleToDeclarations(base)));
  if (hover) out.push(block(`${sel}:hover`, styleToDeclarations(hover)));
  if (tablet) {
    const b = block(sel, styleToDeclarations(tablet), '  ');
    if (b) out.push(`@media (max-width: ${BREAKPOINT_MAX.tablet}px) {\n${b}\n}`);
  }
  if (mobile) {
    const b = block(sel, styleToDeclarations(mobile), '  ');
    if (b) out.push(`@media (max-width: ${BREAKPOINT_MAX.mobile}px) {\n${b}\n}`);
  }
  return out.filter(Boolean).join('\n');
}

export interface CompileOptions {
  /** Compila só a página indicada (exportação). Sem isso, o site todo (editor). */
  pageId?: NodeId;
  /** Inclui o CSS base. Padrão: true. */
  includeBase?: boolean;
}

export function compileSite(doc: SiteDocument, opts: CompileOptions = {}): string {
  const ids = opts.pageId ? subtreeIds(doc, opts.pageId) : Object.keys(doc.nodes);
  const parts = [compileTokens(doc.tokens)];
  if (opts.includeBase !== false) parts.push(baseCss());
  for (const id of ids) {
    const node = doc.nodes[id];
    if (node && !node.hidden) {
      const css = compileNode(node);
      if (css) parts.push(css);
    }
  }
  return parts.join('\n');
}

/** URL do Google Fonts para as fontes do site, ou null se todas forem do sistema. */
export function googleFontsUrl(tokens: Tokens): string | null {
  const fonts = [tokens.font.heading, tokens.font.body].filter((f) => f.source === 'google');
  if (!fonts.length) return null;
  const byFamily = new Map<string, Set<number>>();
  for (const f of fonts) {
    const set = byFamily.get(f.family) ?? new Set<number>();
    f.weights.forEach((w) => set.add(w));
    byFamily.set(f.family, set);
  }
  const families = [...byFamily].map(
    ([family, weights]) =>
      `family=${encodeURIComponent(family).replace(/%20/g, '+')}:wght@${[...weights].sort((a, b) => a - b).join(';')}`,
  );
  return `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
}

