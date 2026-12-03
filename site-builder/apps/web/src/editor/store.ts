'use client';

import { create } from 'zustand';
import type { Breakpoint, NodeId, ResponsiveStyle, SiteDocument } from '@sb/schema';
import { commit, emptyHistory, redo, undo, type EditMode, type History, type Transaction } from '@sb/ops';

export type Viewport = Breakpoint;
export type LeftTab = 'layers' | 'add' | 'tokens';
export type InspectorTab = 'style' | 'layout';

interface Toast {
  id: number;
  text: string;
  kind: 'error' | 'info';
}

export interface EditorState {
  doc: SiteDocument;
  history: History;
  pageId: NodeId;
  selected: NodeId | null;
  hovered: NodeId | null;
  /** Texto em edição direta no canvas. */
  editingText: NodeId | null;
  viewport: Viewport;
  /** Editar mostra seleção e painéis; Ver navega como visitante. */
  view: 'edit' | 'preview';
  editMode: EditMode;
  leftTab: LeftTab;
  inspectorTab: InspectorTab;
  styleClipboard: ResponsiveStyle | null;
  toast: Toast | null;

  load(doc: SiteDocument): void;
  dispatch(tx: Transaction | null, opts?: { mergeKey?: string; select?: NodeId | null }): boolean;
  undo(): void;
  redo(): void;
  select(id: NodeId | null): void;
  hover(id: NodeId | null): void;
  setEditingText(id: NodeId | null): void;
  setViewport(v: Viewport): void;
  setView(v: 'edit' | 'preview'): void;
  setEditMode(m: EditMode): void;
  setLeftTab(t: LeftTab): void;
  setInspectorTab(t: InspectorTab): void;
  copyStyle(style: ResponsiveStyle): void;
  notify(text: string, kind?: Toast['kind']): void;
}

const keepIfExists = (doc: SiteDocument, id: NodeId | null) => (id && doc.nodes[id] ? id : null);

export const useEditor = create<EditorState>()((set, get) => ({
  doc: null as unknown as SiteDocument,
  history: emptyHistory(),
  pageId: '',
  selected: null,
  hovered: null,
  editingText: null,
  viewport: 'base',
  view: 'edit',
  editMode: 'advanced',
  leftTab: 'layers',
  inspectorTab: 'style',
  styleClipboard: null,
  toast: null,

  load: (doc) => set({ doc, history: emptyHistory(), pageId: doc.pages[0]!, selected: null, hovered: null }),

  dispatch: (tx, opts = {}) => {
    if (!tx) return false;
    const { doc, history, editMode } = get();
    const r = commit(doc, history, tx, { mode: editMode, mergeKey: opts.mergeKey });
    if (!r.ok) {
      get().notify(r.error, 'error');
      return false;
    }
    const selected = opts.select !== undefined ? opts.select : get().selected;
    set({ doc: r.doc, history: r.history, selected: keepIfExists(r.doc, selected), hovered: keepIfExists(r.doc, get().hovered) });
    return true;
  },

  undo: () => {
    const r = undo(get().doc, get().history);
    if (!r.ok) return get().notify(r.error, 'error');
    set({ doc: r.doc, history: r.history, selected: keepIfExists(r.doc, get().selected), hovered: null });
  },

  redo: () => {
    const r = redo(get().doc, get().history);
    if (!r.ok) return get().notify(r.error, 'error');
    set({ doc: r.doc, history: r.history, selected: keepIfExists(r.doc, get().selected), hovered: null });
  },

  select: (id) => set({ selected: id, editingText: null }),
  hover: (id) => (get().hovered === id ? undefined : set({ hovered: id })),
  setEditingText: (id) => set({ editingText: id }),
  setViewport: (viewport) => set({ viewport }),
  setView: (view) => set({ view, hovered: null, editingText: null }),
  setEditMode: (editMode) => set({ editMode, selected: null, hovered: null }),
  setLeftTab: (leftTab) => set({ leftTab }),
  setInspectorTab: (inspectorTab) => set({ inspectorTab }),
  copyStyle: (style) => {
    set({ styleClipboard: structuredClone(style) });
    get().notify('Estilo copiado');
  },
  notify: (text, kind = 'info') => set({ toast: { id: Date.now(), text, kind } }),
}));

/** No modo simples só nós com slot podem ser selecionados. */
export function selectableFilter(state: Pick<EditorState, 'doc' | 'editMode'>) {
  if (state.editMode === 'advanced') return () => true;
  return (id: NodeId) => !!state.doc.nodes[id]?.slots?.length;
}
