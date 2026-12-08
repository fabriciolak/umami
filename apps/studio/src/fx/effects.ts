// Estúdio effects: professional, named effects for a whole section, a block or a text.
// Runs in the published page (inlined on save) and in the editor's "Ver" / "Testar".
// No libraries. Every effect returns its cleanup through ctx, and every style it touches is
// restored on stop, so saving never captures a running effect.
//
// Names and choices follow motion-prompt (LP / LP2 / LP3 / motion packs, MIT) and MagicUI (MIT).

export const EFFECT_ATTR = 'data-esfx-effect';
export const RT_ATTR = 'data-esfx-rt';

export type EffectCat = 'secao' | 'bloco' | 'texto' | 'palco';
export type ParamDef =
  | { k: string; label: string; type: 'range'; min: number; max: number; step?: number; unit?: string; def: number }
  | { k: string; label: string; type: 'select'; options: { v: string; label: string }[]; def: string }
  | { k: string; label: string; type: 'color'; def: string }
  | { k: string; label: string; type: 'text'; def: string; hint?: string }
  | { k: string; label: string; type: 'toggle'; def: boolean }
  /** upload + conversion on the local server; the value is the base path (base.mp4, base-m.mp4, base.jpg, base-m.jpg) */
  | { k: string; label: string; type: 'video'; def: string };
export type Opts = Record<string, string | number | boolean>;
export interface EffectUse {
  id: string;
  o: Opts;
}

export interface Ctx {
  test: boolean;
  reduce: boolean;
  /** called every frame while the page scrolls/resizes (and every frame in test mode) */
  onFrame(fn: () => void): void;
  /** 0 when the element's top meets the bottom of the screen, 1 when its bottom leaves the top */
  progress(el: Element): number;
  /** set inline styles now, put the originals back on cleanup */
  css(el: HTMLElement, styles: Record<string, string>): void;
  /** runtime-owned node (removed on cleanup, never saved) */
  node<K extends keyof HTMLElementTagNameMap>(tag: K, parent: Element, style?: string, before?: Node | null): HTMLElementTagNameMap[K];
  on<K extends keyof HTMLElementEventMap>(t: EventTarget, type: K, fn: (e: HTMLElementEventMap[K]) => void, opts?: AddEventListenerOptions): void;
  /** run once when the element comes into view (immediately in test mode) */
  enter(el: Element, fn: () => void): void;
  /** run a loop only while the element is on screen */
  loop(el: Element, fn: (t: number) => void): void;
  cleanup(fn: () => void): void;
  accent: string;
}

export interface EffectDef {
  id: string;
  cat: EffectCat;
  name: string;
  desc: string;
  params: ParamDef[];
  run(el: HTMLElement, o: Opts, ctx: Ctx): void;
}

// ── helpers ──
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const num = (v: unknown, d: number) => (typeof v === 'number' ? v : parseFloat(String(v)) || d);
const str = (v: unknown, d: string) => (typeof v === 'string' && v ? v : d);
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);

/** Split text into spans (words or letters); the caller's cleanup restores innerHTML. */
function splitText(el: HTMLElement, ctx: Ctx, mode: 'words' | 'letters', wrap = false): HTMLElement[] {
  const html = el.innerHTML;
  ctx.cleanup(() => (el.innerHTML = html));
  const out: HTMLElement[] = [];
  const texts: Text[] = [];
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent?.trim()) texts.push(n as Text);
  for (const t of texts) {
    const frag = document.createDocumentFragment();
    const words = (t.textContent || '').split(/(\s+)/);
    for (const word of words) {
      if (!word) continue;
      if (/^\s+$/.test(word)) {
        frag.appendChild(document.createTextNode(word));
        continue;
      }
      const pieces = mode === 'words' ? [word] : Array.from(word);
      const wordBox = document.createElement('span');
      wordBox.setAttribute(RT_ATTR, 'split');
      wordBox.style.cssText = 'display:inline-block;white-space:nowrap';
      for (const p of pieces) {
        const s = document.createElement('span');
        s.setAttribute(RT_ATTR, 'split');
        s.style.display = 'inline-block';
        s.textContent = p;
        if (wrap) {
          const m = document.createElement('span');
          m.setAttribute(RT_ATTR, 'split');
          m.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em';
          m.appendChild(s);
          wordBox.appendChild(m);
        } else wordBox.appendChild(s);
        out.push(s);
      }
      frag.appendChild(mode === 'words' && !wrap ? (wordBox.firstChild as HTMLElement) : wordBox);
    }
    t.replaceWith(frag);
  }
  return out;
}

/** Sticky needs every ancestor to stop being a scroll container; overflow:clip looks the same. */
function unclipAncestors(el: HTMLElement, ctx: Ctx) {
  for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
    const cs = getComputedStyle(p);
    const s: Record<string, string> = {};
    if (cs.overflowX === 'hidden' || cs.overflowX === 'auto' || cs.overflowX === 'scroll') s['overflow-x'] = 'clip';
    if (cs.overflowY === 'hidden' || cs.overflowY === 'auto' || cs.overflowY === 'scroll') s['overflow-y'] = 'clip';
    if (Object.keys(s).length) ctx.css(p, s);
  }
}

function pointer(el: HTMLElement, ctx: Ctx, fn: (x: number, y: number, inside: boolean) => void, range = 0) {
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    const inside = e.clientX >= r.left - range && e.clientX <= r.right + range && e.clientY >= r.top - range && e.clientY <= r.bottom + range;
    fn((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, inside);
  };
  ctx.on(window, 'pointermove', move as (e: Event) => void as never, { passive: true });
  ctx.on(document.documentElement, 'pointerleave', (() => fn(0.5, 0.5, false)) as never);
}

const firstImg = (el: HTMLElement): HTMLImageElement | null => (el.tagName === 'IMG' ? (el as HTMLImageElement) : el.querySelector('img'));

function rgbaOf(c: string, a: number) {
  const probe = document.createElement('span');
  probe.style.color = c;
  document.body.appendChild(probe);
  const v = getComputedStyle(probe).color;
  probe.remove();
  const m = v.match(/[\d.]+/g) || ['0', '0', '0'];
  return `rgba(${m[0]},${m[1]},${m[2]},${a})`;
}

// small 2D value noise, for contour lines and the living gradient
function noise2(x: number, y: number) {
  const h = (i: number, j: number) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = x - i;
  const fy = y - j;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v);
}

/** A canvas that fills the element (behind its content) at device resolution. */
function backCanvas(el: HTMLElement, ctx: Ctx, front = false) {
  if (getComputedStyle(el).position === 'static') ctx.css(el, { position: 'relative' });
  if (!front) ctx.css(el, { isolation: 'isolate' });
  const c = ctx.node('canvas', el, `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:${front ? 3 : -1};display:block`, front ? null : el.firstChild);
  const g = c.getContext('2d')!;
  const fit = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.max(1, Math.round(el.clientWidth * dpr));
    c.height = Math.max(1, Math.round(el.clientHeight * dpr));
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  fit();
  ctx.on(window, 'resize', fit as never);
  return { c, g, w: () => el.clientWidth, h: () => el.clientHeight };
}

const SCRAMBLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=?';

