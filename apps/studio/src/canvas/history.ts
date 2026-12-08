// Undo/redo. Style edits are recorded as property diffs (cheap, keep listeners intact);
// structural edits record the innerHTML of the container that changed.
import { byId, idOf } from './dom';

type StyleEntry = { type: 'style'; id: string; before: Record<string, string>; after: Record<string, string> };
type DomEntry = { type: 'dom'; id: string; before: string; after: string };
type RootEntry = { type: 'root'; before: Record<string, string>; after: Record<string, string> };
type TextItem = { node: Element; kind: 'css' | 'style'; before: string; after: string };
type TextEntry = { type: 'text'; items: TextItem[] };
type MultiEntry = { type: 'multi'; parts: Entry[] };
type AttrEntry = { type: 'attr'; id: string; name: string; before: string | null; after: string | null };
type Entry = StyleEntry | DomEntry | RootEntry | TextEntry | MultiEntry | AttrEntry;

const undoStack: Entry[] = [];
const redoStack: Entry[] = [];
let dirty = false;
let onChange: () => void = () => {};

export function setHistoryListener(fn: () => void) {
  onChange = fn;
}

export function historyState() {
  return { canUndo: undoStack.length > 0, canRedo: redoStack.length > 0, dirty };
}

export function markClean() {
  dirty = false;
  onChange();
}

let group: Entry[] | null = null;
/** Everything pushed inside fn becomes one undo step. */
export function grouped(fn: () => void) {
  const outer = group;
  group = [];
  try {
    fn();
  } finally {
    const parts = group;
    group = outer;
    if (parts.length === 1) push(parts[0]);
    else if (parts.length) push({ type: 'multi', parts });
  }
}

function push(e: Entry) {
  if (group) {
    group.push(e);
    return;
  }
  undoStack.push(e);
  if (undoStack.length > 200) undoStack.shift();
  redoStack.length = 0;
  dirty = true;
  onChange();
}

function applyStyles(el: HTMLElement | SVGElement, map: Record<string, string>) {
  for (const [k, v] of Object.entries(map)) {
    if (v) el.style.setProperty(k, v);
    else el.style.removeProperty(k);
  }
}

// ── Style transactions: preview many times (slider/drag), commit once → one undo step ──
const tx = new Map<string, Record<string, string>>(); // id → original inline values

export function styleBegin(el: HTMLElement | SVGElement, props: string[]) {
  const id = idOf(el);
  const orig = tx.get(id) || {};
  for (const p of props) if (!(p in orig)) orig[p] = el.style.getPropertyValue(p);
  tx.set(id, orig);
}

export function stylePreview(el: HTMLElement | SVGElement, styles: Record<string, string>) {
  styleBegin(el, Object.keys(styles));
  applyStyles(el, styles);
}

export function styleCommit(el: HTMLElement | SVGElement, styles?: Record<string, string>) {
  if (styles) stylePreview(el, styles);
  const id = idOf(el);
  const before = tx.get(id) || {};
  tx.delete(id);
  const after: Record<string, string> = {};
  let changed = false;
  for (const p of Object.keys(before)) {
    after[p] = el.style.getPropertyValue(p);
    if (after[p] !== before[p]) changed = true;
  }
  if (changed) push({ type: 'style', id, before, after });
}

// ── :root token transactions ──
const rootTx: Record<string, string> = {};
export function tokenPreview(name: string, value: string) {
  const root = document.documentElement;
  if (!(name in rootTx)) rootTx[name] = root.style.getPropertyValue(name);
  root.style.setProperty(name, value);
}
/** Undo previews that were never committed. */
export function tokenCancel(names: string[]) {
  const root = document.documentElement;
  for (const n of names) {
    if (!(n in rootTx)) continue;
    if (rootTx[n]) root.style.setProperty(n, rootTx[n]);
    else root.style.removeProperty(n);
    delete rootTx[n];
  }
}
/** Several tokens as one undo step (themes). */
/** A whole theme as one undo step: :root variables plus rewritten CSS text / style attributes. */
export function themeCommit(vals: Record<string, string>, items: TextItem[]) {
  const before: Record<string, string> = {};
  for (const [n, v] of Object.entries(vals)) {
    tokenPreview(n, v);
    before[n] = rootTx[n];
    delete rootTx[n];
  }
  const parts: Entry[] = [];
  if (items.length) parts.push({ type: 'text', items });
  if (Object.keys(vals).length) parts.push({ type: 'root', before, after: { ...vals } });
  if (parts.length) push({ type: 'multi', parts });
}
export type { TextItem };
export function tokenCommit(name: string, value: string) {
  tokenPreview(name, value);
  const before = { [name]: rootTx[name] };
  delete rootTx[name];
  push({ type: 'root', before, after: { [name]: value } });
}

// ── One attribute (lock, effects, motion): cheap, keeps the element and its listeners ──
export function attrSet(el: Element, name: string, value: string | null) {
  const before = el.getAttribute(name);
  if (before === value) return;
  if (value === null) el.removeAttribute(name);
  else el.setAttribute(name, value);
  push({ type: 'attr', id: idOf(el), name, before, after: value });
}

// ── Structural changes ──
export function domChange(container: Element, mutate: () => void) {
  const id = idOf(container);
  const before = container.innerHTML;
  mutate();
  const after = container.innerHTML;
  if (before !== after) push({ type: 'dom', id, before, after });
}

/** Record a change that already happened (e.g. inline text editing). */
export function domRecord(container: Element, before: string) {
  const after = container.innerHTML;
  if (before !== after) push({ type: 'dom', id: idOf(container), before, after });
}

function apply(e: Entry, dir: 'before' | 'after'): string | null {
  if (e.type === 'style') {
    const el = byId(e.id);
    if (el) applyStyles(el, e[dir]);
    return e.id;
  }
  if (e.type === 'text') {
    for (const it of e.items) {
      if (it.kind === 'css') it.node.textContent = it[dir];
      else if (it[dir]) it.node.setAttribute('style', it[dir]);
      else it.node.removeAttribute('style');
    }
    return null;
  }
  if (e.type === 'multi') {
    const parts = dir === 'before' ? [...e.parts].reverse() : e.parts;
    for (const p of parts) apply(p, dir);
    return null;
  }
  if (e.type === 'attr') {
    const el = byId(e.id);
    const v = e[dir];
    if (el) v === null ? el.removeAttribute(e.name) : el.setAttribute(e.name, v);
    return e.id;
  }
  if (e.type === 'root') {
    const root = document.documentElement;
    for (const [k, v] of Object.entries(e[dir])) v ? root.style.setProperty(k, v) : root.style.removeProperty(k);
    return null;
  }
  const el = byId(e.id);
  if (el) el.innerHTML = e[dir];
  return e.id;
}

export function undo(): string | null {
  const e = undoStack.pop();
  if (!e) return null;
  const id = apply(e, 'before');
  redoStack.push(e);
  dirty = true;
  onChange();
  return id;
}

export function redo(): string | null {
  const e = redoStack.pop();
  if (!e) return null;
  const id = apply(e, 'after');
  undoStack.push(e);
  dirty = true;
  onChange();
  return id;
}
