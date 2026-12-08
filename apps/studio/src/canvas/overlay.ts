// Selection overlay with direct manipulation: move (with snapping), 8-way resize,
// rotate, corner radius. Lives in a shadow root so page CSS can't touch it.
import { INTERNAL_ATTR, isLocked, kindOf, labelOf, lockedByHand } from './dom';
import { grouped } from './history';
import { snapContext, solveSnap, type Seg } from './snap';
import { styleBegin, styleCommit, stylePreview } from './history';

type Handle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
const HANDLE_DIR: Record<Handle, [number, number]> = {
  nw: [-1, -1], n: [0, -1], ne: [1, -1], e: [1, 0], se: [1, 1], s: [0, 1], sw: [-1, 1], w: [-1, 0],
};

export interface OverlayCallbacks {
  onLive: () => void; // geometry changed during a drag (refresh inspector)
  onCommit: () => void;
  toolbar: (action: ToolAction) => void;
}

export type ToolAction = 'parent' | 'duplicate' | 'delete' | 'ai' | 'swap' | 'lock';

const CSS_TEXT = `
:host{all:initial}
.layer{position:fixed;inset:0;pointer-events:none;z-index:2147483646;font:500 11px/1.2 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
.box{position:fixed;box-sizing:border-box;transform-origin:50% 50%}
.hover{border:1px dashed #3b82f6;border-radius:2px}
.sel{border:1.5px solid #3b82f6}
.h{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;background:#fff;border:1.5px solid #3b82f6;border-radius:3px;pointer-events:auto;box-sizing:border-box}
.h[data-h=n],.h[data-h=s]{width:18px;height:8px;margin:-4px 0 0 -9px;border-radius:4px}
.h[data-h=e],.h[data-h=w]{width:8px;height:18px;margin:-9px 0 0 -4px;border-radius:4px}
.rot{position:absolute;left:50%;top:-30px;width:14px;height:14px;margin-left:-7px;border-radius:99px;background:#3b82f6;pointer-events:auto;cursor:grab;box-shadow:0 0 0 3px #fff}
.rot::after{content:"";position:absolute;left:6px;top:14px;width:1.5px;height:16px;background:#3b82f6}
.rad{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:99px;background:#fff;border:1.5px solid #f59e0b;pointer-events:auto;cursor:nwse-resize;box-sizing:border-box}
.chip{position:fixed;padding:3px 7px;border-radius:5px;background:#3b82f6;color:#fff;white-space:nowrap;pointer-events:none;max-width:260px;overflow:hidden;text-overflow:ellipsis}
.chip.dim{background:#1e293b}
.bar{position:fixed;display:flex;gap:2px;padding:3px;border-radius:9px;background:#0f172a;box-shadow:0 8px 24px -8px rgba(0,0,0,.45);pointer-events:auto}
.bar button{all:unset;display:grid;place-items:center;height:26px;min-width:26px;padding:0 7px;border-radius:6px;color:#e2e8f0;cursor:pointer;font:600 11px/1 ui-sans-serif,system-ui,sans-serif;gap:5px;grid-auto-flow:column}
.bar button:hover{background:#1e293b;color:#fff}
.bar button.swap{background:#fff;color:#0f172a}
.bar button.swap:hover{background:#e2e8f0;color:#0f172a}
.bar button.ai{background:linear-gradient(#fff0,#fff0),#1d4ed8;color:#fff}
.bar svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.guide{position:fixed;background:#ec4899;pointer-events:none}
.guide.v{width:1px;top:0;bottom:0}
.guide.hz{height:1px;left:0;right:0}
.mbox{border:1.5px solid #3b82f6;border-radius:2px}
.grp{border:1px dashed #3b82f6;border-radius:4px}
.marq{position:fixed;border:1px solid #3b82f6;background:rgba(59,130,246,.10);border-radius:2px}
.bar button.locked{color:#fbbf24}
.seg{position:fixed;pointer-events:none;background:#ec4899}
.seg.dist{background:#f43f5e}
.seg.equal{background:#ec4899}
.seg-l{position:fixed;pointer-events:none;transform:translate(-50%,-50%);padding:1px 5px;border-radius:4px;background:#f43f5e;color:#fff;font:600 10px/14px ui-sans-serif,system-ui,sans-serif;white-space:nowrap}
.seg-l.equal{background:#ec4899}
.hidden{display:none!important}
`;

