'use client';

import { childSelection, commands, parentSelection } from '@sb/ops';
import { selectableFilter, type EditorState } from './store';

const isTyping = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
};

/** Atalhos do editor. Ligado na janela principal e dentro do iframe. */
export function handleShortcut(e: KeyboardEvent, get: () => EditorState) {
  const s = get();
  if (s.view !== 'edit') return;
  const mod = e.metaKey || e.ctrlKey;
  const key = e.key.toLowerCase();

  if (mod && key === 'z') {
    e.preventDefault();
    return e.shiftKey ? s.redo() : s.undo();
  }
  if (mod && key === 'y') {
    e.preventDefault();
    return s.redo();
  }
  if (isTyping(e.target) || !s.selected) return;

  const id = s.selected;
  const filter = selectableFilter(s);
  const advanced = s.editMode === 'advanced';

  if (e.key === 'Escape') {
    e.preventDefault();
    return s.select(parentSelection(s.doc, id, filter));
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    const child = childSelection(s.doc, id, filter);
    if (child) return s.select(child);
    const node = s.doc.nodes[id];
    if (node && (node.type === 'text' || node.type === 'button') && !node.locked) s.setEditingText(id);
    return;
  }
  if (!advanced) return;
  if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    return s.dispatch(commands.remove(s.doc, id), { select: null });
  }
  if (mod && key === 'd') {
    e.preventDefault();
    const dup = commands.duplicate(s.doc, id);
    if (dup) s.dispatch(dup.tx, { select: dup.newId });
    return;
  }
  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault();
    return s.dispatch(commands.moveBy(s.doc, id, e.key === 'ArrowUp' ? -1 : 1));
  }
}
