'use client';

import { useEffect, useState } from 'react';
import {
  ChevronRight,
  Eye,
  EyeOff,
  Frame,
  Image as ImageIcon,
  LayoutGrid,
  Lock,
  Minus,
  MousePointerClick,
  PanelTop,
  Rows3,
  Shapes,
  Square,
  Star,
  Type,
  type LucideIcon,
} from 'lucide-react';
import { commands } from '@sb/ops';
import { displayName, pathTo, type NodeId, type NodeType } from '@sb/schema';
import { selectableFilter, useEditor } from './store';

export const TYPE_ICONS: Record<NodeType, LucideIcon> = {
  page: Frame,
  section: PanelTop,
  stack: Rows3,
  grid: LayoutGrid,
  card: Square,
  text: Type,
  image: ImageIcon,
  button: MousePointerClick,
  icon: Star,
  shape: Shapes,
  divider: Minus,
};

export function Layers() {
  const doc = useEditor((s) => s.doc);
  const pageId = useEditor((s) => s.pageId);
  const selected = useEditor((s) => s.selected);
  const [open, setOpen] = useState<Set<NodeId>>(() => new Set());

  // Abre o caminho até o nó selecionado no canvas.
  useEffect(() => {
    if (!selected || !doc.nodes[selected]) return;
    setOpen((prev) => {
      const next = new Set(prev);
      pathTo(doc, selected).slice(0, -1).forEach((id) => next.add(id));
      return next;
    });
  }, [selected, doc]);

  const toggle = (id: NodeId) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="layers" role="tree" aria-label="Camadas">
      {doc.nodes[pageId]!.children.map((id) => (
        <LayerRow key={id} id={id} depth={0} open={open} toggle={toggle} />
      ))}
    </div>
  );
}

function LayerRow({ id, depth, open, toggle }: { id: NodeId; depth: number; open: Set<NodeId>; toggle: (id: NodeId) => void }) {
  const state = useEditor();
  const { doc, selected, hovered, select, hover, dispatch, editMode } = state;
  const node = doc.nodes[id];
  if (!node) return null;
  const Icon = TYPE_ICONS[node.type];
  const isOpen = open.has(id);
  const hasKids = node.children.length > 0;
  const selectable = selectableFilter(state)(id);

  return (
    <>
      <div
        role="treeitem"
        aria-selected={selected === id}
        aria-expanded={hasKids ? isOpen : undefined}
        className={`layer${selected === id ? ' is-selected' : ''}${hovered === id ? ' is-hovered' : ''}${node.hidden ? ' is-hidden' : ''}${selectable ? '' : ' is-disabled'}`}
        style={{ paddingLeft: 8 + depth * 14 }}
        onClick={() => selectable && select(id)}
        onMouseEnter={() => selectable && hover(id)}
        onMouseLeave={() => hover(null)}
      >
        <button
          type="button"
          className={`layer__twisty${hasKids ? '' : ' is-empty'}${isOpen ? ' is-open' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            if (hasKids) toggle(id);
          }}
          aria-label={isOpen ? 'Recolher' : 'Expandir'}
          tabIndex={-1}
        >
          <ChevronRight size={12} />
        </button>
        <Icon size={13} className="layer__icon" />
        <span className="layer__name">{displayName(node)}</span>
        {editMode === 'advanced' && (
          <span className="layer__actions">
            <button
              type="button"
              title={node.hidden ? 'Mostrar' : 'Ocultar'}
              className={node.hidden ? 'is-on' : ''}
              onClick={(e) => {
                e.stopPropagation();
                dispatch(commands.toggle(doc, id, 'hidden'));
              }}
            >
              {node.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
            </button>
            <button
              type="button"
              title={node.locked ? 'Destravar' : 'Travar'}
              className={node.locked ? 'is-on' : ''}
              onClick={(e) => {
                e.stopPropagation();
                dispatch(commands.toggle(doc, id, 'locked'));
              }}
            >
              <Lock size={12} />
            </button>
          </span>
        )}
      </div>
      {hasKids && isOpen && node.children.map((c) => <LayerRow key={c} id={c} depth={depth + 1} open={open} toggle={toggle} />)}
    </>
  );
}
