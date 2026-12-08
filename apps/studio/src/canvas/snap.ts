// Smart snapping while dragging (Figma/Canva style): edges and centres of the neighbours,
// of the section and of the page; equal spacing between two neighbours; live distances in px.
import { INTERNAL_ATTR, kindOf } from './dom';
import { isGrabbable } from './clip';

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
/** A guide segment (vertical when x1 === x2) and an optional label (distance in px). */
export interface Seg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
  kind: 'guide' | 'equal' | 'dist';
}
export interface SnapCtx {
  objs: Box[];
  frame: Box; // the section (or the page) the moving thing lives in
  pageCx: number;
}

const T = 6; // px of "pull"
const box = (r: DOMRect): Box => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });

function topSection(el: Element): HTMLElement | null {
  let top: HTMLElement | null = null;
  for (let c: Element | null = el; c && c !== document.body; c = c.parentElement) if (kindOf(c) === 'section') top = c as HTMLElement;
  return top;
}

/** Everything worth snapping to, measured once when the drag starts. */
export function snapContext(moving: HTMLElement[]): SnapCtx {
  const sec = topSection(moving[0]);
  const frameEl = sec || document.body;
  const fr = frameEl.getBoundingClientRect();
  const frame: Box = sec ? box(fr) : { left: 0, top: fr.top, right: window.innerWidth, bottom: fr.bottom };
  const objs: Box[] = [];
  const holds = (c: Element) => moving.some((m) => c.contains(m));
  const walk = (node: Element, depth: number) => {
    for (const c of Array.from(node.children)) {
      if (c.hasAttribute(INTERNAL_ATTR) || c.tagName === 'SCRIPT' || c.tagName === 'STYLE' || moving.includes(c as HTMLElement)) continue;
      if (holds(c)) {
        // the box we are moving inside: its edges count, then look at what else is in it
        const r = c.getBoundingClientRect();
        if (r.width > 3 && isGrabbable(c)) objs.push(box(r));
        if (depth < 30) walk(c, depth + 1);
        continue;
      }
      if (isGrabbable(c)) {
        const r = c.getBoundingClientRect();
        if (r.width > 3 && r.height > 3 && r.bottom > -400 && r.top < window.innerHeight + 400) objs.push(box(r));
        continue; // outermost only: a neighbour card, not each text in it
      }
      if (depth < 30 && !(c instanceof SVGElement)) walk(c, depth + 1);
    }
  };
  walk(frameEl, 0);
  return { objs, frame, pageCx: window.innerWidth / 2 };
}

const overlapsY = (a: Box, b: Box) => a.top < b.bottom && b.top < a.bottom;
const overlapsX = (a: Box, b: Box) => a.left < b.right && b.left < a.right;
const px = (n: number) => `${Math.round(n)}`;

/**
 * Where the box should land: returns the extra shift (sx, sy) to add, the guides to draw
 * and the distances to show. `b` is the box already moved by the pointer.
 */