const ICON = {
  parent: '<svg viewBox="0 0 24 24"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',
  duplicate: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  delete: '<svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
  ai: '<svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  unlock: '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>',
  swap: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
};

let root: ShadowRoot;
let hoverEl: HTMLDivElement;
let selEl: HTMLDivElement;
let chip: HTMLDivElement;
let hoverChip: HTMLDivElement;
let bar: HTMLDivElement;
let radDot: HTMLDivElement;
let guideV: HTMLDivElement;
let guideH: HTMLDivElement;
let lockBtn: HTMLButtonElement;
let grpEl: HTMLDivElement;
let marqEl: HTMLDivElement;
let layerEl: HTMLDivElement;
const mboxes: HTMLDivElement[] = [];
const segPool: { line: HTMLDivElement; label: HTMLDivElement }[] = [];

function drawSegs(segs: Seg[]) {
  while (segPool.length < segs.length) segPool.push({ line: mk('div', 'seg hidden', layerEl), label: mk('div', 'seg-l hidden', layerEl) });
  segPool.forEach((p, i) => {
    const s = segs[i];
    p.line.classList.toggle('hidden', !s);
    p.label.classList.toggle('hidden', !s || !s.label);
    if (!s) return;
    const vertical = Math.abs(s.x1 - s.x2) < 0.5;
    const x = Math.min(s.x1, s.x2);
    const y = Math.min(s.y1, s.y2);
    p.line.className = `seg ${s.kind}`;
    p.line.style.left = `${vertical ? x - 0.5 : x}px`;
    p.line.style.top = `${vertical ? y : y - 0.5}px`;
    p.line.style.width = vertical ? '1px' : `${Math.abs(s.x2 - s.x1)}px`;
    p.line.style.height = vertical ? `${Math.abs(s.y2 - s.y1)}px` : '1px';
    if (s.label) {
      p.label.className = `seg-l ${s.kind}`;
      p.label.textContent = s.label;
      p.label.style.left = `${(s.x1 + s.x2) / 2}px`;
      p.label.style.top = `${(s.y1 + s.y2) / 2}px`;
    }
  });
}
let cb: OverlayCallbacks;

let selected: HTMLElement | null = null;
let group: HTMLElement[] = [];
let hovered: HTMLElement | null = null;
let visible = true;
let dragging = false;
let chipOverride = '';

const px = (v: string) => parseFloat(v) || 0;

function mk<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: Node): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  parent.appendChild(e);
  return e;
}

