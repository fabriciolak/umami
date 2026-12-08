// Estados + gatilhos: any element can have "its version in a state" (style, text/inner HTML,
// attributes like src/viewBox), and any element can be the trigger that turns a state on/off
// with a transition (circle from the click, curtain, fade, flip). "Modo escuro" is just a state.
// Runs on the published page (same inlined runtime) and in the editor's Ver mode; the editor
// also uses applyStates() to show/edit a state. Everything it changes goes back on restore.

export const ST_ATTR = 'data-esfx-st'; // {"escuro":{"s":{"color":"#fff"},"h":"…","a":{"src":"lua.png"}}}
export const TG_ATTR = 'data-esfx-tg'; // {"st":"escuro","do":"toggle","fx":"circle","ms":700,"remember":true,"system":true}
export const STATE_HTML_ATTR = 'data-esstate'; // on <html>: the active states, space separated (for custom CSS)

export interface StOverride {
  s?: Record<string, string>;
  h?: string;
  a?: Record<string, string | null>;
}
export type StMap = Record<string, StOverride>;
export type StFx = 'circle' | 'wipe' | 'fade' | 'flip' | 'none';
export interface Trigger {
  st: string;
  do: 'toggle' | 'on' | 'off';
  fx: StFx;
  ms?: number;
  remember?: boolean;
  system?: boolean; // start following the visitor's dark/light setting (only meaningful for a dark state)
}

const parse = <T>(v: string | null): T | null => {
  if (!v) return null;
  try {
    return JSON.parse(v) as T;
  } catch {
    return null;
  }
};
export const readSt = (el: Element): StMap => parse<StMap>(el.getAttribute(ST_ATTR)) || {};
export function readTg(el: Element): Trigger | null {
  const t = parse<Partial<Trigger>>(el.getAttribute(TG_ATTR));
  if (!t || typeof t.st !== 'string' || !t.st) return null;
  return { st: t.st, do: t.do || 'toggle', fx: t.fx || 'circle', ms: t.ms || 700, remember: !!t.remember, system: !!t.system };
}

/** Every state the page knows (from overrides and triggers), in first-seen order. */
export function pageStates(root: ParentNode = document): string[] {
  const out: string[] = [];
  root.querySelectorAll(`[${ST_ATTR}], [${TG_ATTR}]`).forEach((el) => {
    Object.keys(readSt(el)).forEach((s) => !out.includes(s) && out.push(s));
    const t = readTg(el);
    if (t && !out.includes(t.st)) out.push(t.st);
  });
  return out;
}

// ── apply / restore (exact: originals are recorded the first time a value is touched) ──
interface Saved {
  hadStyle: boolean;
  s: Record<string, [string, string]>;
  h?: string;
  a: Record<string, string | null>;
}
const saved = new Map<Element, Saved>();
let active: string[] = [];

export const activeStates = () => [...active];

function record(el: HTMLElement): Saved {
  let sv = saved.get(el);
  if (!sv) {
    sv = { hadStyle: el.hasAttribute('style'), s: {}, a: {} };
    saved.set(el, sv);
  }
  return sv;
}

/** Set one style as the state's value (records the original first). Used by the editor preview too. */
export function overrideStyle(el: HTMLElement, prop: string, value: string) {
  const sv = record(el);
  if (!(prop in sv.s)) sv.s[prop] = [el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)];
  if (value) el.style.setProperty(prop, value, 'important');
  else {
    const [v, p] = sv.s[prop];
    v ? el.style.setProperty(prop, v, p) : el.style.removeProperty(prop);
  }
}

export function restoreEl(el: Element) {
  const sv = saved.get(el);
  if (!sv) return;
  saved.delete(el);
  const h = el as HTMLElement;
  if (sv.h !== undefined) h.innerHTML = sv.h;
  for (const [k, v] of Object.entries(sv.a)) v === null ? h.removeAttribute(k) : h.setAttribute(k, v);
  for (const [k, [v, p]] of Object.entries(sv.s)) v ? h.style.setProperty(k, v, p) : h.style.removeProperty(k);
  // an empty style="" left behind (also when an effect touched the same element meanwhile) goes away
  if (h.getAttribute('style') === '' || (!sv.hadStyle && !h.style.length)) h.removeAttribute('style');
}

export function applyEl(el: HTMLElement, states = active) {
  restoreEl(el);
  const map = readSt(el);
  const ovs = states.map((s) => map[s]).filter(Boolean) as StOverride[];
  if (!ovs.length) return;
  const sv = record(el);
  for (const ov of ovs) {
    if (typeof ov.h === 'string') {
      if (sv.h === undefined) sv.h = el.innerHTML;
      el.innerHTML = ov.h;
    }
    for (const [k, v] of Object.entries(ov.a || {})) {
      if (!(k in sv.a)) sv.a[k] = el.getAttribute(k);
      v === null ? el.removeAttribute(k) : el.setAttribute(k, v);
    }
    for (const [k, v] of Object.entries(ov.s || {})) overrideStyle(el, k, v);
  }
}

/** Turn exactly these states on (everything else off). */
export function applyStates(states: string[]) {
  [...saved.keys()].forEach(restoreEl);
  active = [...new Set(states)];
  document.querySelectorAll<HTMLElement>(`[${ST_ATTR}]`).forEach((el) => active.length && applyEl(el));
  if (active.length) document.documentElement.setAttribute(STATE_HTML_ATTR, active.join(' '));
  else document.documentElement.removeAttribute(STATE_HTML_ATTR);
}
export const restoreAll = () => applyStates([]);