export function solveSnap(b: Box, ctx: SnapCtx, enabled: boolean): { sx: number; sy: number; segs: Seg[] } {
  const w = b.right - b.left;
  const h = b.bottom - b.top;
  const segs: Seg[] = [];
  let sx = 0;
  let sy = 0;
  if (enabled) {
    // ── X ──
    type C = { d: number; draw: () => Seg[] };
    const bestOf = (cs: C[]) => cs.filter((c) => Math.abs(c.d) < T).sort((a, z) => Math.abs(a.d) - Math.abs(z.d))[0];
    const xs: C[] = [];
    const myX = [b.left, (b.left + b.right) / 2, b.right];
    const lineX = (x: number, from: Box | null) => (): Seg[] => {
      const y1 = Math.min(b.top, from ? from.top : ctx.frame.top);
      const y2 = Math.max(b.bottom, from ? from.bottom : ctx.frame.bottom);
      return [{ x1: x, y1, x2: x, y2, kind: 'guide' }];
    };
    for (const o of ctx.objs) for (const x of [o.left, (o.left + o.right) / 2, o.right]) for (const m of myX) xs.push({ d: x - m, draw: lineX(x, o) });
    for (const x of [ctx.frame.left, (ctx.frame.left + ctx.frame.right) / 2, ctx.frame.right, ctx.pageCx])
      for (const m of myX) xs.push({ d: x - m, draw: lineX(x, null) });
    // equal spacing between the nearest neighbour on each side
    const L = ctx.objs.filter((o) => overlapsY(o, b) && o.right <= b.left + T).sort((a, z) => z.right - a.right)[0];
    const R = ctx.objs.filter((o) => overlapsY(o, b) && o.left >= b.right - T).sort((a, z) => a.left - z.left)[0];
    let eqX: (() => Seg[]) | null = null;
    let eqXat = NaN;
    if (L && R && R.left - L.right > w) {
      const target = (L.right + R.left - w) / 2;
      eqXat = target;
      xs.push({
        d: target - b.left,
        draw: (eqX = () => {
          const gap = target - L.right;
          const y = (Math.max(b.top, L.top, R.top) + Math.min(b.bottom, L.bottom, R.bottom)) / 2;
          return [
            { x1: L.right, y1: y, x2: target, y2: y, label: px(gap), kind: 'equal' },
            { x1: target + w, y1: y, x2: R.left, y2: y, label: px(gap), kind: 'equal' },
          ];
        }),
      });
    }
    const bx = bestOf(xs);
    if (bx) sx = bx.d;
    // ── Y ──
    const ys: C[] = [];
    const myY = [b.top, (b.top + b.bottom) / 2, b.bottom];
    const lineY = (y: number, from: Box | null) => (): Seg[] => {
      const x1 = Math.min(b.left + sx, from ? from.left : ctx.frame.left);
      const x2 = Math.max(b.right + sx, from ? from.right : ctx.frame.right);
      return [{ x1, y1: y, x2, y2: y, kind: 'guide' }];
    };
    for (const o of ctx.objs) for (const y of [o.top, (o.top + o.bottom) / 2, o.bottom]) for (const m of myY) ys.push({ d: y - m, draw: lineY(y, o) });
    for (const y of [ctx.frame.top, (ctx.frame.top + ctx.frame.bottom) / 2, ctx.frame.bottom]) for (const m of myY) ys.push({ d: y - m, draw: lineY(y, null) });
    const bxs = { ...b, left: b.left + sx, right: b.right + sx };
    const U = ctx.objs.filter((o) => overlapsX(o, bxs) && o.bottom <= b.top + T).sort((a, z) => z.bottom - a.bottom)[0];
    const D = ctx.objs.filter((o) => overlapsX(o, bxs) && o.top >= b.bottom - T).sort((a, z) => a.top - z.top)[0];
    let eqY: (() => Seg[]) | null = null;
    let eqYat = NaN;
    if (U && D && D.top - U.bottom > h) {
      const target = (U.bottom + D.top - h) / 2;
      eqYat = target;
      ys.push({
        d: target - b.top,
        draw: (eqY = () => {
          const gap = target - U.bottom;
          const x = (Math.max(bxs.left, U.left, D.left) + Math.min(bxs.right, U.right, D.right)) / 2;
          return [
            { x1: x, y1: U.bottom, x2: x, y2: target, label: px(gap), kind: 'equal' },
            { x1: x, y1: target + h, x2: x, y2: D.top, label: px(gap), kind: 'equal' },
          ];
        }),
      });
    }
    const by = bestOf(ys);
    if (by) sy = by.d;
    if (bx) segs.push(...bx.draw());
    if (by) segs.push(...by.draw());
    // landed exactly in the middle (by any guide): show the equal spacing too
    const eqXfn = eqX as (() => Seg[]) | null;
    const eqYfn = eqY as (() => Seg[]) | null;
    if (eqXfn && bx?.draw !== eqXfn && Math.abs(b.left + sx - eqXat) < 0.5) segs.push(...eqXfn());
    if (eqYfn && by?.draw !== eqYfn && Math.abs(b.top + sy - eqYat) < 0.5) segs.push(...eqYfn());
  }
  // ── live distances to the nearest thing on each side (or to the section edge) ──
  const f: Box = { left: b.left + sx, right: b.right + sx, top: b.top + sy, bottom: b.bottom + sy };
  if (!segs.some((s) => s.kind === 'equal')) {
    const cy = (f.top + f.bottom) / 2;
    const cx = (f.left + f.right) / 2;
    const l = ctx.objs.filter((o) => overlapsY(o, f) && o.right <= f.left).sort((a, z) => z.right - a.right)[0];
    const r = ctx.objs.filter((o) => overlapsY(o, f) && o.left >= f.right).sort((a, z) => a.left - z.left)[0];
    const u = ctx.objs.filter((o) => overlapsX(o, f) && o.bottom <= f.top).sort((a, z) => z.bottom - a.bottom)[0];
    const d = ctx.objs.filter((o) => overlapsX(o, f) && o.top >= f.bottom).sort((a, z) => a.top - z.top)[0];
    const add = (x1: number, y1: number, x2: number, y2: number) => {
      const len = Math.abs(x2 - x1) + Math.abs(y2 - y1);
      if (len >= 1 && len < 2000) segs.push({ x1, y1, x2, y2, label: px(len), kind: 'dist' });
    };
    add(l ? l.right : ctx.frame.left, cy, f.left, cy);
    add(f.right, cy, r ? r.left : ctx.frame.right, cy);
    add(cx, u ? u.bottom : ctx.frame.top, cx, f.top);
    add(cx, f.bottom, cx, d ? d.top : ctx.frame.bottom);
  }
  return { sx, sy, segs };
}