export function mountOverlay(callbacks: OverlayCallbacks) {
  cb = callbacks;
  const host = document.createElement('div');
  host.setAttribute(INTERNAL_ATTR, 'true');
  document.documentElement.appendChild(host);
  root = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = CSS_TEXT;
  root.appendChild(style);
  const layer = mk('div', 'layer', root);
  layerEl = layer;
  grpEl = mk('div', 'box grp hidden', layer);
  hoverEl = mk('div', 'box hover hidden', layer);
  selEl = mk('div', 'box sel hidden', layer);
  (Object.keys(HANDLE_DIR) as Handle[]).forEach((h) => {
    const d = mk('div', 'h', selEl);
    d.dataset.h = h;
    const [x, y] = HANDLE_DIR[h];
    d.style.left = `${(x + 1) * 50}%`;
    d.style.top = `${(y + 1) * 50}%`;
    d.style.cursor = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize' }[h];
    d.addEventListener('pointerdown', (e) => startResize(e, h));
  });
  const rot = mk('div', 'rot', selEl);
  rot.title = 'Girar (Shift = de 15 em 15°)';
  rot.addEventListener('pointerdown', startRotate);
  radDot = mk('div', 'rad', selEl);
  radDot.title = 'Arredondar cantos';
  radDot.addEventListener('pointerdown', startRadius);
  chip = mk('div', 'chip hidden', layer);
  hoverChip = mk('div', 'chip dim hidden', layer);
  bar = mk('div', 'bar hidden', layer);
  const btn = (action: ToolAction, title: string, text = '') => {
    const b = mk('button', action === 'ai' ? 'ai' : action === 'swap' ? 'swap' : action === 'lock' ? 'lockb' : action === 'parent' ? 'parent' : '', bar);
    b.title = title;
    b.innerHTML = ICON[action] + (text ? `<span>${text}</span>` : '');
    b.addEventListener('pointerdown', (e) => e.stopPropagation());
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      cb.toolbar(action);
    });
    return b;
  };
  btn('swap', 'Trocar esta seção por uma pronta (ou clique duas vezes no fundo dela)', 'Trocar');
  lockBtn = btn('lock', 'Travar / destravar');
  btn('parent', 'Selecionar o bloco de fora (Esc)');
  btn('duplicate', 'Duplicar (⌘D)');
  btn('delete', 'Apagar (Delete)');
  btn('ai', 'Pedir para a IA (só para o que o editor não faz)', 'IA');
  guideV = mk('div', 'guide v hidden', layer);
  guideH = mk('div', 'guide hz hidden', layer);
  marqEl = mk('div', 'marq hidden', layer);

  const loop = () => {
    render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

export function setSelected(el: HTMLElement | null, all: HTMLElement[] = el ? [el] : []) {
  selected = el;
  group = all;
}
export function setHovered(el: HTMLElement | null) {
  hovered = el;
}
export function setOverlayVisible(v: boolean) {
  visible = v;
}
export function isDragging() {
  return dragging;
}

interface Geo {
  cx: number;
  cy: number;
  w: number;
  h: number;
  angle: number; // degrees
}

function readAngle(el: Element): number {
  const r = getComputedStyle(el).rotate;
  if (!r || r === 'none') return 0;
  const m = r.match(/(-?[\d.]+)deg/);
  if (m) return parseFloat(m[1]);
  const t = r.match(/(-?[\d.]+)turn/);
  return t ? parseFloat(t[1]) * 360 : 0;
}

function readScale(el: Element): [number, number] {
  const s = getComputedStyle(el).scale;
  if (!s || s === 'none') return [1, 1];
  const p = s.split(/\s+/).map(Number);
  return [p[0] || 1, p[1] ?? p[0] ?? 1];
}

function readTranslate(el: Element): [number, number] {
  const t = getComputedStyle(el).translate;
  if (!t || t === 'none') return [0, 0];
  const p = t.split(/\s+/);
  return [px(p[0]), px(p[1] || '0')];
}

function geoOf(el: Element): Geo {
  const r = el.getBoundingClientRect();
  const angle = readAngle(el);
  const [sx, sy] = readScale(el);
  let w = (el as HTMLElement).offsetWidth;
  let h = (el as HTMLElement).offsetHeight;
  if (!w && !h) {
    w = r.width;
    h = r.height;
  } else {
    w *= sx;
    h *= sy;
  }
  if (!angle) {
    w = r.width;
    h = r.height;
  }
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w, h, angle };
}

function place(box: HTMLDivElement, g: Geo) {
  box.style.left = `${g.cx - g.w / 2}px`;
  box.style.top = `${g.cy - g.h / 2}px`;
  box.style.width = `${g.w}px`;
  box.style.height = `${g.h}px`;
  box.style.transform = g.angle ? `rotate(${g.angle}deg)` : '';
}