// ── transitions ──
let vtStyle: HTMLStyleElement | null = null;
export function transition(kind: StFx, x: number, y: number, ms: number, change: () => void) {
  const d = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (kind === 'none' || reduce || !d.startViewTransition) return change();
  if (!vtStyle) {
    vtStyle = document.createElement('style');
    vtStyle.setAttribute('data-esfx-rt', 'states');
    document.head.appendChild(vtStyle);
  }
  vtStyle.textContent =
    kind === 'fade'
      ? `::view-transition-old(root),::view-transition-new(root){animation-duration:${ms}ms}`
      : `::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}::view-transition-new(root){z-index:2}`;
  let vt: { ready: Promise<void> };
  try {
    vt = d.startViewTransition(change);
  } catch {
    return change();
  }
  if (kind === 'fade') return;
  vt.ready
    .then(() => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const r = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
      const kf =
        kind === 'circle'
          ? [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }]
          : kind === 'wipe'
            ? [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }]
            : [{ transform: 'perspective(1400px) rotateY(-90deg)', opacity: 0.4 }, { transform: 'perspective(1400px) rotateY(0deg)', opacity: 1 }];
      document.documentElement.animate(kf, { duration: ms, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' } as KeyframeAnimationOptions);
    })
    .catch(() => {});
}

// ── runtime: triggers on the live page ──
const storeKey = () => `esfx-states:${location.pathname}`;
const canStore = () => !(window as Window & { __esCanvas?: boolean }).__esCanvas; // never remember inside the editor

export function startStates(): () => void {
  const triggers = Array.from(document.querySelectorAll<HTMLElement>(`[${TG_ATTR}]`));
  if (!triggers.length && !document.querySelector(`[${ST_ATTR}]`)) return () => {};
  const cfg = new Map<string, Trigger>();
  triggers.forEach((t) => {
    const g = readTg(t);
    if (g && !cfg.has(g.st)) cfg.set(g.st, g);
  });
  // where we start: what the visitor chose last time, else their system setting
  let start: string[] = [];
  let remembered: string[] | null = null;
  try {
    remembered = canStore() ? (JSON.parse(localStorage.getItem(storeKey()) || 'null') as string[] | null) : null;
  } catch {}
  for (const [st, g] of cfg) {
    if (g.remember && remembered) {
      if (remembered.includes(st)) start.push(st);
    } else if (g.system && typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches) start.push(st);
  }
  applyStates(start);
  const css = document.createElement('style');
  css.setAttribute('data-esfx-rt', 'states');
  css.textContent = `[${TG_ATTR}]{cursor:pointer}`;
  document.head.appendChild(css);
  const offs: (() => void)[] = [];
  for (const t of triggers) {
    const g = readTg(t);
    if (!g) continue;
    const onClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const on = active.includes(g.st);
      const want = g.do === 'on' ? true : g.do === 'off' ? false : !on;
      if (want === on) return;
      const next = want ? [...active, g.st] : active.filter((s) => s !== g.st);
      const r = t.getBoundingClientRect();
      const x = e.clientX || r.left + r.width / 2;
      const y = e.clientY || r.top + r.height / 2;
      transition(g.fx, x, y, g.ms || 700, () => applyStates(next));
      if (canStore() && [...cfg.values()].some((c) => c.remember)) {
        try {
          localStorage.setItem(storeKey(), JSON.stringify(next.filter((s) => cfg.get(s)?.remember)));
        } catch {}
      }
    };
    const onKey = (e: KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && onClick(e as unknown as MouseEvent);
    t.addEventListener('click', onClick);
    t.addEventListener('keydown', onKey);
    const hadRole = t.getAttribute('role');
    const hadTab = t.getAttribute('tabindex');
    if (!/^(A|BUTTON)$/.test(t.tagName)) {
      if (hadRole === null) t.setAttribute('role', 'button');
      if (hadTab === null) t.setAttribute('tabindex', '0');
    }
    offs.push(() => {
      t.removeEventListener('click', onClick);
      t.removeEventListener('keydown', onKey);
      if (hadRole === null) t.removeAttribute('role');
      if (hadTab === null) t.removeAttribute('tabindex');
    });
  }
  return () => {
    offs.forEach((f) => f());
    css.remove();
    vtStyle?.remove();
    vtStyle = null;
    restoreAll();
  };
}

// ── "modo escuro automático": a dark version of every colour, kept per element ──
function parseRgb(c: string): [number, number, number, number] | null {
  const m = c.match(/[\d.]+/g);
  if (!m || m.length < 3) return null;
  return [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1];
}
function toHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
const hsl = (h: number, s: number, l: number, a: number) =>
  `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%${a < 1 ? ` / ${a}` : ''})`;
/** A strong colour (button, badge): stays the same in the dark version, and so does the text on it. */
export function isAccent(c: string): boolean {
  const p = parseRgb(c);
  if (!p || p[3] === 0) return false;
  const [, s, l] = toHsl(p[0], p[1], p[2]);
  return s > 0.3 && l > 0.2 && l < 0.8;
}
/** Light ↔ dark for one colour: keeps the hue; strong accents (buttons) stay almost the same. */
export function invertColor(c: string, role: 'bg' | 'fg' | 'line'): string | null {
  const p = parseRgb(c);
  if (!p || p[3] === 0) return null;
  const [h, s, l] = toHsl(p[0], p[1], p[2]);
  if (isAccent(c)) return null; // a real accent colour (buttons, badges): leave it
  let nl = 1 - l;
  if (role === 'bg') nl = 0.07 + nl * 0.86; // never pure black
  const ns = role === 'bg' ? Math.min(s, 0.18) : Math.min(s, 0.5); // dark backgrounds read better almost grey
  if (role === 'fg') nl = 0.1 + nl * 0.84;
  if (role === 'line') nl = 0.15 + nl * 0.7;
  return hsl(h, ns, nl, p[3]);
}