// ── the library ──
export const EFFECTS: EffectDef[] = [
  // ═════════ TEXTO ═════════
  {
    id: 'text-scroll-reveal',
    cat: 'texto',
    name: 'Texto acende ao rolar',
    desc: 'As palavras começam apagadas e vão ganhando cor conforme a pessoa rola, como se lesse junto.',
    params: [
      { k: 'dim', label: 'Apagado', type: 'range', min: 5, max: 60, unit: '%', def: 18 },
      { k: 'by', label: 'Por', type: 'select', options: [{ v: 'words', label: 'Palavra' }, { v: 'letters', label: 'Letra' }], def: 'words' },
    ],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const parts = splitText(el, ctx, str(o.by, 'words') as 'words');
      const dim = num(o.dim, 18) / 100;
      ctx.onFrame(() => {
        const p = clamp((ctx.progress(el) - 0.15) / 0.45);
        const lit = p * parts.length;
        parts.forEach((s, i) => (s.style.opacity = String(lerp(dim, 1, clamp(lit - i)))));
      });
    },
  },
  {
    id: 'text-mask-up',
    cat: 'texto',
    name: 'Sobe de trás de uma borda',
    desc: 'Cada palavra surge de baixo de uma linha invisível, uma depois da outra. Clássico de site premiado.',
    params: [
      { k: 'by', label: 'Por', type: 'select', options: [{ v: 'words', label: 'Palavra' }, { v: 'letters', label: 'Letra' }], def: 'words' },
      { k: 'dur', label: 'Duração', type: 'range', min: 300, max: 2000, step: 50, unit: 'ms', def: 900 },
      { k: 'stagger', label: 'Intervalo', type: 'range', min: 10, max: 200, step: 5, unit: 'ms', def: 60 },
    ],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const parts = splitText(el, ctx, str(o.by, 'words') as 'words', true);
      const anims = parts.map((s, i) =>
        s.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], { duration: num(o.dur, 900), delay: i * num(o.stagger, 60), easing: EASE, fill: 'both' })
      );
      anims.forEach((a) => a.pause());
      ctx.cleanup(() => anims.forEach((a) => a.cancel()));
      ctx.enter(el, () => anims.forEach((a) => a.play()));
    },
  },
  {
    id: 'text-blur-in',
    cat: 'texto',
    name: 'Desfocado para nítido',
    desc: 'As palavras chegam desfocadas e ficam nítidas em sequência, no estilo das páginas da Apple.',
    params: [
      { k: 'dur', label: 'Duração', type: 'range', min: 300, max: 2000, step: 50, unit: 'ms', def: 1000 },
      { k: 'stagger', label: 'Intervalo', type: 'range', min: 10, max: 250, step: 5, unit: 'ms', def: 70 },
    ],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const parts = splitText(el, ctx, 'words');
      const anims = parts.map((s, i) =>
        s.animate(
          [{ opacity: 0, filter: 'blur(12px)', transform: 'translateY(8px)' }, { opacity: 1, filter: 'blur(0px)', transform: 'none' }],
          { duration: num(o.dur, 1000), delay: i * num(o.stagger, 70), easing: EASE, fill: 'both' }
        )
      );
      anims.forEach((a) => a.pause());
      ctx.cleanup(() => anims.forEach((a) => a.cancel()));
      ctx.enter(el, () => anims.forEach((a) => a.play()));
    },
  },
  {
    id: 'text-scramble',
    cat: 'texto',
    name: 'Letras embaralham e assentam',
    desc: 'As letras sorteiam caracteres e vão se fixando da esquerda para a direita. Bom em títulos curtos e rótulos.',
    params: [
      { k: 'dur', label: 'Duração', type: 'range', min: 400, max: 3000, step: 50, unit: 'ms', def: 1200 },
      { k: 'hover', label: 'De novo ao passar o mouse', type: 'toggle', def: true },
    ],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const nodes: { n: Text; t: string }[] = [];
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent?.trim()) nodes.push({ n: n as Text, t: n.textContent || '' });
      ctx.cleanup(() => nodes.forEach(({ n, t }) => (n.textContent = t)));
      const total = nodes.reduce((a, b) => a + b.t.length, 0) || 1;
      let raf = 0;
      const play = () => {
        cancelAnimationFrame(raf);
        const t0 = performance.now();
        const dur = num(o.dur, 1200);
        const tick = () => {
          const k = clamp((performance.now() - t0) / dur);
          let idx = 0;
          for (const { n, t } of nodes) {
            let s = '';
            for (const ch of t) {
              const settled = idx / total < k * 1.15 - 0.15;
              s += settled || /\s/.test(ch) ? ch : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];
              idx++;
            }
            n.textContent = s;
          }
          if (k < 1) raf = requestAnimationFrame(tick);
          else nodes.forEach(({ n, t }) => (n.textContent = t));
        };
        raf = requestAnimationFrame(tick);
      };
      ctx.cleanup(() => cancelAnimationFrame(raf));
      // keep the box from jumping while letters change width
      const r = el.getBoundingClientRect();
      if (getComputedStyle(el).display !== 'inline') ctx.css(el, { 'min-width': `${r.width}px` });
      ctx.enter(el, play);
      if (bool(o.hover, true)) ctx.on(el, 'pointerenter', play as never);
    },
  },
  {
    id: 'text-typewriter',
    cat: 'texto',
    name: 'Máquina de escrever',
    desc: 'O texto aparece letra por letra quando chega na tela. O cursor some quando termina de escrever.',
    params: [
      { k: 'speed', label: 'Velocidade', type: 'range', min: 10, max: 150, unit: 'ms/letra', def: 40 },
      { k: 'caret', label: 'Mostrar cursor', type: 'toggle', def: true },
    ],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const nodes: { n: Text; t: string }[] = [];
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent) nodes.push({ n: n as Text, t: n.textContent });
      ctx.cleanup(() => nodes.forEach(({ n, t }) => (n.textContent = t)));
      const r = el.getBoundingClientRect();
      ctx.css(el, { 'min-height': `${r.height}px` });
      nodes.forEach(({ n }) => (n.textContent = ''));
      const caret = bool(o.caret, true) ? ctx.node('span', el, 'display:inline-block;width:.08em;height:1em;margin-left:.04em;vertical-align:-.12em;background:currentColor') : null;
      let timer = 0;
      ctx.cleanup(() => clearTimeout(timer));
      ctx.enter(el, () => {
        let i = 0;
        let ni = 0;
        const step = () => {
          const cur = nodes[ni];
          if (!cur) {
            caret?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 600, fill: 'forwards' });
            return;
          }
          i++;
          cur.n.textContent = cur.t.slice(0, i);
          if (caret && cur.n.parentNode) cur.n.parentNode.insertBefore(caret, cur.n.nextSibling);
          if (i >= cur.t.length) {
            ni++;
            i = 0;
          }
          timer = window.setTimeout(step, num(o.speed, 40) * (/[.,!?]/.test(cur.t[i - 1] || '') ? 6 : 1));
        };
        step();
      });
    },
  },
  {
    id: 'text-rotate',
    cat: 'texto',
    name: 'Troca de palavras',
    desc: 'O texto vai alternando entre algumas palavras, cada uma subindo no lugar da outra. Use num destaque do título.',
    params: [
      { k: 'words', label: 'Palavras', type: 'text', def: 'rápido, bonito, simples', hint: 'separadas por vírgula; a primeira é o texto atual' },
      { k: 'every', label: 'A cada', type: 'range', min: 1, max: 6, step: 0.5, unit: 's', def: 2.2 },
    ],
    run(el, o, ctx) {
      const original = el.textContent || '';
      const list = [original.trim(), ...str(o.words, '').split(',').map((s) => s.trim()).filter(Boolean)].filter((v, i, a) => a.indexOf(v) === i);
      if (list.length < 2 || ctx.reduce) return;
      const html = el.innerHTML;
      ctx.cleanup(() => (el.innerHTML = html));
      if (getComputedStyle(el).display === 'inline') ctx.css(el, { display: 'inline-block' });
      ctx.css(el, { 'vertical-align': 'bottom', overflow: 'hidden', transition: `width .45s ${EASE}`, 'white-space': 'nowrap', 'padding-bottom': '.08em', 'margin-bottom': '-.08em' });
      el.textContent = '';
      const word = ctx.node('span', el, 'display:inline-block');
      word.textContent = list[0];
      ctx.css(el, { width: `${word.getBoundingClientRect().width}px` });
      const fit = () => {
        el.style.width = `${word.getBoundingClientRect().width}px`;
      };
      let i = 0;
      const id = window.setInterval(() => {
        i = (i + 1) % list.length;
        word.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], { duration: 280, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
          word.textContent = list[i];
          fit();
          word.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 420, easing: EASE, fill: 'forwards' });
        };
      }, num(o.every, 2.2) * 1000);
      ctx.cleanup(() => clearInterval(id));
    },
  },
  {
    id: 'text-count',
    cat: 'texto',
    name: 'Número que conta até o valor',
    desc: 'Os números do texto sobem do zero até o valor quando aparecem. Mantém R$, %, pontos e vírgulas.',
    params: [{ k: 'dur', label: 'Duração', type: 'range', min: 500, max: 4000, step: 100, unit: 'ms', def: 1800 }],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const nodes: { n: Text; t: string }[] = [];
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) if (/\d/.test(n.textContent || '')) nodes.push({ n: n as Text, t: n.textContent || '' });
      if (!nodes.length) return;
      ctx.cleanup(() => nodes.forEach(({ n, t }) => (n.textContent = t)));
      const NUM = /\d{1,3}(?:[.\s]\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?/g;
      const fmt = (src: string, v: number) => {
        const dec = (src.match(/,(\d+)$/) || src.match(/\.(\d{1,2})$/))?.[1]?.length || 0;
        const sepK = /\d[.\s]\d{3}/.test(src) ? (src.match(/\d([.\s])\d{3}/)![1]) : '';
        const decSep = src.includes(',') ? ',' : '.';
        let [i, d] = v.toFixed(dec).split('.');
        if (sepK) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, sepK);
        return d ? i + decSep + d : i;
      };
      const parse = (s: string) => parseFloat(s.replace(/[.\s](?=\d{3})/g, '').replace(',', '.'));
      const set = (k: number) => nodes.forEach(({ n, t }) => (n.textContent = t.replace(NUM, (m) => fmt(m, parse(m) * k))));
      set(0);
      let raf = 0;
      ctx.cleanup(() => cancelAnimationFrame(raf));
      ctx.enter(el, () => {
        const t0 = performance.now();
        const dur = num(o.dur, 1800);
        const tick = () => {
          const k = clamp((performance.now() - t0) / dur);
          set(easeOut(k));
          if (k < 1) raf = requestAnimationFrame(tick);
          else nodes.forEach(({ n, t }) => (n.textContent = t));
        };
        raf = requestAnimationFrame(tick);
      });
    },
  },
  {
    id: 'text-highlight',
    cat: 'texto',
    name: 'Marca-texto que passa',
    desc: 'Um traço de marca-texto é desenhado por trás das palavras quando elas aparecem.',
    params: [
      { k: 'color', label: 'Cor', type: 'color', def: '' },
      { k: 'height', label: 'Altura', type: 'range', min: 15, max: 100, unit: '%', def: 40 },
      { k: 'dur', label: 'Duração', type: 'range', min: 300, max: 2500, step: 50, unit: 'ms', def: 1100 },
    ],
    run(el, o, ctx) {
      const color = o.color ? String(o.color) : rgbaOf(ctx.accent, 0.35);
      const h = num(o.height, 40);
      ctx.css(el, {
        'background-image': `linear-gradient(${color}, ${color})`,
        'background-repeat': 'no-repeat',
        'background-position': '0 88%',
        'background-size': `0% ${h}%`,
        '-webkit-box-decoration-break': 'clone',
        'box-decoration-break': 'clone',
      });
      if (ctx.reduce) {
        el.style.backgroundSize = `100% ${h}%`;
        return;
      }
      const a = el.animate([{ backgroundSize: `0% ${h}%` }, { backgroundSize: `100% ${h}%` }], { duration: num(o.dur, 1100), delay: 150, easing: EASE, fill: 'forwards' });
      a.pause();
      ctx.cleanup(() => a.cancel());
      ctx.enter(el, () => a.play());
    },
  },
  {
    id: 'text-roll',
    cat: 'texto',
    name: 'Letras rolam no hover',
    desc: 'Ao passar o mouse, cada letra rola para cima e volta trocada, em onda. Ótimo em botões e links do menu.',
    params: [{ k: 'stagger', label: 'Intervalo', type: 'range', min: 5, max: 60, unit: 'ms', def: 18 }],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const letters = splitText(el, ctx, 'letters', true);
      letters.forEach((s) => {
        s.style.textShadow = `0 1.1em currentColor`;
      });
      const go = (up: boolean) =>
        letters.forEach((s, i) =>
          s.animate([{ transform: up ? 'translateY(0)' : 'translateY(-1.1em)' }, { transform: up ? 'translateY(-1.1em)' : 'translateY(0)' }], {
            duration: 420,
            delay: i * num(o.stagger, 18),
            easing: EASE,
            fill: 'forwards',
          })
        );
      ctx.on(el, 'pointerenter', (() => go(true)) as never);
      ctx.on(el, 'pointerleave', (() => go(false)) as never);
      if (ctx.test) {
        go(true);
        setTimeout(() => go(false), 1400);
      }
    },
  },
  {
    id: 'text-wave',
    cat: 'texto',
    name: 'Onda nas letras',
    desc: 'As letras sobem e descem uma depois da outra, como uma onda passando.',
    params: [
      { k: 'when', label: 'Quando', type: 'select', options: [{ v: 'hover', label: 'No hover' }, { v: 'loop', label: 'Sempre' }, { v: 'enter', label: 'Ao aparecer' }], def: 'hover' },
      { k: 'height', label: 'Altura', type: 'range', min: 5, max: 60, unit: '%', def: 25 },
    ],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const letters = splitText(el, ctx, 'letters');
      const h = num(o.height, 25);
      const wave = () =>
        letters.forEach((s, i) =>
          s.animate([{ transform: 'translateY(0)' }, { transform: `translateY(-${h}%)`, offset: 0.4 }, { transform: 'translateY(0)' }], { duration: 700, delay: i * 35, easing: 'ease-in-out' })
        );
      const when = str(o.when, 'hover');
      if (when === 'hover') ctx.on(el, 'pointerenter', wave as never);
      if (when === 'enter') ctx.enter(el, wave);
      if (when === 'loop') {
        const id = window.setInterval(wave, 700 + letters.length * 35 + 900);
        ctx.cleanup(() => clearInterval(id));
        ctx.enter(el, wave);
      }
      if (ctx.test && when === 'hover') wave();
    },
  },
  {
    id: 'text-underline',
    cat: 'texto',
    name: 'Sublinhado que cresce',
    desc: 'Um traço cresce da esquerda para a direita embaixo do texto ao passar o mouse. Para links.',
    params: [
      { k: 'thick', label: 'Espessura', type: 'range', min: 1, max: 6, unit: 'px', def: 2 },
      { k: 'color', label: 'Cor', type: 'color', def: '' },
    ],
    run(el, o, ctx) {
      const c = o.color ? String(o.color) : 'currentColor';
      const t = num(o.thick, 2);
      ctx.css(el, {
        'text-decoration': 'none',
        'background-image': `linear-gradient(${c}, ${c})`,
        'background-repeat': 'no-repeat',
        'background-position': '0 100%',
        'background-size': `0% ${t}px`,
        'padding-bottom': '2px',
        transition: `background-size .45s ${EASE}`,
      });
      ctx.on(el, 'pointerenter', (() => (el.style.backgroundSize = `100% ${t}px`)) as never);
      ctx.on(el, 'pointerleave', (() => (el.style.backgroundSize = `0% ${t}px`)) as never);
      if (ctx.test) {
        el.style.backgroundSize = `100% ${t}px`;
        setTimeout(() => (el.style.backgroundSize = `0% ${t}px`), 1600);
      }
    },
  },

  // ═════════ BLOCO ═════════
  {
    id: 'tilt-glare',
    cat: 'bloco',
    name: 'Inclinar 3D com reflexo',
    desc: 'O bloco inclina seguindo o mouse, com um reflexo de luz que corre pela superfície.',
    params: [
      { k: 'max', label: 'Inclinação', type: 'range', min: 2, max: 25, unit: '°', def: 10 },
      { k: 'glare', label: 'Reflexo', type: 'range', min: 0, max: 60, unit: '%', def: 25 },
    ],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      if (getComputedStyle(el).position === 'static') ctx.css(el, { position: 'relative' });
      ctx.css(el, { 'transform-style': 'preserve-3d', 'will-change': 'transform' });
      const radius = getComputedStyle(el).borderRadius;
      const glare = ctx.node('span', el, `position:absolute;inset:0;border-radius:${radius};pointer-events:none;mix-blend-mode:soft-light;opacity:0;transition:opacity .3s;z-index:2`);
      const max = num(o.max, 10);
      let tx = 0, ty = 0, cx = 0, cy = 0, gx = 50, gy = 50, frame = 0;
      const anim = el.animate([{ transform: 'none' }, { transform: 'none' }], { duration: 1, fill: 'forwards', composite: 'add' });
      anim.pause();
      ctx.cleanup(() => (anim.cancel(), cancelAnimationFrame(frame)));
      const tick = () => {
        cx += (tx - cx) * 0.12;
        cy += (ty - cy) * 0.12;
        const t = `perspective(900px) rotateX(${cy.toFixed(2)}deg) rotateY(${cx.toFixed(2)}deg)`;
        (anim.effect as KeyframeEffect).setKeyframes([{ transform: t }, { transform: t }]);
        glare.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,${num(o.glare, 25) / 50}), transparent 55%)`;
        frame = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.01 ? requestAnimationFrame(tick) : 0;
      };
      const kick = () => (frame ||= requestAnimationFrame(tick));
      pointer(el, ctx, (x, y, inside) => {
        tx = inside ? (x - 0.5) * 2 * max : 0;
        ty = inside ? -(y - 0.5) * 2 * max : 0;
        gx = x * 100;
        gy = y * 100;
        glare.style.opacity = inside ? '1' : '0';
        kick();
      });
      if (ctx.test) {
        tx = max * 0.8;
        ty = max * 0.4;
        gx = 80;
        gy = 20;
        glare.style.opacity = '1';
        kick();
        setTimeout(() => ((tx = ty = 0), (glare.style.opacity = '0'), kick()), 1800);
      }
    },
  },
  {
    id: 'holo',
    cat: 'bloco',
    name: 'Cartão holográfico',
    desc: 'Um brilho arco-íris corre pelo cartão conforme ele inclina, como um cartão colecionável.',
    params: [{ k: 'power', label: 'Intensidade', type: 'range', min: 10, max: 100, unit: '%', def: 55 }],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      if (getComputedStyle(el).position === 'static') ctx.css(el, { position: 'relative' });
      ctx.css(el, { overflow: 'hidden', 'will-change': 'transform' });
      const p = num(o.power, 55) / 100;
      const film = ctx.node('span', el, `position:absolute;inset:-20%;pointer-events:none;mix-blend-mode:color-dodge;opacity:${p * 0.7};z-index:2;background:linear-gradient(115deg,transparent 20%,#ff4ecd 30%,#ffd84e 40%,#4effa1 50%,#4ec3ff 60%,#b14eff 70%,transparent 80%);background-size:250% 250%;transition:opacity .3s`);
      const shine = ctx.node('span', el, `position:absolute;inset:0;pointer-events:none;z-index:3;mix-blend-mode:overlay`);
      let tx = 0, ty = 0, cx = 0, cy = 0, frame = 0;
      const anim = el.animate([{ transform: 'none' }, { transform: 'none' }], { duration: 1, fill: 'forwards', composite: 'add' });
      anim.pause();
      ctx.cleanup(() => (anim.cancel(), cancelAnimationFrame(frame)));
      const tick = () => {
        cx += (tx - cx) * 0.12;
        cy += (ty - cy) * 0.12;
        const t = `perspective(800px) rotateX(${(-cy * 14).toFixed(2)}deg) rotateY(${(cx * 14).toFixed(2)}deg)`;
        (anim.effect as KeyframeEffect).setKeyframes([{ transform: t }, { transform: t }]);
        film.style.backgroundPosition = `${50 + cx * 50}% ${50 + cy * 50}%`;
        shine.style.background = `radial-gradient(circle at ${50 + cx * 50}% ${50 + cy * 50}%, rgba(255,255,255,${0.5 * p}), transparent 50%)`;
        frame = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(tick) : 0;
      };
      const kick = () => (frame ||= requestAnimationFrame(tick));
      pointer(el, ctx, (x, y, inside) => {
        tx = inside ? x - 0.5 : 0;
        ty = inside ? y - 0.5 : 0;
        kick();
      });
      kick();
      if (ctx.test) {
        let k = 0;
        const id = window.setInterval(() => {
          k += 0.12;
          tx = Math.sin(k) * 0.45;
          ty = Math.cos(k * 0.8) * 0.35;
          kick();
        }, 40);
        setTimeout(() => (clearInterval(id), (tx = ty = 0), kick()), 3000);
      }
    },
  },
  {
    id: 'magnetic',
    cat: 'bloco',
    name: 'Botão magnético',
    desc: 'O botão é puxado na direção do mouse quando ele chega perto, e volta macio quando sai.',
    params: [
      { k: 'force', label: 'Força', type: 'range', min: 5, max: 60, unit: '%', def: 30 },
      { k: 'range', label: 'Alcance', type: 'range', min: 20, max: 200, unit: 'px', def: 80 },
    ],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const f = num(o.force, 30) / 100;
      let tx = 0, ty = 0, cx = 0, cy = 0, frame = 0;
      const anim = el.animate([{ transform: 'none' }, { transform: 'none' }], { duration: 1, fill: 'forwards', composite: 'add' });
      anim.pause();
      const inner = el.firstElementChild as HTMLElement | null;
      const innerAnim = inner ? inner.animate([{ transform: 'none' }, { transform: 'none' }], { duration: 1, fill: 'forwards', composite: 'add' }) : null;
      innerAnim?.pause();
      ctx.cleanup(() => (anim.cancel(), innerAnim?.cancel(), cancelAnimationFrame(frame)));
      const tick = () => {
        cx += (tx - cx) * 0.15;
        cy += (ty - cy) * 0.15;
        (anim.effect as KeyframeEffect).setKeyframes([{ transform: `translate(${cx}px,${cy}px)` }, { transform: `translate(${cx}px,${cy}px)` }]);
        (innerAnim?.effect as KeyframeEffect | undefined)?.setKeyframes([{ transform: `translate(${cx * 0.35}px,${cy * 0.35}px)` }, { transform: `translate(${cx * 0.35}px,${cy * 0.35}px)` }]);
        frame = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.05 ? requestAnimationFrame(tick) : 0;
      };
      const kick = () => (frame ||= requestAnimationFrame(tick));
      pointer(
        el,
        ctx,
        (x, y, inside) => {
          const r = el.getBoundingClientRect();
          tx = inside ? (x - 0.5) * r.width * f : 0;
          ty = inside ? (y - 0.5) * r.height * f : 0;
          kick();
        },
        num(o.range, 80)
      );
      if (ctx.test) {
        const r = el.getBoundingClientRect();
        tx = r.width * f * 0.4;
        ty = -r.height * f * 0.4;
        kick();
        setTimeout(() => ((tx = ty = 0), kick()), 1200);
      }
    },
  },
  {
    id: 'spotlight-card',
    cat: 'bloco',
    name: 'Luz que segue o mouse',
    desc: 'Uma luz suave acompanha o mouse por dentro do bloco e acende a borda perto dele. Lindo em grade de cards.',
    params: [
      { k: 'color', label: 'Cor', type: 'color', def: '' },
      { k: 'size', label: 'Tamanho', type: 'range', min: 100, max: 700, unit: 'px', def: 320 },
      { k: 'border', label: 'Acender a borda', type: 'toggle', def: true },
    ],
    run(el, o, ctx) {
      if (getComputedStyle(el).position === 'static') ctx.css(el, { position: 'relative' });
      const radius = getComputedStyle(el).borderRadius;
      const color = o.color ? String(o.color) : ctx.accent;
      const size = num(o.size, 320);
      const glow = ctx.node('span', el, `position:absolute;inset:0;border-radius:${radius};pointer-events:none;opacity:0;transition:opacity .35s;z-index:0`);
      const ring = bool(o.border, true)
        ? ctx.node('span', el, `position:absolute;inset:0;border-radius:${radius};pointer-events:none;opacity:0;transition:opacity .35s;padding:1.5px;-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);z-index:1`)
        : null;
      const paint = (x: number, y: number) => {
        glow.style.background = `radial-gradient(${size}px circle at ${x}px ${y}px, ${rgbaOf(color, 0.13)}, transparent 70%)`;
        if (ring) ring.style.background = `radial-gradient(${size * 0.7}px circle at ${x}px ${y}px, ${rgbaOf(color, 0.9)}, transparent 70%)`;
      };
      pointer(el, ctx, (x, y, inside) => {
        const r = el.getBoundingClientRect();
        paint(x * r.width, y * r.height);
        glow.style.opacity = ring ? '1' : '1';
        glow.style.opacity = inside ? '1' : '0';
        if (ring) ring.style.opacity = inside ? '1' : '0';
      }, 60);
      if (ctx.test) {
        const r = el.getBoundingClientRect();
        let k = 0;
        glow.style.opacity = '1';
        if (ring) ring.style.opacity = '1';
        const id = window.setInterval(() => {
          k += 0.05;
          paint(r.width * (0.5 + Math.cos(k) * 0.4), r.height * (0.5 + Math.sin(k) * 0.4));
        }, 30);
        setTimeout(() => (clearInterval(id), (glow.style.opacity = '0'), ring && (ring.style.opacity = '0')), 3200);
      }
    },
  },
  {
    id: 'border-beam',
    cat: 'bloco',
    name: 'Feixe de luz na borda',
    desc: 'Um feixe de luz percorre a borda do bloco sem parar. Para destacar um plano ou um card só.',
    params: [
      { k: 'color', label: 'Cor', type: 'color', def: '' },
      { k: 'speed', label: 'Volta em', type: 'range', min: 2, max: 16, step: 0.5, unit: 's', def: 6 },
      { k: 'width', label: 'Espessura', type: 'range', min: 1, max: 4, step: 0.5, unit: 'px', def: 1.5 },
    ],
    run(el, o, ctx) {
      if (getComputedStyle(el).position === 'static') ctx.css(el, { position: 'relative' });
      const radius = getComputedStyle(el).borderRadius;
      const color = o.color ? String(o.color) : ctx.accent;
      const ring = ctx.node(
        'span',
        el,
        `position:absolute;inset:0;border-radius:${radius};pointer-events:none;padding:${num(o.width, 1.5)}px;overflow:hidden;z-index:1;-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)`
      );
      const beam = ctx.node('span', ring, `position:absolute;left:50%;top:50%;width:300%;aspect-ratio:1;translate:-50% -50%;background:conic-gradient(from 0deg, transparent 0 75%, ${rgbaOf(color, 0)} 75%, ${color} 92%, #fff 95%, transparent 96%)`);
      if (ctx.reduce) return;
      const a = beam.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: num(o.speed, 6) * 1000, iterations: Infinity });
      ctx.cleanup(() => a.cancel());
    },
  },
  {
    id: 'shine',
    cat: 'bloco',
    name: 'Brilho que passa',
    desc: 'Uma faixa de luz atravessa a superfície na diagonal. Dá vida a botões e selos sem exagero.',
    params: [
      { k: 'when', label: 'Quando', type: 'select', options: [{ v: 'hover', label: 'No hover' }, { v: 'loop', label: 'De tempos em tempos' }], def: 'hover' },
      { k: 'every', label: 'Intervalo', type: 'range', min: 2, max: 12, unit: 's', def: 4 },
    ],
    run(el, o, ctx) {
      if (getComputedStyle(el).position === 'static') ctx.css(el, { position: 'relative' });
      ctx.css(el, { overflow: 'hidden' });
      const band = ctx.node('span', el, 'position:absolute;top:-50%;bottom:-50%;width:45%;left:-60%;pointer-events:none;z-index:2;background:linear-gradient(100deg,transparent,rgba(255,255,255,.45),transparent);transform:skewX(-20deg)');
      if (ctx.reduce) return;
      const sweep = () => band.animate([{ left: '-60%' }, { left: '130%' }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' });
      if (str(o.when, 'hover') === 'hover') ctx.on(el, 'pointerenter', sweep as never);
      else {
        const id = window.setInterval(sweep, num(o.every, 4) * 1000);
        ctx.cleanup(() => clearInterval(id));
        ctx.enter(el, sweep);
      }
      if (ctx.test) sweep();
    },
  },
  {
    id: 'img-zoom-hover',
    cat: 'bloco',
    name: 'Foto aproxima no hover',
    desc: 'A foto cresce devagar dentro do próprio quadro quando o mouse passa, sem mexer no layout.',
    params: [{ k: 'scale', label: 'Aproximar', type: 'range', min: 3, max: 30, unit: '%', def: 8 }],
    run(el, o, ctx) {
      const img = firstImg(el);
      if (!img || ctx.reduce) return;
      const s = 1 + num(o.scale, 8) / 100;
      const inset = ((1 - 1 / s) / 2) * 100;
      const radius = getComputedStyle(img).borderRadius;
      const a = img.animate(
        [{ transform: 'scale(1)', clipPath: `inset(0 round ${radius})` }, { transform: `scale(${s})`, clipPath: `inset(${inset}% round ${radius})` }],
        { duration: 700, easing: EASE, fill: 'forwards' }
      );
      a.pause();
      a.currentTime = 0;
      ctx.cleanup(() => a.cancel());
      const go = (dir: 1 | -1) => ((a.playbackRate = dir), a.play());
      ctx.on(el, 'pointerenter', (() => go(1)) as never);
      ctx.on(el, 'pointerleave', (() => go(-1)) as never);
      if (ctx.test) {
        go(1);
        setTimeout(() => go(-1), 1500);
      }
    },
  },
  {
    id: 'img-parallax',
    cat: 'bloco',
    name: 'Foto desliza dentro do quadro',
    desc: 'Ao rolar, a foto se move mais devagar que o quadro dela, dando profundidade (parallax).',
    params: [{ k: 'amount', label: 'Quanto', type: 'range', min: 5, max: 30, unit: '%', def: 12 }],
    run(el, o, ctx) {
      const img = firstImg(el);
      if (!img || ctx.reduce) return;
      const a = num(o.amount, 12);
      const s = 1 + (a * 2) / 100;
      const inset = ((1 - 1 / s) / 2) * 100;
      const radius = getComputedStyle(img).borderRadius;
      const anim = img.animate(
        [
          { transform: `scale(${s}) translateY(${-a / s}%)`, clipPath: `inset(${inset}% round ${radius})` },
          { transform: `scale(${s}) translateY(${a / s}%)`, clipPath: `inset(${inset}% round ${radius})` },
        ],
        { duration: 1000, fill: 'both' }
      );
      anim.pause();
      ctx.cleanup(() => anim.cancel());
      ctx.onFrame(() => (anim.currentTime = ctx.progress(el) * 1000));
    },
  },
  {
    id: 'reveal-wipe',
    cat: 'bloco',
    name: 'Revelar com cortina',
    desc: 'O bloco aparece como se uma cortina abrisse: de baixo, de lado, em círculo ou na diagonal.',
    params: [
      { k: 'dir', label: 'Direção', type: 'select', options: [{ v: 'up', label: 'De baixo' }, { v: 'left', label: 'Da esquerda' }, { v: 'center', label: 'Do meio' }, { v: 'circle', label: 'Círculo' }, { v: 'diag', label: 'Diagonal' }], def: 'up' },
      { k: 'dur', label: 'Duração', type: 'range', min: 400, max: 2500, step: 50, unit: 'ms', def: 1200 },
    ],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const from: Record<string, string> = {
        up: 'inset(100% 0 0 0)',
        left: 'inset(0 100% 0 0)',
        center: 'inset(0 50% 0 50%)',
        circle: 'circle(0% at 50% 50%)',
        diag: 'polygon(0 0, 0 0, 0 0, 0 0)',
      };
      const to: Record<string, string> = { up: 'inset(0 0 0 0)', left: 'inset(0 0 0 0)', center: 'inset(0 0% 0 0%)', circle: 'circle(75% at 50% 50%)', diag: 'polygon(0 0, 200% 0, 0 200%, 0 0)' };
      const d = str(o.dir, 'up');
      const a = el.animate([{ clipPath: from[d] }, { clipPath: to[d] }], { duration: num(o.dur, 1200), easing: 'cubic-bezier(0.77, 0, 0.18, 1)', fill: 'both' });
      a.pause();
      const img = firstImg(el);
      const z = img && img !== el ? img.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: num(o.dur, 1200) * 1.4, easing: EASE, fill: 'both', composite: 'add' }) : null;
      z?.pause();
      ctx.cleanup(() => (a.cancel(), z?.cancel()));
      ctx.enter(el, () => (a.play(), z?.play()));
    },
  },
  {
    id: 'expand-on-scroll',
    cat: 'bloco',
    name: 'Cresce até ocupar a tela',
    desc: 'A foto ou vídeo começa como um quadro com cantos e vai se abrindo até ocupar a largura toda ao rolar.',
    params: [
      { k: 'start', label: 'Começa com', type: 'range', min: 40, max: 95, unit: '%', def: 72 },
      { k: 'radius', label: 'Cantos no início', type: 'range', min: 0, max: 60, unit: 'px', def: 28 },
    ],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const s = num(o.start, 72) / 100;
      const side = ((1 - s) / 2) * 100;
      const rad = num(o.radius, 28);
      const a = el.animate(
        [
          { clipPath: `inset(${side * 0.6}% ${side}% round ${rad}px)`, offset: 0 },
          { clipPath: `inset(0% 0% round 0px)`, offset: 0.55 },
          { clipPath: `inset(0% 0% round 0px)`, offset: 1 },
        ],
        { duration: 1000, fill: 'both' }
      );
      a.pause();
      ctx.cleanup(() => a.cancel());
      ctx.onFrame(() => (a.currentTime = clamp((ctx.progress(el) - 0.05) / 0.6) * 1000));
    },
  },
  {
    id: 'velocity-skew',
    cat: 'bloco',
    name: 'Inclina com a velocidade',
    desc: 'Quando a pessoa rola rápido, o bloco se inclina um pouco e volta ao parar. Dá sensação de peso.',
    params: [{ k: 'max', label: 'Inclinação máxima', type: 'range', min: 2, max: 15, unit: '°', def: 6 }],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      let last = window.scrollY;
      let v = 0;
      let raf = 0;
      const anim = el.animate([{ transform: 'none' }, { transform: 'none' }], { duration: 1, fill: 'forwards', composite: 'add' });
      anim.pause();
      const max = num(o.max, 6);
      const tick = () => {
        const y = window.scrollY;
        v = lerp(v, clamp((y - last) * 0.25, -max, max), 0.15);
        last = y;
        (anim.effect as KeyframeEffect).setKeyframes([{ transform: `skewY(${v.toFixed(2)}deg)` }, { transform: `skewY(${v.toFixed(2)}deg)` }]);
        raf = Math.abs(v) > 0.02 || ctx.test ? requestAnimationFrame(tick) : 0;
      };
      ctx.on(window, 'scroll', (() => (raf ||= requestAnimationFrame(tick))) as never, { passive: true });
      ctx.cleanup(() => (anim.cancel(), cancelAnimationFrame(raf)));
      if (ctx.test) {
        let k = 0;
        const id = window.setInterval(() => {
          k++;
          last -= Math.sin(k / 6) * 40;
        }, 30);
        raf = requestAnimationFrame(tick);
        setTimeout(() => clearInterval(id), 2500);
      }
    },
  },
  {
    id: 'ripple',
    cat: 'bloco',
    name: 'Ondulação ao clicar',
    desc: 'Um círculo se espalha a partir do ponto onde a pessoa clicou ou tocou. Resposta tátil para botões.',
    params: [{ k: 'color', label: 'Cor', type: 'color', def: '' }],
    run(el, o, ctx) {
      if (getComputedStyle(el).position === 'static') ctx.css(el, { position: 'relative' });
      ctx.css(el, { overflow: 'hidden' });
      const color = o.color ? String(o.color) : 'rgba(255,255,255,.45)';
      const burst = (x: number, y: number) => {
        const r = el.getBoundingClientRect();
        const d = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) * 2;
        const s = ctx.node('span', el, `position:absolute;left:${x - d / 2}px;top:${y - d / 2}px;width:${d}px;height:${d}px;border-radius:50%;background:${color};pointer-events:none;z-index:2`);
        s.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 650, easing: 'ease-out' }).onfinish = () => s.remove();
      };
      ctx.on(el, 'pointerdown', ((e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        burst(e.clientX - r.left, e.clientY - r.top);
      }) as never);
      if (ctx.test) {
        const r = el.getBoundingClientRect();
        burst(r.width * 0.3, r.height * 0.5);
      }
    },
  },
  {
    id: 'marquee',
    cat: 'bloco',
    name: 'Faixa infinita',
    desc: 'Os itens do bloco (logos, frases, fotos) correm em fila sem fim. Pausa quando o mouse passa.',
    params: [
      { k: 'speed', label: 'Velocidade', type: 'range', min: 10, max: 200, unit: 'px/s', def: 50 },
      { k: 'dir', label: 'Sentido', type: 'select', options: [{ v: 'left', label: 'Para a esquerda' }, { v: 'right', label: 'Para a direita' }], def: 'left' },
      { k: 'gap', label: 'Espaço', type: 'range', min: 0, max: 120, unit: 'px', def: 48 },
      { k: 'fade', label: 'Esmaecer nas pontas', type: 'toggle', def: true },
      { k: 'pause', label: 'Pausar no hover', type: 'toggle', def: true },
    ],
    run(el, o, ctx) {
      const kids = Array.from(el.children) as HTMLElement[];
      if (!kids.length) return;
      const html = el.innerHTML;
      ctx.cleanup(() => (el.innerHTML = html));
      const gap = num(o.gap, 48);
      ctx.css(el, { overflow: 'hidden', display: 'block' });
      if (bool(o.fade, true)) ctx.css(el, { '-webkit-mask-image': 'linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)', 'mask-image': 'linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)' });
      const track = document.createElement('div');
      track.setAttribute(RT_ATTR, 'marquee');
      track.style.cssText = `display:flex;gap:${gap}px;width:max-content;align-items:center`;
      const group = () => {
        const g = document.createElement('div');
        g.setAttribute(RT_ATTR, 'marquee');
        g.style.cssText = `display:flex;gap:${gap}px;align-items:center;flex:none`;
        kids.forEach((k) => {
          const c = k.cloneNode(true) as HTMLElement;
          c.style.flex = 'none';
          g.appendChild(c);
        });
        return g;
      };
      el.innerHTML = '';
      el.appendChild(track);
      const g1 = group();
      track.appendChild(g1);
      // enough copies to cover the width twice
      const unit = g1.getBoundingClientRect().width + gap || 1;
      const copies = Math.max(2, Math.ceil((el.clientWidth * 2) / unit));
      for (let i = 1; i < copies; i++) track.appendChild(group());
      if (ctx.reduce) return;
      const dist = unit;
      const dir = str(o.dir, 'left') === 'left' ? -1 : 1;
      const a = track.animate([{ transform: `translateX(${dir < 0 ? 0 : -dist}px)` }, { transform: `translateX(${dir < 0 ? -dist : 0}px)` }], {
        duration: (dist / num(o.speed, 50)) * 1000,
        iterations: Infinity,
      });
      ctx.cleanup(() => a.cancel());
      if (bool(o.pause, true)) {
        ctx.on(el, 'pointerenter', (() => a.updatePlaybackRate(0.0001)) as never);
        ctx.on(el, 'pointerleave', (() => a.updatePlaybackRate(1)) as never);
      }
    },
  },
  {
    id: 'stack-cards',
    cat: 'bloco',
    name: 'Cards que se empilham',
    desc: 'Aplique no bloco que guarda os cards: ao rolar, cada card para no topo e o próximo sobe por cima, empilhando.',
    params: [
      { k: 'top', label: 'Distância do topo', type: 'range', min: 0, max: 200, unit: 'px', def: 80 },
      { k: 'step', label: 'Degrau entre cards', type: 'range', min: 0, max: 60, unit: 'px', def: 24 },
      { k: 'shrink', label: 'Encolher os de trás', type: 'range', min: 0, max: 20, unit: '%', def: 6 },
    ],
    run(el, o, ctx) {
      const cards = Array.from(el.children) as HTMLElement[];
      if (cards.length < 2) return;
      unclipAncestors(el, ctx);
      const top = num(o.top, 80);
      const step = num(o.step, 24);
      cards.forEach((c, i) => ctx.css(c, { position: 'sticky', top: `${top + i * step}px`, 'transform-origin': '50% 0', 'z-index': String(i + 1) }));
      if (ctx.reduce) return;
      const shrink = num(o.shrink, 6) / 100;
      const anims = cards.map((c) => {
        const a = c.animate([{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: `scale(${1 - shrink})`, filter: 'brightness(.88)' }], { duration: 1000, fill: 'both', composite: 'add' });
        a.pause();
        return a;
      });
      ctx.cleanup(() => anims.forEach((a) => a.cancel()));
      ctx.onFrame(() => {
        cards.forEach((c, i) => {
          const next = cards[i + 1];
          if (!next) return;
          const r = c.getBoundingClientRect();
          const n = next.getBoundingClientRect();
          // how far the next card has climbed over this one
          anims[i].currentTime = clamp(1 - (n.top - r.top) / Math.max(1, r.height)) * 1000;
        });
      });
    },
  },
  {
    id: 'horizontal-scroll',
    cat: 'bloco',
    name: 'Rolagem horizontal',
    desc: 'Aplique no bloco com a fila de itens: a tela para e, ao rolar para baixo, os itens passam de lado.',
    params: [{ k: 'gap', label: 'Espaço entre itens', type: 'range', min: 0, max: 120, unit: 'px', def: 32 }],
    run(el, o, ctx) {
      const kids = Array.from(el.children) as HTMLElement[];
      if (kids.length < 2 || ctx.reduce) return;
      unclipAncestors(el, ctx);
      // outer spacer gives the scroll distance; inner sticky viewport holds the moving row
      const outer = ctx.node('div', el.parentElement!, 'position:relative', el);
      const stage = ctx.node('div', outer, 'position:sticky;top:0;height:100vh;overflow:hidden;display:flex;align-items:center');
      const parent = el.parentElement!;
      const next = el.nextSibling;
      stage.appendChild(el);
      ctx.cleanup(() => parent.insertBefore(el, next && next.parentNode === parent ? next : outer));
      ctx.css(el, { display: 'flex', 'flex-wrap': 'nowrap', gap: `${num(o.gap, 32)}px`, width: 'max-content', 'max-width': 'none', 'padding-inline': '6vw', 'grid-template-columns': 'none' });
      kids.forEach((k) => ctx.css(k, { flex: 'none', width: `${Math.min(480, Math.max(260, k.getBoundingClientRect().width || 320))}px` }));
      const fit = () => {
        const extra = Math.max(0, el.scrollWidth - window.innerWidth);
        outer.style.height = `${window.innerHeight + extra}px`;
        return extra;
      };
      let extra = fit();
      ctx.on(window, 'resize', (() => (extra = fit())) as never);
      const anim = el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-1px)' }], { duration: 1000, fill: 'both', composite: 'add' });
      anim.pause();
      ctx.cleanup(() => anim.cancel());
      ctx.onFrame(() => {
        const r = outer.getBoundingClientRect();
        const p = ctx.test ? ctx.progress(el) : clamp(-r.top / Math.max(1, r.height - window.innerHeight));
        (anim.effect as KeyframeEffect).setKeyframes([{ transform: `translateX(${-extra * p}px)` }, { transform: `translateX(${-extra * p}px)` }]);
      });
    },
  },

  // ═════════ SEÇÃO ═════════
  {
    id: 'scroll-video',
    cat: 'secao',
    name: 'Vídeo no scroll',
    desc: 'Suba um vídeo: ele vira o fundo da seção e anda conforme a pessoa rola, como tour de apartamento ou carro passando.',
    params: [
      { k: 'video', label: 'Vídeo', type: 'video', def: '' },
      { k: 'speed', label: 'Velocidade', type: 'range', min: 0.25, max: 3, step: 0.25, unit: '×', def: 1 },
      { k: 'texts', label: 'Textos da seção', type: 'select', options: [{ v: 'seq', label: 'Um por vez' }, { v: 'fixed', label: 'Todos' }], def: 'seq' },
      { k: 'dim', label: 'Escurecer o vídeo', type: 'range', min: 0, max: 80, unit: '%', def: 25 },
      { k: 'smooth', label: 'Suavidade', type: 'range', min: 0, max: 100, unit: '%', def: 60 },
    ],
    run(el, o, ctx) {
      const base = str(o.video, '');
      const parent = el.parentElement;
      // sem vídeo ou com "reduzir movimento": fica a capa (fundo salvo na seção)
      if (!base || !parent || ctx.reduce) return;
      unclipAncestors(el, ctx);
      // celular em pé usa a versão vertical leve (decidido uma vez)
      const mob = typeof matchMedia === 'function' && matchMedia('(orientation: portrait) and (max-width: 900px)').matches;
      const src = `${base}${mob ? '-m' : ''}.mp4`;

      // outer dá a distância de rolagem; stage fica preso na tela com o vídeo atrás da seção
      // 1× = 4 s de vídeo por tela rolada (+ 1 tela de entrada). A duração vem do upload; sem ela, lê do vídeo.
      const speed = Math.max(0.1, num(o.speed, 1));
      const lengthFor = (d: number) => Math.max(150, 100 + (d / (4 * speed)) * 100);
      const known = num(o.dur, 0);
      const outer = ctx.node('div', parent, `position:relative;height:${known ? lengthFor(known) : num(o.length, 500)}vh`, el);
      const stage = ctx.node('div', outer, 'position:sticky;top:0;height:100vh;height:100lvh;overflow:hidden;isolation:isolate');
      const next = el.nextSibling;
      stage.appendChild(el);
      ctx.cleanup(() => {
        if (next && next.parentNode === parent) parent.insertBefore(el, next);
        else if (outer.parentNode === parent) parent.insertBefore(el, outer);
        else parent.appendChild(el);
      });
      const v = ctx.node('video', stage, 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;pointer-events:none', el);
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.poster = `${base}${mob ? '-m' : ''}.jpg`;
      const dim = num(o.dim, 25) / 100;
      if (dim > 0) ctx.node('div', stage, `position:absolute;inset:0;z-index:-1;pointer-events:none;background:rgba(0,0,0,${dim})`, el);
      ctx.css(el, { position: 'relative', height: '100%', 'min-height': '100%', 'box-sizing': 'border-box', margin: '0', 'background-image': 'none', 'background-color': 'transparent' });

      // baixa o arquivo inteiro e toca da memória: buscar um quadro não espera a rede
      const ac = typeof AbortController === 'function' ? new AbortController() : null;
      let url = '';
      ctx.cleanup(() => {
        ac?.abort();
        v.removeAttribute('src');
        if (url) URL.revokeObjectURL(url);
      });
      const load = () =>
        fetch(src, ac ? { signal: ac.signal } : undefined)
          .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
          .then((b) => {
            url = URL.createObjectURL(b.type ? b : new Blob([b], { type: 'video/mp4' }));
            v.src = url;
          })
          .catch(() => {
            if (!ac?.signal.aborted) v.src = src;
          });
      if (ctx.test || typeof IntersectionObserver !== 'function') load();
      else {
        // só baixa quando a seção está a ~1,5 tela de distância
        const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && (io.disconnect(), load()), { rootMargin: '150% 0px' });
        io.observe(outer);
        ctx.cleanup(() => io.disconnect());
      }
      let dur = 0;
      ctx.on(v, 'loadedmetadata', () => {
        dur = Math.max(0, v.duration - 0.001);
        if (!known && dur) outer.style.height = `${lengthFor(dur)}vh`;
      });

      // textos: um de cada vez, no mesmo lugar, conforme rola
      let box: HTMLElement = el;
      while (box.children.length === 1 && box.firstElementChild instanceof HTMLElement && !box.firstElementChild.matches('img,video,svg,picture')) box = box.firstElementChild;
      const kids = Array.from(box.children).filter((k): k is HTMLElement => k instanceof HTMLElement && !k.hasAttribute(RT_ATTR));
      const seq = str(o.texts, 'seq') === 'seq' && kids.length > 1;
      if (seq) {
        ctx.css(box, { display: 'grid', 'align-content': 'center' });
        kids.forEach((k) => ctx.css(k, { 'grid-area': '1 / 1', opacity: '0', transform: 'translateY(24px)', transition: 'none' }));
      }
      const follow = lerp(0.6, 0.06, clamp(num(o.smooth, 60) / 100));
      let cur = 0;
      let last = -1;
      ctx.loop(el, () => {
        const r = outer.getBoundingClientRect();
        const p = ctx.test ? ctx.progress(el) : clamp(-r.top / Math.max(1, r.height - window.innerHeight));
        if (seq && p !== last) {
          last = p;
          const n = kids.length;
          const seg = 1 / n;
          const f = seg * 0.22;
          kids.forEach((k, i) => {
            const a = i * seg;
            const b = a + seg;
            let op = i === 0 ? 1 : clamp((p - a) / f);
            if (i < n - 1) op = Math.min(op, clamp((b - p) / f));
            k.style.opacity = op.toFixed(3);
            k.style.transform = `translateY(${((1 - op) * 24).toFixed(1)}px)`;
          });
        }
        if (!dur) return;
        const target = p * dur;
        cur = Math.abs(target - cur) < 1 / 240 ? target : cur + (target - cur) * follow;
        // nunca empilha buscas: espera a anterior terminar
        if (!v.seeking && Math.abs(v.currentTime - cur) > 1 / 120) v.currentTime = cur;
      });
    },
  },
  {
    id: 'pin-cover',
    cat: 'secao',
    name: 'Fica parada e a próxima cobre',
    desc: 'A seção para no lugar e a seguinte sobe por cima dela, enquanto ela escurece e recua um pouco.',
    params: [
      { k: 'shrink', label: 'Recuar', type: 'range', min: 0, max: 15, unit: '%', def: 6 },
      { k: 'dark', label: 'Escurecer', type: 'range', min: 0, max: 70, unit: '%', def: 35 },
    ],
    run(el, o, ctx) {
      unclipAncestors(el, ctx);
      const h = el.getBoundingClientRect().height;
      ctx.css(el, { position: 'sticky', top: `${Math.min(0, window.innerHeight - h)}px`, 'z-index': '0' });
      const next = el.nextElementSibling as HTMLElement | null;
      if (next) {
        const cs = getComputedStyle(next);
        ctx.css(next, { position: cs.position === 'static' ? 'relative' : cs.position, 'z-index': '1' });
        if (cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.backgroundImage === 'none') ctx.css(next, { 'background-color': getComputedStyle(document.body).backgroundColor });
      }
      if (ctx.reduce || !next) return;
      const a = el.animate([{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: `scale(${1 - num(o.shrink, 6) / 100})`, filter: `brightness(${1 - num(o.dark, 35) / 100})` }], {
        duration: 1000,
        fill: 'both',
        composite: 'add',
      });
      a.pause();
      ctx.cleanup(() => a.cancel());
      ctx.onFrame(() => {
        const n = next.getBoundingClientRect();
        a.currentTime = (ctx.test ? ctx.progress(el) : clamp(1 - n.top / window.innerHeight)) * 1000;
      });
    },
  },
  {
    id: 'page-color',
    cat: 'secao',
    name: 'Muda a cor da página',
    desc: 'Quando esta seção chega no meio da tela, o fundo da página inteira muda de cor, suave. As outras voltam.',
    params: [
      { k: 'bg', label: 'Fundo', type: 'color', def: '#111111' },
      { k: 'ink', label: 'Texto', type: 'color', def: '#f5f3ef' },
    ],
    run(el, o, ctx) {
      // all sections with this effect share one coordinator on <body>
      const w = window as unknown as { __esPageColor?: { list: { el: HTMLElement; bg: string; ink: string }[]; base: { bg: string; ink: string } } };
      const body = document.body;
      if (!w.__esPageColor) {
        const cs = getComputedStyle(body);
        w.__esPageColor = { list: [], base: { bg: cs.backgroundColor, ink: cs.color } };
      }
      const reg = w.__esPageColor;
      const me = { el, bg: str(o.bg, '#111111'), ink: str(o.ink, '#f5f3ef') };
      reg.list.push(me);
      // record the body's own inline values so stop() puts them back
      ctx.css(body, { transition: 'background-color .7s ease, color .7s ease', 'background-color': body.style.backgroundColor, color: body.style.color });
      ctx.css(el, { 'background-color': 'transparent', color: 'inherit', transition: 'color .7s ease' });
      ctx.cleanup(() => {
        reg.list = reg.list.filter((x) => x !== me);
        if (!reg.list.length) delete w.__esPageColor;
      });
      ctx.onFrame(() => {
        const mid = window.innerHeight / 2;
        const active = reg.list.find((x) => {
          const r = x.el.getBoundingClientRect();
          return r.top < mid && r.bottom > mid;
        });
        const want = ctx.test ? me : active;
        body.style.backgroundColor = want ? want.bg : reg.base.bg;
        body.style.color = want ? want.ink : reg.base.ink;
      });
    },
  },
  {
    id: 'living-gradient',
    cat: 'secao',
    name: 'Degradê vivo no fundo',
    desc: 'Manchas de cor suaves se misturam e se movem devagar por trás do conteúdo, como nos sites da Stripe.',
    params: [
      { k: 'c1', label: 'Cor 1', type: 'color', def: '' },
      { k: 'c2', label: 'Cor 2', type: 'color', def: '' },
      { k: 'c3', label: 'Cor 3', type: 'color', def: '' },
      { k: 'speed', label: 'Velocidade', type: 'range', min: 1, max: 10, def: 3 },
      { k: 'alpha', label: 'Força', type: 'range', min: 10, max: 100, unit: '%', def: 70 },
    ],
    run(el, o, ctx) {
      const { c, g, w, h } = backCanvas(el, ctx);
      c.style.opacity = String(num(o.alpha, 70) / 100);
      const base = getComputedStyle(el).backgroundColor;
      const cols = [str(o.c1, ctx.accent), str(o.c2, rgbaOf(ctx.accent, 0.5)), str(o.c3, base !== 'rgba(0, 0, 0, 0)' ? base : '#ffffff')].map((x) => rgbaOf(x, 1));
      const speed = num(o.speed, 3) / 10000;
      const draw = (t: number) => {
        const W = w();
        const H = h();
        g.clearRect(0, 0, W, H);
        cols.forEach((col, i) => {
          const x = W * (0.5 + 0.4 * Math.sin(t * speed * (1 + i * 0.3) + i * 2.1));
          const y = H * (0.5 + 0.4 * Math.cos(t * speed * (0.8 + i * 0.25) + i * 1.3));
          const r = Math.max(W, H) * (0.55 + 0.15 * Math.sin(t * speed + i));
          const grd = g.createRadialGradient(x, y, 0, x, y, r);
          grd.addColorStop(0, col);
          grd.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
          g.fillStyle = grd;
          g.fillRect(0, 0, W, H);
        });
      };
      if (ctx.reduce) draw(0);
      else ctx.loop(el, draw);
    },
  },
  {
    id: 'dot-field',
    cat: 'secao',
    name: 'Campo de pontos que reage',
    desc: 'Uma grade de pontinhos no fundo que cresce e se afasta perto do mouse. Fica técnico e elegante.',
    params: [
      { k: 'color', label: 'Cor', type: 'color', def: '' },
      { k: 'gap', label: 'Distância', type: 'range', min: 12, max: 60, unit: 'px', def: 26 },
      { k: 'reach', label: 'Alcance do mouse', type: 'range', min: 60, max: 400, unit: 'px', def: 180 },
    ],
    run(el, o, ctx) {
      const { g, w, h } = backCanvas(el, ctx);
      const color = o.color ? String(o.color) : rgbaOf(getComputedStyle(el).color, 0.35);
      const gap = num(o.gap, 26);
      const reach = num(o.reach, 180);
      let mx = -9999, my = -9999, sx = -9999, sy = -9999;
      pointer(el, ctx, (x, y, inside) => {
        mx = inside ? x * w() : -9999;
        my = inside ? y * h() : -9999;
      });
      const draw = (t: number) => {
        const W = w();
        const H = h();
        sx = lerp(sx < -9000 ? mx : sx, mx, 0.15);
        sy = lerp(sy < -9000 ? my : sy, my, 0.15);
        if (ctx.test) {
          sx = W * (0.5 + 0.35 * Math.cos(t / 700));
          sy = H * (0.5 + 0.3 * Math.sin(t / 900));
        }
        g.clearRect(0, 0, W, H);
        g.fillStyle = color;
        for (let y = gap / 2; y < H; y += gap)
          for (let x = gap / 2; x < W; x += gap) {
            const d = Math.hypot(x - sx, y - sy);
            const k = d < reach ? 1 - d / reach : 0;
            const push = k * k * 10;
            const ang = Math.atan2(y - sy, x - sx);
            g.beginPath();
            g.arc(x + Math.cos(ang) * push, y + Math.sin(ang) * push, 1.1 + k * 2.6, 0, Math.PI * 2);
            g.fill();
          }
      };
      if (ctx.reduce) draw(0);
      else ctx.loop(el, draw);
    },
  },
  {
    id: 'topo-lines',
    cat: 'secao',
    name: 'Linhas topográficas',
    desc: 'Curvas de nível que mudam de forma devagar no fundo, como um mapa de relevo vivo.',
    params: [
      { k: 'color', label: 'Cor', type: 'color', def: '' },
      { k: 'lines', label: 'Quantidade', type: 'range', min: 4, max: 20, def: 10 },
      { k: 'speed', label: 'Velocidade', type: 'range', min: 1, max: 10, def: 3 },
    ],
    run(el, o, ctx) {
      const { g, w, h } = backCanvas(el, ctx);
      const color = o.color ? String(o.color) : rgbaOf(getComputedStyle(el).color, 0.18);
      const levels = num(o.lines, 10);
      const speed = num(o.speed, 3) / 20000;
      const cell = 14;
      const draw = (t: number) => {
        const W = w();
        const H = h();
        const cols = Math.ceil(W / cell) + 1;
        const rows = Math.ceil(H / cell) + 1;
        const f: number[] = new Array(cols * rows);
        const z = t * speed;
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const x = i * 0.045;
            const y = j * 0.045;
            f[j * cols + i] = noise2(x + z, y - z * 0.6) * 0.65 + noise2(x * 2.1 - z, y * 2.1 + 3.7) * 0.35;
          }
        g.clearRect(0, 0, W, H);
        g.strokeStyle = color;
        g.lineWidth = 1;
        g.beginPath();
        for (let l = 1; l <= levels; l++) {
          const iso = l / (levels + 1);
          for (let j = 0; j < rows - 1; j++)
            for (let i = 0; i < cols - 1; i++) {
              const a = f[j * cols + i];
              const b = f[j * cols + i + 1];
              const c = f[(j + 1) * cols + i + 1];
              const d = f[(j + 1) * cols + i];
              const x = i * cell;
              const y = j * cell;
              const pts: [number, number][] = [];
              const edge = (v1: number, v2: number, x1: number, y1: number, x2: number, y2: number) => {
                if (v1 < iso !== v2 < iso) {
                  const k = (iso - v1) / (v2 - v1);
                  pts.push([x1 + (x2 - x1) * k, y1 + (y2 - y1) * k]);
                }
              };
              edge(a, b, x, y, x + cell, y);
              edge(b, c, x + cell, y, x + cell, y + cell);
              edge(c, d, x + cell, y + cell, x, y + cell);
              edge(d, a, x, y + cell, x, y);
              if (pts.length >= 2) {
                g.moveTo(pts[0][0], pts[0][1]);
                g.lineTo(pts[1][0], pts[1][1]);
                if (pts.length === 4) {
                  g.moveTo(pts[2][0], pts[2][1]);
                  g.lineTo(pts[3][0], pts[3][1]);
                }
              }
            }
        }
        g.stroke();
      };
      if (ctx.reduce) draw(0);
      else ctx.loop(el, draw);
    },
  },
  {
    id: 'shader-bg',
    cat: 'secao',
    name: 'Fundo em shader',
    desc: 'Um fundo desenhado pela placa de vídeo: luz de água no fundo da piscina, metal líquido ou seda.',
    params: [
      { k: 'look', label: 'Estilo', type: 'select', options: [{ v: 'caustics', label: 'Luz de água' }, { v: 'metal', label: 'Metal líquido' }, { v: 'silk', label: 'Seda' }], def: 'caustics' },
      { k: 'color', label: 'Cor', type: 'color', def: '' },
      { k: 'speed', label: 'Velocidade', type: 'range', min: 1, max: 10, def: 4 },
      { k: 'alpha', label: 'Força', type: 'range', min: 10, max: 100, unit: '%', def: 80 },
    ],
    run(el, o, ctx) {
      if (getComputedStyle(el).position === 'static') ctx.css(el, { position: 'relative' });
      ctx.css(el, { isolation: 'isolate' });
      const c = ctx.node('canvas', el, `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;display:block;opacity:${num(o.alpha, 80) / 100}`, el.firstChild);
      const gl = c.getContext('webgl', { premultipliedAlpha: false, antialias: false });
      if (!gl) return;
      const col = rgbaOf(str(o.color, ctx.accent), 1).match(/[\d.]+/g)!.slice(0, 3).map((n) => +n / 255);
      const FRAG: Record<string, string> = {
        caustics: `float f(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<5;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}c/=5.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
          void main(){vec2 uv=gl_FragCoord.xy/R.y*3.;float v=f(mod(uv,6.2831)-250.,T*.5);gl_FragColor=vec4(mix(C*.55,vec3(1.),clamp(v,0.,1.)),1.);}`,
        metal: `void main(){vec2 uv=gl_FragCoord.xy/R.xy;vec2 p=uv*3.;float t=T*.4;for(int i=1;i<6;i++){float fi=float(i);p.x+=.6/fi*sin(fi*p.y+t+.3*fi)+.8;p.y+=.6/fi*cos(fi*p.x+t+.3*fi)-.4;}float v=.5+.5*sin(p.x+p.y);float s=pow(v,3.);gl_FragColor=vec4(mix(C*.25,mix(C,vec3(1.),.6),s)+pow(v,18.)*.6,1.);}`,
        silk: `void main(){vec2 uv=gl_FragCoord.xy/R.xy;float t=T*.25;float w=sin(uv.x*3.+t)*.5+sin(uv.y*4.-t*1.3)*.5+sin((uv.x+uv.y)*5.+t*.7)*.3;float l=.55+.45*sin(w*3.1416);gl_FragColor=vec4(mix(C*.6,mix(C,vec3(1.),.75),l),1.);}`,
      };
      const vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
      const fs = `precision mediump float;uniform vec2 R;uniform float T;uniform vec3 C;${FRAG[str(o.look, 'caustics')] || FRAG.caustics}`;
      const sh = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const pr = gl.createProgram()!;
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
      gl.useProgram(pr);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'a');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const uR = gl.getUniformLocation(pr, 'R');
      const uT = gl.getUniformLocation(pr, 'T');
      gl.uniform3f(gl.getUniformLocation(pr, 'C'), col[0], col[1], col[2]);
      const fit = () => {
        // a gentle resolution: shaders are heavy on big screens
        const s = Math.min(1, 900 / Math.max(1, el.clientWidth));
        c.width = Math.max(1, Math.round(el.clientWidth * s));
        c.height = Math.max(1, Math.round(el.clientHeight * s));
        gl.viewport(0, 0, c.width, c.height);
      };
      fit();
      ctx.on(window, 'resize', fit as never);
      const speed = num(o.speed, 4) / 4000;
      const draw = (t: number) => {
        gl.uniform2f(uR, c.width, c.height);
        gl.uniform1f(uT, t * speed);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      ctx.cleanup(() => gl.getExtension('WEBGL_lose_context')?.loseContext());
      if (ctx.reduce) draw(0);
      else ctx.loop(el, draw);
    },
  },
  {
    id: 'grain',
    cat: 'secao',
    name: 'Grão de filme',
    desc: 'Uma textura de grão bem leve por cima da seção, como foto analógica. Tira a cara de "digital liso".',
    params: [{ k: 'amount', label: 'Intensidade', type: 'range', min: 2, max: 30, unit: '%', def: 9 }],
    run(el, o, ctx) {
      if (getComputedStyle(el).position === 'static') ctx.css(el, { position: 'relative' });
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.3 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
      const g = ctx.node('span', el, `position:absolute;inset:-50%;pointer-events:none;z-index:4;opacity:${num(o.amount, 9) / 100};background-image:url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}");mix-blend-mode:multiply`);
      ctx.css(el, { overflow: 'clip' });
      if (ctx.reduce) return;
      const a = g.animate(
        Array.from({ length: 8 }, (_, i) => ({ transform: `translate(${((i * 37) % 100) - 50}px, ${((i * 61) % 100) - 50}px)` })),
        { duration: 800, iterations: Infinity, easing: 'steps(8)' }
      );
      ctx.cleanup(() => a.cancel());
    },
  },
  {
    id: 'spotlight-section',
    cat: 'secao',
    name: 'Lanterna no escuro',
    desc: 'A seção fica escura e o mouse funciona como uma lanterna que revela o que está por baixo.',
    params: [
      { k: 'size', label: 'Tamanho da luz', type: 'range', min: 100, max: 600, unit: 'px', def: 260 },
      { k: 'dark', label: 'Escuridão', type: 'range', min: 30, max: 95, unit: '%', def: 78 },
    ],
    run(el, o, ctx) {
      if (getComputedStyle(el).position === 'static') ctx.css(el, { position: 'relative' });
      const veil = ctx.node('span', el, 'position:absolute;inset:0;pointer-events:none;z-index:5;transition:background .08s linear');
      const size = num(o.size, 260);
      const dark = num(o.dark, 78) / 100;
      const paint = (x: number, y: number) => (veil.style.background = `radial-gradient(${size}px circle at ${x}px ${y}px, transparent 0%, transparent 35%, rgba(0,0,0,${dark}) 100%)`);
      const r0 = el.getBoundingClientRect();
      paint(r0.width / 2, r0.height / 2);
      pointer(el, ctx, (x, y, inside) => {
        const r = el.getBoundingClientRect();
        if (inside) paint(x * r.width, y * r.height);
      });
      if (ctx.test) {
        let k = 0;
        const id = window.setInterval(() => {
          k += 0.05;
          paint(r0.width * (0.5 + Math.cos(k) * 0.35), r0.height * (0.5 + Math.sin(k * 1.3) * 0.3));
        }, 30);
        setTimeout(() => clearInterval(id), 3500);
      }
    },
  },
  {
    id: 'image-trail',
    cat: 'secao',
    name: 'Rastro de fotos no mouse',
    desc: 'Ao mexer o mouse pela seção, fotos vão surgindo no caminho e somem logo depois. Usa as fotos da própria seção.',
    params: [
      { k: 'size', label: 'Tamanho', type: 'range', min: 80, max: 320, unit: 'px', def: 170 },
      { k: 'every', label: 'Distância entre fotos', type: 'range', min: 30, max: 200, unit: 'px', def: 90 },
    ],
    run(el, o, ctx) {
      const srcs = Array.from(el.querySelectorAll('img')).map((i) => i.currentSrc || i.src).filter(Boolean);
      if (!srcs.length) return;
      if (getComputedStyle(el).position === 'static') ctx.css(el, { position: 'relative' });
      ctx.css(el, { overflow: 'clip' });
      const size = num(o.size, 170);
      let lx = -1e4, ly = -1e4, i = 0;
      const drop = (x: number, y: number) => {
        const img = ctx.node('img', el, `position:absolute;left:${x - size / 2}px;top:${y - size * 0.62}px;width:${size}px;height:${size * 1.25}px;object-fit:cover;pointer-events:none;z-index:6;border-radius:4px`);
        img.src = srcs[i++ % srcs.length];
        img.animate(
          [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.15 }, { opacity: 1, transform: 'scale(1)', offset: 0.6 }, { opacity: 0, transform: 'scale(.9) translateY(20px)' }],
          { duration: 1100, easing: EASE }
        ).onfinish = () => img.remove();
      };
      pointer(el, ctx, (x, y, inside) => {
        if (!inside || ctx.reduce) return;
        const r = el.getBoundingClientRect();
        const px = x * r.width;
        const py = y * r.height;
        if (Math.hypot(px - lx, py - ly) > num(o.every, 90)) {
          lx = px;
          ly = py;
          drop(px, py);
        }
      });
      if (ctx.test) {
        const r = el.getBoundingClientRect();
        let k = 0;
        const id = window.setInterval(() => {
          k++;
          drop(r.width * (0.2 + 0.6 * (k / 10)), r.height * (0.5 + 0.25 * Math.sin(k)));
        }, 160);
        setTimeout(() => clearInterval(id), 1700);
      }
    },
  },
  {
    id: 'reveal-footer',
    cat: 'secao',
    name: 'Rodapé que se revela',
    desc: 'Use no rodapé: a página sobe como uma folha e revela o rodapé parado embaixo dela.',
    params: [],
    run(el, _o, ctx) {
      unclipAncestors(el, ctx);
      ctx.css(el, { position: 'sticky', bottom: '0', 'z-index': '0' });
      const bg = getComputedStyle(document.body).backgroundColor;
      for (let p: Element | null = el.previousElementSibling; p; p = p.previousElementSibling) {
        if (!(p instanceof HTMLElement) || /^(SCRIPT|STYLE|LINK)$/.test(p.tagName)) continue;
        const cs = getComputedStyle(p);
        ctx.css(p, { position: cs.position === 'static' ? 'relative' : cs.position, 'z-index': '1' });
        if (cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.backgroundImage === 'none') ctx.css(p, { 'background-color': bg === 'rgba(0, 0, 0, 0)' ? '#fff' : bg });
      }
    },
  },
  {
    id: 'read-progress',
    cat: 'secao',
    name: 'Barra de leitura no topo',
    desc: 'Uma linha fina no topo da tela mostra quanto da página a pessoa já leu. Aplique em qualquer seção.',
    params: [
      { k: 'color', label: 'Cor', type: 'color', def: '' },
      { k: 'height', label: 'Altura', type: 'range', min: 1, max: 8, unit: 'px', def: 3 },
    ],
    run(_el, o, ctx) {
      const bar = ctx.node('div', document.body, `position:fixed;left:0;top:0;height:${num(o.height, 3)}px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:${str(o.color, ctx.accent)};z-index:2147483000;pointer-events:none`);
      ctx.onFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${ctx.test ? ctx.progress(document.body) : max > 0 ? window.scrollY / max : 0})`;
      });
    },
  },
  // ── Palco: efeitos grandes, para qualquer elemento ──
  {
    id: 'pin-grow',
    cat: 'palco',
    name: 'Gruda e cresce',
    desc: 'O elemento para no meio da tela e vai crescendo (e perdendo os cantos) enquanto a pessoa rola, até ocupar a tela.',
    params: [
      { k: 'start', label: 'Começa com', type: 'range', min: 30, max: 100, unit: '%', def: 70 },
      { k: 'end', label: 'Termina com', type: 'select', options: [{ v: 'cover', label: 'Tela toda' }, { v: 'width', label: 'Largura da tela' }, { v: 'same', label: 'Tamanho dele' }], def: 'cover' },
      { k: 'radius', label: 'Cantos no início', type: 'range', min: 0, max: 80, unit: 'px', def: 32 },
      { k: 'length', label: 'Duração na rolagem', type: 'range', min: 40, max: 300, unit: '% da tela', def: 120 },
    ],
    run(el, o, ctx) {
      if (ctx.reduce) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const vw = document.documentElement.clientWidth;
      const extra = (vh * num(o.length, 120)) / 100;
      const top = Math.max(0, (vh - r.height) / 2);
      const docTop = r.top + window.scrollY;
      unclipAncestors(el, ctx);
      const mb = parseFloat(getComputedStyle(el).marginBottom) || 0;
      ctx.css(el, { position: 'sticky', top: `${top}px`, 'margin-bottom': `${mb + extra}px`, 'z-index': '2' });
      const s0 = num(o.start, 70) / 100;
      const end = str(o.end, 'cover');
      const s1 = end === 'same' ? 1 : end === 'width' ? vw / r.width : Math.max(vw / r.width, vh / r.height);
      const rad = num(o.radius, 32);
      const tf = el.animate([{ transform: `scale(${s0})` }, { transform: `scale(${s1})` }], { duration: 1000, fill: 'both', composite: 'add' });
      const rr = el.animate([{ borderRadius: `${rad}px` }, { borderRadius: '0px' }], { duration: 1000, fill: 'both' });
      tf.pause();
      rr.pause();
      ctx.cleanup(() => (tf.cancel(), rr.cancel()));
      ctx.onFrame(() => {
        const p = ctx.test ? ctx.progress(el) : clamp((window.scrollY - (docTop - top)) / extra);
        const t = easeOut(p) * 1000;
        tf.currentTime = t;
        rr.currentTime = t;
      });
    },
  },
  {
    id: 'circle-text',
    cat: 'palco',
    name: 'Texto em círculo girando',
    desc: 'Um anel de texto girando em volta do elemento (um ícone, uma foto, um botão). Num texto sozinho, o próprio texto vira o anel.',
    params: [
      { k: 'text', label: 'Texto', type: 'text', def: '', hint: 'Vazio = o texto do próprio elemento' },
      { k: 'size', label: 'Tamanho do anel', type: 'range', min: 80, max: 300, unit: '%', def: 150 },
      { k: 'speed', label: 'Uma volta em', type: 'range', min: 3, max: 40, unit: 's', def: 14 },
      { k: 'dir', label: 'Sentido', type: 'select', options: [{ v: 'cw', label: 'Horário' }, { v: 'ccw', label: 'Anti-horário' }], def: 'cw' },
      { k: 'fs', label: 'Letra', type: 'range', min: 8, max: 40, unit: 'px', def: 13 },
      { k: 'color', label: 'Cor', type: 'color', def: '' },
    ],
    run(el, o, ctx) {
      const own = (el.textContent || '').trim().replace(/\s+/g, ' ');
      const textOnly = !el.querySelector('img,svg,video,picture,canvas') && !!own;
      let txt = str(o.text, '') || own || 'SEU TEXTO AQUI';
      txt = txt.toUpperCase();
      if (!/[•·✦*]\s*$/.test(txt)) txt += ' • ';
      const cs = getComputedStyle(el);
      const color = str(o.color, '') || cs.color;
      if (cs.position === 'static') ctx.css(el, { position: 'relative' });
      const r = el.getBoundingClientRect();
      const base = textOnly ? Math.max(r.height * 3.2, 130) : Math.max(r.width, r.height);
      const D = (base * num(o.size, 150)) / 150 * (textOnly ? 1 : 1.5);
      if (textOnly) ctx.css(el, { color: 'transparent', 'min-width': `${D}px`, 'min-height': `${D}px`, display: cs.display === 'inline' ? 'inline-block' : cs.display });
      const ring = ctx.node('div', el, `position:absolute;left:50%;top:50%;width:${D}px;height:${D}px;margin:${-D / 2}px 0 0 ${-D / 2}px;pointer-events:none;z-index:1;color:${color}`);
      const id = 'pcct' + Math.random().toString(36).slice(2, 8);
      const fs = (num(o.fs, 13) / D) * 100;
      ring.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%" style="overflow:visible;display:block"><defs><path id="${id}" d="M50,50 m-${44 - fs / 2},0 a${44 - fs / 2},${44 - fs / 2} 0 1,1 ${2 * (44 - fs / 2)},0 a${44 - fs / 2},${44 - fs / 2} 0 1,1 -${2 * (44 - fs / 2)},0"/></defs><text fill="currentColor" style="font:600 ${fs}px/1 ${cs.fontFamily};letter-spacing:.12em"><textPath href="#${id}" textLength="${(2 * Math.PI * (44 - fs / 2)).toFixed(2)}" lengthAdjust="spacing">${txt.replace(/[<&]/g, (c) => (c === '<' ? '&lt;' : '&amp;'))}</textPath></text></svg>`;
      if (ctx.reduce) return;
      const turn = str(o.dir, 'cw') === 'ccw' ? -360 : 360;
      const a = ring.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${turn}deg)` }], { duration: num(o.speed, 14) * 1000, iterations: Infinity, easing: 'linear' });
      ctx.cleanup(() => a.cancel());
    },
  },
  {
    id: 'draw-mark',
    cat: 'palco',
    name: 'Grifo desenhado à mão',
    desc: 'Um traço feito à mão aparece quando o elemento entra na tela: sublinhado, círculo em volta, risco, caixa ou marca-texto.',
    params: [
      { k: 'shape', label: 'Traço', type: 'select', options: [{ v: 'under', label: 'Sublinhado' }, { v: 'circle', label: 'Círculo em volta' }, { v: 'strike', label: 'Risco' }, { v: 'box', label: 'Caixa' }, { v: 'marker', label: 'Marca-texto' }, { v: 'arrow', label: 'Seta' }], def: 'under' },
      { k: 'color', label: 'Cor', type: 'color', def: '' },
      { k: 'width', label: 'Espessura', type: 'range', min: 1, max: 14, unit: 'px', def: 4 },
      { k: 'dur', label: 'Duração', type: 'range', min: 300, max: 3000, step: 50, unit: 'ms', def: 1000 },
    ],
    run(el, o, ctx) {
      const shape = str(o.shape, 'under');
      const cs = getComputedStyle(el);
      if (cs.position === 'static') ctx.css(el, { position: 'relative' });
      if (cs.display === 'inline') ctx.css(el, { display: 'inline-block' });
      const color = str(o.color, '') || ctx.accent;
      const w = num(o.width, 4);
      const PATHS: Record<string, [string, string]> = {
        under: ['M2,94 C25,88 60,99 98,90', 'left:0;right:0;top:auto;bottom:-14%;height:30%'],
        circle: ['M52,6 C82,4 99,24 97,52 C95,82 70,97 44,95 C17,93 2,74 4,47 C6,20 27,5 60,9', 'left:-9%;right:-9%;top:-22%;bottom:-22%'],
        strike: ['M2,56 C30,48 66,60 98,49', 'left:-3%;right:-3%;top:0;bottom:0'],
        box: ['M4,8 C30,5 70,7 96,5 C97,35 95,68 97,94 C68,97 32,95 3,96 C5,66 2,34 5,6', 'left:-5%;right:-5%;top:-14%;bottom:-14%'],
        marker: ['M1,62 C30,58 70,64 99,60', 'left:-2%;right:-2%;top:0;bottom:0;z-index:-1'],
        arrow: ['M4,70 C30,95 70,95 92,40 M80,46 L93,38 L96,54', 'left:-30%;right:auto;width:40%;top:auto;bottom:-70%;height:110%'],
      };
      const [d, pos] = PATHS[shape] || PATHS.under;
      const marker = shape === 'marker';
      if (marker) ctx.css(el, { isolation: 'isolate' });
      const svgW = marker ? Math.max(8, el.getBoundingClientRect().height * 0.42) : w;
      const box = ctx.node('div', el, `position:absolute;${pos};pointer-events:none;overflow:visible`);
      box.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" style="overflow:visible;display:block"><path d="${d}" pathLength="1" fill="none" stroke="${color}" stroke-width="${svgW}" stroke-linecap="${marker ? 'butt' : 'round'}" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity="${marker ? 0.38 : 1}" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`;
      const path = box.querySelector('path') as SVGPathElement;
      if (ctx.reduce) {
        path.setAttribute('stroke-dashoffset', '0');
        return;
      }
      const a = path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: num(o.dur, 1000), delay: 150, easing: EASE, fill: 'forwards' });
      a.pause();
      ctx.cleanup(() => a.cancel());
      ctx.enter(el, () => a.play());
    },
  },
  {
    id: 'pop-out',
    cat: 'palco',
    name: 'Sai do quadro',
    desc: 'Ao rolar, o elemento cresce e escapa do quadro onde está (fica por cima da borda). Fica ótimo com foto de pessoa sem fundo.',
    params: [
      { k: 'amount', label: 'Quanto sai', type: 'range', min: 5, max: 60, unit: '%', def: 18 },
      { k: 'grow', label: 'Cresce', type: 'range', min: 0, max: 50, unit: '%', def: 14 },
      { k: 'dir', label: 'Para', type: 'select', options: [{ v: 'up', label: 'Cima' }, { v: 'down', label: 'Baixo' }, { v: 'left', label: 'Esquerda' }, { v: 'right', label: 'Direita' }], def: 'up' },
    ],
    run(el, o, ctx) {
      // free it from the frame: the box it sits in (and up to its section) stops clipping
      for (let p = el.parentElement, i = 0; p && p !== document.body && i < 4; p = p.parentElement, i++) {
        const ess = getComputedStyle(p);
        if (ess.overflow !== 'visible' || ess.overflowX !== 'visible' || ess.overflowY !== 'visible') ctx.css(p, { overflow: 'visible' });
      }
      const cs = getComputedStyle(el);
      ctx.css(el, { position: cs.position === 'static' ? 'relative' : cs.position, 'z-index': '3' });
      if (ctx.reduce) return;
      const amt = num(o.amount, 18);
      const dir = str(o.dir, 'up');
      const tr = dir === 'up' ? `translateY(-${amt}%)` : dir === 'down' ? `translateY(${amt}%)` : dir === 'left' ? `translateX(-${amt}%)` : `translateX(${amt}%)`;
      const a = el.animate([{ transform: 'none' }, { transform: `${tr} scale(${1 + num(o.grow, 14) / 100})` }], { duration: 1000, fill: 'both', composite: 'add' });
      a.pause();
      ctx.cleanup(() => a.cancel());
      ctx.onFrame(() => (a.currentTime = easeOut(clamp((ctx.progress(el) - 0.15) / 0.45)) * 1000));
    },
  },
  {
    id: 'curved-marquee',
    cat: 'palco',
    name: 'Faixa curva rolando',
    desc: 'O texto corre sem parar por uma linha curva, como uma faixa. Pode andar sozinho ou junto com a rolagem.',
    params: [
      { k: 'text', label: 'Texto', type: 'text', def: '', hint: 'Vazio = o texto do próprio elemento' },
      { k: 'curve', label: 'Curva', type: 'range', min: -100, max: 100, unit: '', def: 35 },
      { k: 'speed', label: 'Velocidade', type: 'range', min: 0, max: 200, unit: 'px/s', def: 60 },
      { k: 'scroll', label: 'Anda com a rolagem', type: 'toggle', def: true },
      { k: 'fs', label: 'Letra', type: 'range', min: 0, max: 120, unit: 'px', def: 0 },
      { k: 'color', label: 'Cor', type: 'color', def: '' },
    ],
    run(el, o, ctx) {
      const own = (el.textContent || '').trim().replace(/\s+/g, ' ');
      let txt = str(o.text, '') || own || 'SEU TEXTO AQUI';
      if (!/[•·✦*]\s*$/.test(txt)) txt += '  •  ';
      const cs = getComputedStyle(el);
      const fs = num(o.fs, 0) || parseFloat(cs.fontSize) || 24;
      const color = str(o.color, '') || cs.color;
      const html = el.innerHTML;
      ctx.cleanup(() => (el.innerHTML = html));
      const W = Math.max(200, el.getBoundingClientRect().width || el.parentElement?.getBoundingClientRect().width || 600);
      const curve = (num(o.curve, 35) / 100) * fs * 4;
      const H = Math.abs(curve) + fs * 2;
      const mid = curve >= 0 ? fs * 1.3 : H - fs * 0.6;
      const id = 'pccm' + Math.random().toString(36).slice(2, 8);
      ctx.css(el, { overflow: 'visible', 'min-height': `${H}px` });
      const esc = txt.replace(/[<&]/g, (c) => (c === '<' ? '&lt;' : '&amp;'));
      el.innerHTML = `<svg ${RT_ATTR}="cm" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" style="display:block;overflow:visible"><path id="${id}" fill="none" d="M${-W},${mid} Q${W / 2},${mid + curve * 2} ${W * 2},${mid}"/><text fill="${color}" style="font-family:${cs.fontFamily.replace(/"/g, "'")};font-weight:${cs.fontWeight};font-size:${fs}px;letter-spacing:${cs.letterSpacing}"><textPath href="#${id}" startOffset="0"><tspan>${esc}</tspan></textPath></text></svg>`;
      const tp = el.querySelector('textPath') as SVGTextPathElement;
      const one = (el.querySelector('tspan') as SVGTSpanElement).getComputedTextLength() || txt.length * fs * 0.55;
      const pathLen = (el.querySelector('path') as SVGPathElement).getTotalLength();
      const copies = Math.ceil(pathLen / one) + 2;
      tp.innerHTML = Array(copies).fill(`<tspan>${esc}</tspan>`).join('');
      if (ctx.reduce) return;
      const speed = num(o.speed, 60);
      const withScroll = bool(o.scroll, true);
      const start = performance.now();
      ctx.loop(el, (t) => {
        const shift = ((t - start) / 1000) * speed + (withScroll ? window.scrollY * 0.6 : 0);
        tp.setAttribute('startOffset', `${-(shift % one) - one}`);
      });
    },
  },
  {
    id: 'fly-to',
    cat: 'palco',
    name: 'Voa até outro elemento',
    desc: 'Ao rolar, o elemento sai do lugar e voa até outro (de outra seção), assumindo o lugar e o tamanho dele. Ex.: um ícone que vira o selo da próxima seção.',
    params: [
      { k: 'target', label: 'Destino', type: 'text', def: '', hint: 'ID do destino (Layout → Avançado → ID). Vazio = meio da próxima seção' },
      { k: 'swap', label: 'Some e o destino aparece', type: 'toggle', def: true },
      { k: 'resize', label: 'Fica do tamanho do destino', type: 'toggle', def: true },
      { k: 'spin', label: 'Gira no caminho', type: 'range', min: 0, max: 720, step: 15, unit: '°', def: 0 },
    ],
    run(el, o, ctx) {
      const id = str(o.target, '').replace(/^#/, '');
      let tgt: HTMLElement | null = id ? document.getElementById(id) : null;
      let sec: Element | null = el;
      while (sec && sec.parentElement && sec.parentElement !== document.body && sec.parentElement.tagName !== 'MAIN') sec = sec.parentElement;
      const nextSec = (sec?.nextElementSibling as HTMLElement | null) || null;
      if (!tgt && !nextSec) return;
      if (tgt === el) return;
      // anything clipping on the way would cut the flight
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const ess = getComputedStyle(p);
        if (ess.overflowX !== 'visible' || ess.overflowY !== 'visible') ctx.css(p, { overflow: 'visible' });
      }
      const cs = getComputedStyle(el);
      ctx.css(el, { position: cs.position === 'static' ? 'relative' : cs.position, 'z-index': '60' });
      const box = (n: Element) => {
        const r = n.getBoundingClientRect();
        return { cx: r.left + r.width / 2 + window.scrollX, cy: r.top + r.height / 2 + window.scrollY, w: r.width || 1, h: r.height || 1 };
      };
      const A = box(el);
      const B = tgt ? box(tgt) : (() => {
        const b = box(nextSec!);
        return { cx: b.cx, cy: b.cy, w: A.w, h: A.h };
      })();
      const vh = window.innerHeight;
      const sA = A.cy - vh * 0.5;
      const sB = Math.max(sA + 1, B.cy - vh * 0.5);
      const fly = el.animate([{ transform: 'none' }], { duration: 1000, fill: 'both', composite: 'add' });
      const fade = el.animate([{ opacity: 1 }], { duration: 1000, fill: 'both' });
      const show = tgt && bool(o.swap, true) ? tgt.animate([{ opacity: 0 }], { duration: 1000, fill: 'both' }) : null;
      [fly, fade, show].forEach((a) => a?.pause());
      ctx.cleanup(() => [fly, fade, show].forEach((a) => a?.cancel()));
      const resize = bool(o.resize, true) && !!tgt;
      const spin = num(o.spin, 0);
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      ctx.onFrame(() => {
        const p = ctx.test ? ctx.progress(el) : clamp((window.scrollY - sA) / (sB - sA));
        const e = ease(p);
        const s = resize ? lerp(1, Math.min(B.w / A.w, B.h / A.h), e) : 1;
        // two equal keyframes = "hold this value" (a single one would blend from the base)
        const hold = (a: Animation, k: Keyframe) => (a.effect as KeyframeEffect).setKeyframes([k, k]);
        hold(fly, { transform: `translate(${(B.cx - A.cx) * e}px, ${(B.cy - A.cy) * e}px) scale(${s}) rotate(${spin * e}deg)` });
        const arrived = p >= 0.985;
        if (show) {
          hold(fade, { opacity: arrived ? 0 : 1 });
          hold(show, { opacity: arrived ? 1 : 0 });
        }
      });
    },
  },
];

export function readEffects(el: Element): EffectUse[] {
  try {
    const v = el.getAttribute(EFFECT_ATTR);
    const a = v ? JSON.parse(v) : null;
    return Array.isArray(a) ? a.filter((x) => x && typeof x.id === 'string') : [];
  } catch {
    return [];
  }
}

export function defaultsOf(def: EffectDef): Opts {
  const o: Opts = {};
  for (const p of def.params) o[p.k] = p.def;
  return o;
}
