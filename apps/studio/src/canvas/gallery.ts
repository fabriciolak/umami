// "Minha galeria": packs a piece of the page (section, card, button, group) into ONE self-contained
// HTML string — the CSS rules it uses go inside it, rewritten to match only inside it (never leak into the
// page that receives it, plus the font links and the page variables it reads. Effects/motion travel
// as data-esfx-* attributes. Also "estilo + efeitos" presets (no HTML) applied to any element.
import { INTERNAL_ATTR, kindOf, labelOf } from './dom';
import { attrSet, grouped, styleBegin, styleCommit } from './history';
import { applyClip, readDecor } from './decor';
import { MOTION_ATTR } from '../fx/motion';
import { EFFECT_ATTR } from '../fx/effects';
import type { FxPreset } from '../shared/protocol';

export const PCG_ATTR = 'data-esg';

const VOID = new Set(['IMG', 'INPUT', 'HR', 'BR', 'VIDEO', 'IFRAME', 'CANVAS']);
// test-only: strip states/pseudo-elements so ".card:hover::after" is tested as ".card"
const PSEUDO = /::?(before|after|hover|focus|focus-visible|focus-within|active|visited|link|placeholder|selection|marker|first-letter|first-line|backdrop|checked|disabled|-webkit-[\w-]+|-moz-[\w-]+)(\([^)]*\))?/g;

// a pseudo-element can't go inside :is(), so it stays at the end
const PE = /(::?(?:before|after|first-line|first-letter|marker|placeholder|selection|backdrop|file-selector-button|-webkit-[\w-]+|-moz-[\w-]+)(?:\([^)]*\))?)$/;
const splitTop = (list: string) => list.split(/,(?![^(]*\))/).map((x) => x.trim()).filter(Boolean);
/**
 * ".card h3" → ":where([data-esg=u],[data-esg=u] *):is(.card h3)": matches only inside the copy
 * (root included), ancestors may be the root itself, and the specificity stays the original one.
 */
function scopeSelector(list: string, scope: string): string {
  return splitTop(list)
    .map((sel) => {
      const m = sel.match(PE);
      const pe = m ? m[1] : '';
      const base = (m ? sel.slice(0, -pe.length) : sel).trim() || '*';
      return `${scope}:is(${base})${pe}`;
    })
    .join(',');
}

function matchesSubtree(roots: Element[], selectorText: string): boolean {
  for (const raw of selectorText.split(/,(?![^(]*\))/)) {
    const sel = raw.replace(PSEUDO, '').trim() || '*';
    if (sel === '*') return true; // resets like *{box-sizing}: inside @scope they only touch the copy
    if (/^(html|body|:root)$/.test(sel)) continue; // page-level: carried as the inherited base instead
    try {
      if (roots.some((r) => r.matches(sel) || r.querySelector(sel))) return true;
    } catch {}
  }
  return false;
}

/** The page's CSS that touches these elements, as text: scoped rules + global @font-face/@keyframes. */
function collectCss(roots: Element[], scope: string): { scoped: string; global: string; vars: Set<string> } {
  const scoped: string[] = [];
  const global: string[] = [];
  const animNames = new Set<string>();
  const vars = new Set<string>();
  const walk = (rules: CSSRuleList, out: string[]) => {
    for (const r of Array.from(rules)) {
      if (r instanceof CSSStyleRule) {
        if (matchesSubtree(roots, r.selectorText)) {
          out.push(`${scopeSelector(r.selectorText, scope)}{${r.style.cssText}}`);
          const an = r.style.getPropertyValue('animation-name') || r.style.getPropertyValue('animation');
          an.split(/[\s,]+/).forEach((n) => n && animNames.add(n));
        }
      } else if (r instanceof CSSMediaRule || r instanceof CSSSupportsRule || (typeof CSSContainerRule !== 'undefined' && r instanceof CSSContainerRule)) {
        const inner: string[] = [];
        walk(r.cssRules, inner);
        if (inner.length) {
          const head = r instanceof CSSMediaRule ? `@media ${r.conditionText}` : r instanceof CSSSupportsRule ? `@supports ${r.conditionText}` : `@container ${(r as CSSContainerRule).conditionText}`;
          out.push(`${head}{${inner.join('')}}`);
        }
      } else if (r instanceof CSSFontFaceRule) global.push(r.cssText);
      else if (r instanceof CSSKeyframesRule) global.push('\u0000' + r.name + '\u0000' + r.cssText);
      else if ('cssRules' in r && (r as CSSGroupingRule).cssRules) walk((r as CSSGroupingRule).cssRules, out); // @layer etc.
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    const owner = sheet.ownerNode as Element | null;
    if (owner && (owner.closest?.(`[${INTERNAL_ATTR}]`) || owner.hasAttribute?.('data-esfx-rt'))) continue;
    if (owner && roots.some((r) => r.contains(owner))) continue; // already inside the copy
    try {
      walk(sheet.cssRules, scoped);
    } catch {} // cross-origin sheet (fonts): carried by its <link> instead
  }
  // computed animation names too (set by classes we already captured)
  for (const r of roots) for (const el of [r, ...Array.from(r.querySelectorAll('*'))]) {
    const n = getComputedStyle(el).animationName;
    if (n && n !== 'none') n.split(/,\s*/).forEach((x) => animNames.add(x));
  }
  const keep = global
    .filter((g) => !g.startsWith('\u0000') || animNames.has(g.split('\u0000')[1]))
    .map((g) => (g.startsWith('\u0000') ? g.split('\u0000')[2] : g));
  const text = scoped.join('\n') + roots.map((r) => r.outerHTML).join('');
  for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g)) vars.add(m[1]);
  return { scoped: scoped.join('\n'), global: keep.join('\n'), vars };
}