function render() {
  const showSel = visible && selected && selected.isConnected;
  const live = group.filter((g) => g.isConnected);
  const multi = live.length > 1;
  selEl.classList.toggle('hidden', !showSel);
  chip.classList.toggle('hidden', !showSel);
  bar.classList.toggle('hidden', !showSel || dragging || selected === document.body);
  bar.querySelector('.swap')?.classList.toggle('hidden', multi || !selected || kindOf(selected) !== 'section');
  bar.querySelectorAll('.ai,.parent').forEach((n) => n.classList.toggle('hidden', multi));
  const anyFree = live.some((g) => !lockedByHand(g));
  lockBtn.innerHTML = anyFree ? ICON.unlock : ICON.lock;
  lockBtn.classList.toggle('locked', !anyFree);
  lockBtn.title = anyFree
    ? selected && kindOf(selected) === 'section'
      ? 'Travar a seção inteira (com tudo o que está dentro)'
      : 'Travar com tudo o que está dentro (não sai do lugar sem querer)'
    : 'Destravar';
  // the other selected elements + a dashed box around all of them
  while (mboxes.length < live.length) mboxes.push(mk('div', 'box mbox hidden', layerEl));
  mboxes.forEach((b, i) => {
    const el = live[i];
    const on = visible && multi && !!el && el !== selected;
    b.classList.toggle('hidden', !on);
    if (on) place(b, geoOf(el));
  });
  grpEl.classList.toggle('hidden', !(visible && multi));
  if (visible && multi) {
    const rs = live.map((g) => g.getBoundingClientRect());
    const L = Math.min(...rs.map((r) => r.left)) - 4;
    const T = Math.min(...rs.map((r) => r.top)) - 4;
    const R = Math.max(...rs.map((r) => r.right)) + 4;
    const B = Math.max(...rs.map((r) => r.bottom)) + 4;
    place(grpEl, { cx: (L + R) / 2, cy: (T + B) / 2, w: R - L, h: B - T, angle: 0 });
  }
  const showHover = visible && hovered && hovered !== selected && !group.includes(hovered) && hovered.isConnected && !dragging;
  hoverEl.classList.toggle('hidden', !showHover);
  hoverChip.classList.toggle('hidden', !showHover);

  if (showHover && hovered) {
    const g = geoOf(hovered);
    place(hoverEl, g);
    hoverChip.textContent = labelOf(hovered);
    hoverChip.style.left = `${Math.max(4, g.cx - g.w / 2)}px`;
    hoverChip.style.top = `${Math.max(4, g.cy - g.h / 2 - 22)}px`;
  }
  if (!showSel || !selected) return;

  const g = geoOf(selected);
  place(selEl, g);
  const isBody = selected === document.body;
  const fixed = isBody || g.w < 14 || multi || isLocked(selected);
  selEl.querySelectorAll<HTMLElement>('.h,.rot,.rad').forEach((n) => n.classList.toggle('hidden', fixed));
  // radius dot sits on the diagonal from the top-left corner
  const r = Math.min(px(getComputedStyle(selected).borderTopLeftRadius), Math.min(g.w, g.h) / 2);
  const off = Math.max(10, r * 0.29 + 10);
  radDot.style.left = `${off}px`;
  radDot.style.top = `${off}px`;

  chip.textContent =
    chipOverride ||
    (multi
      ? `${live.length} selecionados`
      : `${lockedByHand(selected) && !isBody ? '🔒 ' : ''}${labelOf(selected)} · ${Math.round(g.w)}×${Math.round(g.h)}`);
  const top = g.cy - g.h / 2;
  chip.style.left = `${Math.max(4, g.cx - g.w / 2)}px`;
  chip.style.top = `${top > 26 ? top - 22 : g.cy + g.h / 2 + 6}px`;
  // Toolbar: top-right above the box, but never over the rotate knob (top-center).
  const bw = bar.offsetWidth || 150;
  const bh = bar.offsetHeight || 32;
  const right = g.cx + g.w / 2;
  const bottom = g.cy + g.h / 2;
  let bx = Math.min(window.innerWidth - bw - 6, Math.max(6, right - bw));
  let by = top - bh - 10;
  const coversKnob = bx < g.cx + 16 && bx + bw > g.cx - 16;
  if (top < bh + 40 || coversKnob) {
    if (right + 10 + bw < window.innerWidth - 6) {
      bx = right + 10; // beside the box, top-aligned
      by = Math.max(6, top);
    } else {
      by = Math.min(window.innerHeight - bh - 6, bottom + 12); // below the box
    }
  }
  bar.style.left = `${bx}px`;
  bar.style.top = `${by}px`;
}

// ── Drag helpers ──
function track(e: PointerEvent, onMove: (ev: PointerEvent) => void, onUp: (ev: PointerEvent) => void) {
  e.preventDefault();
  e.stopPropagation();
  dragging = true;
  const target = e.target as Element;
  try {
    target.setPointerCapture(e.pointerId);
  } catch {}
  const move = (ev: PointerEvent) => {
    onMove(ev);
    cb.onLive();
  };
  const up = (ev: PointerEvent) => {
    target.removeEventListener('pointermove', move as EventListener);
    target.removeEventListener('pointerup', up as EventListener);
    target.removeEventListener('pointercancel', up as EventListener);
    dragging = false;
    chipOverride = '';
    guideV.classList.add('hidden');
    guideH.classList.add('hidden');
    onUp(ev);
    cb.onCommit();
  };
  target.addEventListener('pointermove', move as EventListener);
  target.addEventListener('pointerup', up as EventListener);
  target.addEventListener('pointercancel', up as EventListener);
}

const rad = (d: number) => (d * Math.PI) / 180;
const rotateVec = (x: number, y: number, deg: number): [number, number] => {
  const a = rad(deg);
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};

