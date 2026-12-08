// Estúdio motion runtime. Runs in the published page (inlined on save) and inside the
// editor (Ver mode / "Testar"). Uses the Web Animations API, so it never writes into the
// elements' style attribute: stop() leaves the page exactly as it was.
import { MOTION_ATTR, readMotion, type Motion } from './motion';
import { EFFECTS, EFFECT_ATTR, readEffects, type Ctx } from './effects';
import { startStates } from './states';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const RT = 'data-esfx-rt'; // runtime-created nodes (removed on stop, stripped on save)

type KF = Keyframe[];

interface Item {
  el: HTMLElement;
  m: Motion;
  anims: Animation[];
  scrollAnims: Animation[];
  off: (() => void)[];
  originalHtml?: string;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Animate; transform is ADDED to the element's own transform, the rest replaces. */
function animate(el: Element, kf: KF, opts: KeyframeAnimationOptions): Animation[] {
  const tf: KF = [];
  const rest: KF = [];
  for (const k of kf) {
    const { transform, offset, easing, ...other } = k as Keyframe & { transform?: string };
    if (transform !== undefined) tf.push({ transform, ...(offset !== undefined ? { offset } : {}), ...(easing ? { easing } : {}) });
    if (Object.keys(other).length) rest.push({ ...other, ...(offset !== undefined ? { offset } : {}), ...(easing ? { easing } : {}) });
  }
  const out: Animation[] = [];
  if (tf.length) out.push(el.animate(tf, { ...opts, composite: 'add' }));
  if (rest.length) out.push(el.animate(rest, opts));
  return out;
}

// ── text splitting (letters / words), restored on stop ──
function split(el: HTMLElement, mode: 'letters' | 'words'): HTMLElement[] {
  const spans: HTMLElement[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  for (const t of texts) {
    if (!t.textContent || !t.textContent.trim()) continue;
    const frag = document.createDocumentFragment();
    const parts = mode === 'words' ? t.textContent.split(/(\s+)/) : Array.from(t.textContent);
    for (const p of parts) {
      if (!p) continue;
      if (/^\s+$/.test(p)) {
        frag.appendChild(document.createTextNode(p));
        continue;
      }
      const s = document.createElement('span');
      s.setAttribute(RT, 'split');
      s.style.display = 'inline-block';
      s.style.whiteSpace = 'pre';
      s.textContent = p;
      frag.appendChild(s);
      spans.push(s);
    }
    t.replaceWith(frag);
  }
  return spans;
}

function enterKF(type: string): KF {
  switch (type) {
    case 'fade-up': return [{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'translateY(0)' }];
    case 'fade': return [{ opacity: 0 }, { opacity: 1 }];
    case 'zoom': return [{ opacity: 0, transform: 'scale(0.86)' }, { opacity: 1, transform: 'scale(1)' }];
    case 'from-left': return [{ opacity: 0, transform: 'translateX(-56px)' }, { opacity: 1, transform: 'translateX(0)' }];
    case 'from-right': return [{ opacity: 0, transform: 'translateX(56px)' }, { opacity: 1, transform: 'translateX(0)' }];
    case 'blur': return [{ opacity: 0, filter: 'blur(14px)' }, { opacity: 1, filter: 'blur(0px)' }];
    case 'flip-3d': return [{ opacity: 0, transform: 'perspective(800px) rotateX(70deg)' }, { opacity: 1, transform: 'perspective(800px) rotateX(0deg)' }];
    default: return [];
  }
}

function loopKF(type: string, a: number): KF {
  switch (type) {
    case 'float': return [{ transform: 'translateY(0px)' }, { transform: `translateY(${-a}px)` }];
    case 'pulse': return [{ transform: 'scale(1)' }, { transform: `scale(${1 + a / 100})` }];
    case 'swing': return [{ transform: `rotate(${-a}deg)` }, { transform: `rotate(${a}deg)` }];
    case 'spin': return [{ transform: 'rotate(0deg)' }, { transform: `rotate(${a}deg)` }];
    case 'spin-3d': return [{ transform: 'perspective(1000px) rotateY(0deg)' }, { transform: `perspective(1000px) rotateY(${a}deg)` }];
    case 'sway-3d':
      return [
        { transform: `perspective(1000px) rotateY(${-a}deg) rotateX(${a / 3}deg)` },
        { transform: `perspective(1000px) rotateY(${a}deg) rotateX(${-a / 3}deg)` },
      ];
    default: return [];
  }
}

function scrollKF(type: string, a: number): KF {
  switch (type) {
    case 'parallax': return [{ transform: `translateY(${a}px)` }, { transform: `translateY(${-a}px)` }];
    case 'rotate-3d': return [{ transform: `perspective(1000px) rotateY(${-a}deg)` }, { transform: `perspective(1000px) rotateY(${a}deg)` }];
    case 'rotate': return [{ transform: 'rotate(0deg)' }, { transform: `rotate(${a}deg)` }];
    case 'scale': return [{ transform: `scale(${1 - a / 200})` }, { transform: `scale(${1 + a / 200})` }];
    case 'fade-out': return [{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.45 }, { opacity: 1 - a / 100, offset: 1 }];
    case 'blur-out': return [{ filter: 'blur(0px)', offset: 0 }, { filter: 'blur(0px)', offset: 0.45 }, { filter: `blur(${a}px)`, offset: 1 }];
    case 'follow': return [{ transform: 'translateY(0px)' }, { transform: `translateY(${a}px)` }];
    case 'slide-x': return [{ transform: `translateX(${a}%)` }, { transform: `translateX(${-a}%)` }];
    default: return [];
  }
}

/** Ellipse on the "floor" under an element; scales with its 3D spin/float. */
function floorShadow(el: HTMLElement): HTMLElement | null {
  const parent = (el.offsetParent as HTMLElement) || document.body;
  const sh = document.createElement('div');
  sh.setAttribute(RT, 'shadow');
  sh.setAttribute('aria-hidden', 'true');
  const place = () => {
    const w = el.offsetWidth;
    sh.style.cssText = `position:absolute;pointer-events:none;left:${el.offsetLeft + w * 0.1}px;top:${el.offsetTop + el.offsetHeight + 12}px;width:${w * 0.8}px;height:22px;border-radius:50%;background:radial-gradient(ellipse at center, rgba(0,0,0,.32), rgba(0,0,0,0) 70%);filter:blur(3px);`;
  };
  place();
  if (getComputedStyle(parent).position === 'static' && parent !== document.body) return null;
  parent.appendChild(sh);
  (sh as HTMLElement & { __place?: () => void }).__place = place;
  return sh;
}

// ── professional effects (src/fx/effects.ts) ──
interface FxRun {
  el: HTMLElement;
  stop(): void;
}

function pageAccent(): string {
  for (const b of Array.from(document.querySelectorAll<HTMLElement>('a, button')).slice(0, 80)) {
    const c = getComputedStyle(b).backgroundColor.match(/[\d.]+/g);
    if (c && c.length >= 3 && (c[3] === undefined || +c[3] > 0.5) && Math.max(+c[0], +c[1], +c[2]) - Math.min(+c[0], +c[1], +c[2]) > 40) return getComputedStyle(b).backgroundColor;
  }
  return '#2563eb';
}

interface Sched {
  add(fn: () => void): () => void;
  run(): void;
}

function runEffects(el: HTMLElement, test: boolean, sched: Sched): FxRun | null {
  const uses = readEffects(el);
  if (!uses.length) return null;
  const cleanups: (() => void)[] = [];
  const saved: { node: HTMLElement; prop: string; value: string; prio: string; had: boolean }[] = [];
  const hadStyle = new Map<HTMLElement, boolean>();
  const t0 = performance.now();
  const ios: IntersectionObserver[] = [];
  const accent = pageAccent();
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx: Ctx = {
    test,
    reduce,
    accent,
    cleanup: (fn) => cleanups.push(fn),
    onFrame: (fn) => {
      cleanups.push(sched.add(fn));
      fn();
    },
    progress: (node) => {
      if (test) {
        const k = ((performance.now() - t0) / 3200) % 2;
        return k < 1 ? k : 2 - k;
      }
      const r = node.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      return clamp((vh - r.top) / (vh + r.height));
    },
    css: (node, styles) => {
      // "had a style attribute" is decided once per node, before the first change
      if (!hadStyle.has(node)) hadStyle.set(node, node.hasAttribute('style'));
      const had = hadStyle.get(node)!;
      for (const [k, v] of Object.entries(styles)) {
        saved.push({ node, prop: k, value: node.style.getPropertyValue(k), prio: node.style.getPropertyPriority(k), had });
        node.style.setProperty(k, v);
      }
    },
    node: (tag, parent, style, before) => {
      const n = document.createElement(tag);
      n.setAttribute(RT, 'fx');
      n.setAttribute('aria-hidden', 'true');
      if (style) n.style.cssText = style;
      parent.insertBefore(n, before === undefined ? null : before);
      cleanups.push(() => n.remove());
      return n;
    },
    on: (t, type, fn, opts) => {
      t.addEventListener(type, fn as EventListener, opts);
      cleanups.push(() => t.removeEventListener(type, fn as EventListener, opts));
    },
    enter: (node, fn) => {
      if (test || typeof IntersectionObserver !== 'function') return fn();
      const io = new IntersectionObserver(
        (es) => {
          if (es.some((e) => e.isIntersecting)) {
            io.disconnect();
            fn();
          }
        },
        { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }
      );
      io.observe(node);
      ios.push(io);
    },
    loop: (node, fn) => {
      let on = test;
      let raf = 0;
      const tick = (t: number) => {
        fn(t);
        raf = on ? requestAnimationFrame(tick) : 0;
      };
      const wake = () => (raf ||= requestAnimationFrame(tick));
      if (typeof IntersectionObserver === 'function' && !test) {
        const io = new IntersectionObserver((es) => {
          on = es.some((e) => e.isIntersecting);
          if (on) wake();
        });
        io.observe(node);
        ios.push(io);
      } else {
        on = true;
        wake();
      }
      cleanups.push(() => {
        on = false;
        cancelAnimationFrame(raf);
      });
    },
  };
  for (const u of uses) {
    const def = EFFECTS.find((d) => d.id === u.id);
    if (!def) continue;
    try {
      def.run(el, u.o || {}, ctx);
    } catch (e) {
      console.warn('[Estúdio] efeito', u.id, e);
    }
  }
  if (test) {
    // scroll-driven effects get a fake scroll sweep while testing
    const until = t0 + 4200;
    let raf = 0;
    const spin = () => {
      sched.run();
      raf = performance.now() < until ? requestAnimationFrame(spin) : 0;
    };
    raf = requestAnimationFrame(spin);
    cleanups.push(() => cancelAnimationFrame(raf));
  }
  return {
    el,
    stop() {
      ios.forEach((io) => io.disconnect());
      for (let i = cleanups.length - 1; i >= 0; i--) {
        try {
          cleanups[i]();
        } catch {
          /* keep going */
        }
      }
      for (let i = saved.length - 1; i >= 0; i--) {
        const s = saved[i];
        if (s.value) s.node.style.setProperty(s.prop, s.value, s.prio);
        else s.node.style.removeProperty(s.prop);
        if (!s.had && !s.node.style.length) s.node.removeAttribute('style');
      }
      // whatever order things stopped in, a node that had no style attribute doesn't keep an empty one
      for (const [node, had] of hadStyle) if (!had && node.getAttribute('style') === '') node.removeAttribute('style');
    },
  };
}

export interface Fx {
  start(): void;
  stop(): void;
  /** Editor "Testar": runs one element's motion for a few seconds, then restores it. */
  play(el: HTMLElement): void;
  readonly running: boolean;
}

export function createFx(): Fx {
  let items: Item[] = [];
  const tests = new Set<Item>(); // "Testar" runs, also cleared by stop()
  let io: IntersectionObserver | null = null;
  let raf = 0;
  let running = false;
  let fxRuns: FxRun[] = [];
  let stopStates: (() => void) | null = null;
  const fxTests = new Set<FxRun>();
  const frameFns = new Set<() => void>();
  const sched: Sched = {
    add: (fn) => (frameFns.add(fn), () => frameFns.delete(fn)),
    run: () => frameFns.forEach((f) => f()),
  };
  const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const progressOf = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    return clamp((vh - r.top) / (vh + r.height));
  };

  const updateScroll = () => {
    raf = 0;
    sched.run();
    for (const it of items) {
      if (!it.scrollAnims.length) continue;
      const t = progressOf(it.el) * 1000;
      for (const a of it.scrollAnims) a.currentTime = t;
    }
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(updateScroll);
  };

  function setup(el: HTMLElement, m: Motion, test = false): Item {
    const it: Item = { el, m, anims: [], scrollAnims: [], off: [] };
    const calm = reduce();
    const wantsLetters = m.scroll?.type === 'curve-out' || (m.enter && m.enter.type !== 'none' && m.enter.split === 'letters');
    const wantsWords = !wantsLetters && m.enter && m.enter.type !== 'none' && m.enter.split === 'words';
    let parts: HTMLElement[] = [];
    if (!calm && (wantsLetters || wantsWords)) {
      it.originalHtml = el.innerHTML;
      parts = split(el, wantsLetters ? 'letters' : 'words');
    }

    // Enter (when it scrolls into view)
    if (m.enter && m.enter.type !== 'none') {
      const kf = calm ? [{ opacity: 0 }, { opacity: 1 }] : enterKF(m.enter.type);
      const targets = parts.length && m.enter.split !== 'none' ? parts : [el];
      const enterAnims: Animation[] = [];
      targets.forEach((t, i) =>
        enterAnims.push(
          ...animate(t, kf, { duration: m.enter!.dur, delay: m.enter!.delay + i * (m.enter!.stagger || 0), easing: EASE, fill: 'both' })
        )
      );
      enterAnims.forEach((a) => a.pause());
      it.anims.push(...enterAnims);
      const go = () => enterAnims.forEach((a) => a.play());
      if (test) go();
      else if (io) {
        (el as HTMLElement & { __esGo?: () => void }).__esGo = go;
        io.observe(el);
      } else go();
    }

    if (!calm) {
      // Loop
      if (m.loop && m.loop.type !== 'none') {
        const kf = loopKF(m.loop.type, m.loop.amount);
        const linear = m.loop.type === 'spin' || m.loop.type === 'spin-3d';
        it.anims.push(
          ...animate(el, kf, {
            duration: m.loop.dur * 1000,
            iterations: Infinity,
            direction: linear ? 'normal' : 'alternate',
            easing: linear ? 'linear' : 'ease-in-out',
          })
        );
        if (m.loop.floorShadow && ['spin-3d', 'sway-3d', 'float'].includes(m.loop.type)) {
          const sh = floorShadow(el);
          if (sh) {
            const skf: KF =
              m.loop.type === 'spin-3d'
                ? Array.from({ length: 9 }, (_, i) => ({ transform: `scaleX(${Math.max(0.12, Math.abs(Math.cos((i / 8) * 2 * Math.PI * (m.loop!.amount / 360))))})` }))
                : m.loop.type === 'float'
                  ? [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(0.78)', opacity: 0.55 }]
                  : [{ transform: `translateX(${m.loop.amount * 0.6}px) scaleX(0.9)` }, { transform: `translateX(${-m.loop.amount * 0.6}px) scaleX(0.9)` }];
            it.anims.push(
              sh.animate(skf, {
                duration: m.loop.dur * 1000,
                iterations: Infinity,
                direction: linear ? 'normal' : 'alternate',
                easing: linear ? 'linear' : 'ease-in-out',
              })
            );
            const onResize = () => (sh as HTMLElement & { __place?: () => void }).__place?.();
            window.addEventListener('resize', onResize);
            it.off.push(() => window.removeEventListener('resize', onResize), () => sh.remove());
          }
        }
      }

      // Hover
      if (m.hover && m.hover.type !== 'none') {
        const a = m.hover.amount;
        if (m.hover.type === 'tilt-3d') {
          let tx = 0, ty = 0, cx = 0, cy = 0, frame = 0;
          const anim = el.animate([{ transform: 'none' }, { transform: 'none' }], { duration: 1, fill: 'forwards', composite: 'add' });
          const shadow = el.animate([{ filter: 'none' }, { filter: 'none' }], { duration: 1, fill: 'forwards' });
          anim.pause();
          shadow.pause();
          const tick = () => {
            cx += (tx - cx) * 0.16;
            cy += (ty - cy) * 0.16;
            const t = `perspective(900px) rotateX(${cy.toFixed(2)}deg) rotateY(${cx.toFixed(2)}deg)`;
            const f = `drop-shadow(${(-cx * 0.9).toFixed(1)}px ${(14 + cy * 0.9).toFixed(1)}px 22px rgba(0,0,0,${(0.12 + (Math.abs(cx) + Math.abs(cy)) / (a * 6)).toFixed(2)}))`;
            (anim.effect as KeyframeEffect).setKeyframes([{ transform: t }, { transform: t }]);
            (shadow.effect as KeyframeEffect).setKeyframes([{ filter: f }, { filter: f }]);
            frame = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.02 ? requestAnimationFrame(tick) : 0;
          };
          const kick = () => {
            if (!frame) frame = requestAnimationFrame(tick);
          };
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            tx = ((e.clientX - r.left) / r.width - 0.5) * 2 * a;
            ty = -((e.clientY - r.top) / r.height - 0.5) * 2 * a;
            kick();
          };
          const leave = () => {
            tx = 0;
            ty = 0;
            kick();
          };
          el.addEventListener('pointermove', move);
          el.addEventListener('pointerleave', leave);
          it.anims.push(anim, shadow);
          it.off.push(() => {
            el.removeEventListener('pointermove', move);
            el.removeEventListener('pointerleave', leave);
            cancelAnimationFrame(frame);
          });
          if (test) {
            tx = a * 0.8;
            ty = a * 0.5;
            kick();
            setTimeout(leave, 1400);
          }
        } else {
          const color = getComputedStyle(el).color;
          const target: Keyframe =
            m.hover.type === 'lift' ? { transform: `translateY(${-a}px)` }
            : m.hover.type === 'grow' ? { transform: `scale(${1 + a / 100})` }
            : m.hover.type === 'rotate' ? { transform: `rotate(${a}deg)` }
            : { filter: `drop-shadow(0 0 ${a}px ${color})` };
          const from: Keyframe = 'transform' in target ? { transform: 'translateY(0px)' } : { filter: 'drop-shadow(0 0 0px transparent)' };
          const hov = animate(el, [from, target], { duration: 280, easing: EASE, fill: 'forwards' });
          hov.forEach((h) => h.pause());
          const enter = () => hov.forEach((h) => ((h.playbackRate = 1), h.play()));
          const leave = () => hov.forEach((h) => ((h.playbackRate = -1), h.play()));
          el.addEventListener('pointerenter', enter);
          el.addEventListener('pointerleave', leave);
          it.anims.push(...hov);
          it.off.push(() => {
            el.removeEventListener('pointerenter', enter);
            el.removeEventListener('pointerleave', leave);
          });
          if (test) {
            enter();
            setTimeout(leave, 1300);
          }
        }
      }

      // Scroll-linked
      if (m.scroll && m.scroll.type !== 'none') {
        const a = m.scroll.amount;
        if (m.scroll.type === 'curve-out' && parts.length) {
          const mid = (parts.length - 1) / 2 || 1;
          parts.forEach((p, i) => {
            const d = (i - mid) / mid; // -1 .. 1
            const end = `translateY(${(-a * (1 - d * d) * 0.9 - a * 0.3).toFixed(1)}px) rotate(${(d * a * 0.5).toFixed(1)}deg)`;
            it.scrollAnims.push(
              ...animate(p, [
                { transform: 'translateY(0px) rotate(0deg)', opacity: 1, offset: 0 },
                { transform: 'translateY(0px) rotate(0deg)', opacity: 1, offset: 0.45 },
                { transform: end, opacity: 0, offset: 1 },
              ], { duration: 1000, fill: 'both', easing: 'linear' })
            );
          });
        } else {
          it.scrollAnims.push(...animate(el, scrollKF(m.scroll.type, a), { duration: 1000, fill: 'both', easing: 'linear' }));
        }
        it.scrollAnims.forEach((s) => s.pause());
        if (test) {
          const t0 = performance.now();
          const sweep = () => {
            const k = (performance.now() - t0) / 2600;
            if (k > 1) return it.scrollAnims.forEach((s) => (s.currentTime = 0));
            const p = k < 0.5 ? k * 2 : 2 - k * 2;
            it.scrollAnims.forEach((s) => (s.currentTime = p * 1000));
            requestAnimationFrame(sweep);
          };
          requestAnimationFrame(sweep);
        }
      }
    }
    return it;
  }

  function teardown(it: Item) {
    it.off.forEach((f) => f());
    [...it.anims, ...it.scrollAnims].forEach((a) => a.cancel());
    if (it.originalHtml !== undefined) it.el.innerHTML = it.originalHtml;
    it.el.querySelectorAll(`[${RT}]`).forEach((n) => n.remove());
    io?.unobserve(it.el);
  }

  return {
    get running() {
      return running;
    },
    start() {
      this.stop();
      running = true;
      // states first (dark mode etc.): effects then measure the page as the visitor sees it
      stopStates = startStates();
      io =
        typeof IntersectionObserver === 'function'
          ? new IntersectionObserver(
              (entries) => {
                for (const e of entries) {
                  if (!e.isIntersecting) continue;
                  (e.target as HTMLElement & { __esGo?: () => void }).__esGo?.();
                  io?.unobserve(e.target);
                }
              },
              { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
            )
          : null;
      document.querySelectorAll<HTMLElement>(`[${MOTION_ATTR}]`).forEach((el) => {
        const m = readMotion(el);
        if (m) items.push(setup(el, m));
      });
      document.querySelectorAll<HTMLElement>(`[${EFFECT_ATTR}]`).forEach((el) => {
        const r = runEffects(el, false, sched);
        if (r) fxRuns.push(r);
      });
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      updateScroll();
    },
    stop() {
      running = false;
      // effects first, newest first: they restore the DOM they changed
      [...fxTests, ...fxRuns].reverse().forEach((r) => r.stop());
      stopStates?.();
      stopStates = null;
      fxRuns = [];
      fxTests.clear();
      frameFns.clear();
      items.forEach(teardown);
      items = [];
      tests.forEach(teardown);
      tests.clear();
      io?.disconnect();
      io = null;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.querySelectorAll(`[${RT}]`).forEach((n) => {
        if (n.getAttribute(RT) !== 'split') n.remove();
      });
    },
    play(el: HTMLElement) {
      const m = readMotion(el);
      if (m) {
        const it = setup(el, m, true);
        tests.add(it);
        setTimeout(() => {
          if (tests.delete(it)) teardown(it);
        }, 4200);
      }
      // stop a previous test of the same element before starting again
      fxTests.forEach((r) => r.el === el && (r.stop(), fxTests.delete(r)));
      const r = runEffects(el, true, sched);
      if (r) {
        fxTests.add(r);
        setTimeout(() => {
          if (fxTests.delete(r)) r.stop();
        }, 4600);
      }
    },
  };
}