function cleanTree(el: Element) {
  el.querySelectorAll(`[${INTERNAL_ATTR}], [data-esfx-rt]`).forEach((n) => n.remove());
  [el, ...Array.from(el.querySelectorAll('*'))].forEach((n) =>
    Array.from(n.attributes).forEach((a) => {
      if (a.name.startsWith('data-es-') || a.name === 'contenteditable' || a.name === PCG_ATTR) n.removeAttribute(a.name);
    })
  );
}

/** One self-contained HTML string for these elements (works pasted into any page). */
export function packElements(els: HTMLElement[], bakeFallback: (el: HTMLElement) => string): string {
  const roots = els.filter((e) => e !== document.body);
  if (!roots.length) return '';
  if (roots.length === 1 && VOID.has(roots[0].tagName)) return bakeFallback(roots[0]);
  const uid = 'g' + Math.random().toString(36).slice(2, 8);
  const root = `[${PCG_ATTR}="${uid}"]`;
  const { scoped, global, vars } = collectCss(roots, `:where(${root},${root} *)`);
  // the look it inherits from the page (font, colour) and the page variables it reads
  const cs = getComputedStyle(roots[0]);
  const base = [`color:${cs.color}`, `font-family:${cs.fontFamily}`, `line-height:${cs.lineHeight}`, `letter-spacing:${cs.letterSpacing}`];
  for (const v of vars) {
    const val = cs.getPropertyValue(v).trim();
    if (val) base.push(`${v}:${val}`);
  }
  const fonts = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href*="fonts.googleapis.com"]'))
    .map((l) => `<link rel="stylesheet" href="${l.href.replace(/"/g, '&quot;')}">`)
    .join('');
  // base first (same specificity as a class), so the copied rules after it win
  const style = `<style>${global}\n${root}{${base.join(';')}}\n${scoped}</style>`.replace(/<\/style/gi, '<\\/style');
  return roots
    .map((r) => {
      const c = r.cloneNode(true) as HTMLElement;
      cleanTree(c);
      if (VOID.has(c.tagName)) return bakeFallback(r);
      c.setAttribute(PCG_ATTR, uid);
      c.insertAdjacentHTML('afterbegin', fonts + style);
      return c.outerHTML;
    })
    .join('\n');
}

export function nameFor(els: HTMLElement[]): string {
  if (els.length > 1) return `Grupo de ${els.length}`;
  return labelOf(els[0]).replace(/^Seção( pronta)? · /, '');
}
export const kindFor = (els: HTMLElement[]): 'section' | 'block' => (els.length === 1 && kindOf(els[0]) === 'section' ? 'section' : 'block');

// ── estilo + efeitos (no HTML) ──
const STYLE_PROPS = [
  'background-color', 'background-image', 'background-size', 'background-position', 'color',
  'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
  'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
  'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius',
  'box-shadow', 'opacity', 'filter', 'backdrop-filter', 'font-family', 'font-weight', 'letter-spacing', 'text-transform',
];

export function fxPreset(el: HTMLElement): FxPreset {
  let clip: FxPreset['clip'] = null;
  try {
    const d = readDecor(el);
    if (d.clip || d.fade) clip = { clip: d.clip, fade: d.fade, scope: d.scope };
  } catch {}
  const cs = getComputedStyle(el);
  const style: Record<string, string> = {};
  for (const p of STYLE_PROPS) style[p] = cs.getPropertyValue(p);
  return { motion: el.getAttribute(MOTION_ATTR), effects: el.getAttribute(EFFECT_ATTR), clip, style };
}

export function applyFxPreset(targets: HTMLElement[], f: FxPreset, withStyle = true): number {
  const ok = targets.filter((t) => t !== document.body && t.isConnected);
  if (!ok.length) return 0;
  grouped(() => {
    for (const t of ok) {
      attrSet(t, MOTION_ATTR, f.motion);
      attrSet(t, EFFECT_ATTR, f.effects);
      if (withStyle && f.style) {
        styleBegin(t, Object.keys(f.style));
        for (const [k, v] of Object.entries(f.style)) if (v) t.style.setProperty(k, v);
        styleCommit(t);
      }
    }
    if (f.clip) for (const t of ok) applyClip(t, f.clip.clip, f.clip.fade, 'commit', f.clip.scope);
  });
  return ok.length;
}