// ── Move (started by the canvas when the user drags a selected element) ──
export function startMove(e: PointerEvent, target: HTMLElement | HTMLElement[]) {
  const els = (Array.isArray(target) ? target : [target]).filter((x) => !isLocked(x));
  if (!els.length) return;
  const t0 = els.map(readTranslate);
  const rs = els.map((x) => x.getBoundingClientRect());
  const r0 = {
    left: Math.min(...rs.map((r) => r.left)),
    top: Math.min(...rs.map((r) => r.top)),
    right: Math.max(...rs.map((r) => r.right)),
    bottom: Math.max(...rs.map((r) => r.bottom)),
    width: 0,
    height: 0,
  };
  r0.width = r0.right - r0.left;
  r0.height = r0.bottom - r0.top;
  const ctx = snapContext(els);
  const sx = e.clientX;
  const sy = e.clientY;
  els.forEach((x) => styleBegin(x, ['translate']));
  dragging = true;
  const move = (ev: PointerEvent) => {
    let dx = ev.clientX - sx;
    let dy = ev.clientY - sy;
    if (ev.shiftKey) Math.abs(dx) > Math.abs(dy) ? (dy = 0) : (dx = 0);
    // ⌥ = no pull (distances still show)
    const snap = solveSnap({ left: r0.left + dx, top: r0.top + dy, right: r0.right + dx, bottom: r0.bottom + dy }, ctx, !ev.altKey);
    if (!ev.shiftKey || dx !== 0) dx += snap.sx;
    if (!ev.shiftKey || dy !== 0) dy += snap.sy;
    drawSegs(snap.segs);
    els.forEach((x, i) => {
      const nx = Math.round(t0[i][0] + dx);
      const ny = Math.round(t0[i][1] + dy);
      stylePreview(x, { translate: nx || ny ? `${nx}px ${ny}px` : '' });
    });
    chipOverride = els.length > 1 ? `${els.length} itens · ${Math.round(dx)}, ${Math.round(dy)}` : `x ${Math.round(t0[0][0] + dx)} · y ${Math.round(t0[0][1] + dy)}`;
    cb.onLive();
  };
  const up = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    dragging = false;
    chipOverride = '';
    guideV.classList.add('hidden');
    guideH.classList.add('hidden');
    drawSegs([]);
    grouped(() => els.forEach((x) => styleCommit(x)));
    cb.onCommit();
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

// ── Resize: keeps the opposite edge/corner fixed, works rotated ──
function startResize(e: PointerEvent, h: Handle) {
  const el = selected;
  if (!el) return;
  const [hx, hy] = HANDLE_DIR[h];
  const g0 = geoOf(el);
  const cs = getComputedStyle(el);
  const kind = kindOf(el);
  const [sx, sy] = readScale(el);
  const borderBox = cs.boxSizing === 'border-box';
  const extraW = borderBox ? 0 : px(cs.paddingLeft) + px(cs.paddingRight) + px(cs.borderLeftWidth) + px(cs.borderRightWidth);
  const extraH = borderBox ? 0 : px(cs.paddingTop) + px(cs.paddingBottom) + px(cs.borderTopWidth) + px(cs.borderBottomWidth);
  const w0 = g0.w;
  const h0 = g0.h;
  const font0 = px(cs.fontSize);
  const isCorner = hx !== 0 && hy !== 0;
  const textScale = kind === 'text' && isCorner;
  const anchorOf = (g: Geo): [number, number] => {
    const [ax, ay] = rotateVec((-hx * g.w) / 2, (-hy * g.h) / 2, g.angle);
    return [g.cx + ax, g.cy + ay];
  };
  const anchor0 = anchorOf(g0);
  const props = ['width', 'height', 'max-width', 'min-height', 'translate', 'font-size', 'flex-shrink'];
  styleBegin(el, props);
  const p0 = [e.clientX, e.clientY];

  track(
    e,
    (ev) => {
      const [lx, ly] = rotateVec(ev.clientX - p0[0], ev.clientY - p0[1], -g0.angle);
      let w = Math.max(8, w0 + hx * lx);
      let hh = Math.max(8, h0 + hy * ly);
      const keepAspect = kind === 'image' || kind === 'icon' ? !ev.shiftKey : ev.shiftKey;
      if (keepAspect && isCorner) {
        const k = Math.max(w / w0, hh / h0);
        w = w0 * k;
        hh = h0 * k;
      }
      const styles: Record<string, string> = {};
      if (textScale) {
        const k = w / w0;
        styles['font-size'] = `${Math.max(6, Math.round(font0 * k * 10) / 10)}px`;
        styles.width = `${Math.round(w / sx - extraW)}px`;
      } else {
        if (hx !== 0) {
          styles.width = `${Math.round(w / sx - extraW)}px`;
          styles['max-width'] = 'none';
          styles['flex-shrink'] = '0';
        }
        if (hy !== 0 && kind !== 'text') {
          styles.height = `${Math.round(hh / sy - extraH)}px`;
          styles['min-height'] = '0px';
        }
      }
      stylePreview(el, styles);
      // compensate so the anchor stays where it was
      const g1 = geoOf(el);
      const a1 = anchorOf(g1);
      const [tx, ty] = readTranslate(el);
      if (!ev.altKey) {
        const nx = Math.round(tx + anchor0[0] - a1[0]);
        const ny = Math.round(ty + anchor0[1] - a1[1]);
        stylePreview(el, { translate: nx || ny ? `${nx}px ${ny}px` : '' });
      }
      chipOverride = textScale ? `fonte ${styles['font-size']}` : `${Math.round(w)} × ${Math.round(hh)}`;
    },
    () => styleCommit(el)
  );
}

function startRotate(e: PointerEvent) {
  const el = selected;
  if (!el) return;
  const g = geoOf(el);
  const a0 = Math.atan2(e.clientY - g.cy, e.clientX - g.cx);
  const start = g.angle;
  styleBegin(el, ['rotate']);
  track(
    e,
    (ev) => {
      let a = start + ((Math.atan2(ev.clientY - g.cy, ev.clientX - g.cx) - a0) * 180) / Math.PI;
      if (ev.shiftKey) a = Math.round(a / 15) * 15;
      else for (const s of [0, 90, 180, 270, -90, -180, -270, 360]) if (Math.abs(a - s) < 3) a = s;
      a = Math.round(a * 10) / 10;
      stylePreview(el, { rotate: a ? `${a}deg` : '' });
      chipOverride = `${a}°`;
    },
    () => styleCommit(el)
  );
}

function startRadius(e: PointerEvent) {
  const el = selected;
  if (!el) return;
  const g = geoOf(el);
  const max = Math.min(g.w, g.h) / 2;
  const r0 = px(getComputedStyle(el).borderTopLeftRadius);
  const p0 = [e.clientX, e.clientY];
  styleBegin(el, ['border-radius']);
  track(
    e,
    (ev) => {
      const [lx, ly] = rotateVec(ev.clientX - p0[0], ev.clientY - p0[1], -g.angle);
      const d = (lx + ly) / 2 / 0.29;
      const r = Math.round(Math.max(0, Math.min(max, r0 + d)));
      stylePreview(el, { 'border-radius': `${r}px` });
      chipOverride = `raio ${r}px`;
    },
    () => styleCommit(el)
  );
}

// ── Drag-rectangle selection (Canva/Windows): starts on empty space or on something locked ──
export function startMarquee(e: PointerEvent, onRect: (r: { left: number; top: number; right: number; bottom: number }, final: boolean) => void) {
  const sx = e.clientX;
  const sy = e.clientY;
  dragging = true;
  marqEl.classList.remove('hidden');
  const rectOf = (ev: PointerEvent) => ({
    left: Math.min(sx, ev.clientX),
    top: Math.min(sy, ev.clientY),
    right: Math.max(sx, ev.clientX),
    bottom: Math.max(sy, ev.clientY),
  });
  const move = (ev: PointerEvent) => {
    const r = rectOf(ev);
    marqEl.style.left = `${r.left}px`;
    marqEl.style.top = `${r.top}px`;
    marqEl.style.width = `${r.right - r.left}px`;
    marqEl.style.height = `${r.bottom - r.top}px`;
    onRect(r, false);
  };
  const up = (ev: PointerEvent) => {
    window.removeEventListener('pointermove', move, true);
    window.removeEventListener('pointerup', up, true);
    dragging = false;
    marqEl.classList.add('hidden');
    onRect(rectOf(ev), true);
    cb.onCommit();
  };
  move(e);
  window.addEventListener('pointermove', move, true);
  window.addEventListener('pointerup', up, true);
}
