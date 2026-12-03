'use client';

import { ArrowDown, ArrowUp, Copy, EyeOff, Lock, LockOpen, Sparkles, Trash2 } from 'lucide-react';
import { commands } from '@sb/ops';
import { TYPE_LABELS, displayName } from '@sb/schema';
import { useEditor } from './store';

/** Barra sobre o nó selecionado. No modo simples mostra só o nome. */
export function FloatingBar({ rect }: { rect: { top: number; left: number; width: number } }) {
  const doc = useEditor((s) => s.doc);
  const id = useEditor((s) => s.selected);
  const editMode = useEditor((s) => s.editMode);
  const dispatch = useEditor((s) => s.dispatch);
  const node = id ? doc.nodes[id] : null;
  if (!node || !id) return null;

  const above = rect.top > 40;
  const style = { top: above ? rect.top - 36 : rect.top + 6, left: Math.max(6, rect.left) };
  const advanced = editMode === 'advanced';
  const siblings = node.parent ? doc.nodes[node.parent]!.children : [];
  const index = siblings.indexOf(id);

  return (
    <div className="floating-bar" style={style} onMouseDown={(e) => e.preventDefault()}>
      <span className="floating-bar__label">
        {TYPE_LABELS[node.type]}
        {node.name || node.type === 'text' || node.type === 'button' ? <em> · {displayName(node)}</em> : null}
      </span>
      {advanced && (
        <>
          <span className="floating-bar__sep" />
          <IconBtn title="Mover para cima (Alt ↑)" disabled={index <= 0 || !!node.locked} onClick={() => dispatch(commands.moveBy(doc, id, -1))}>
            <ArrowUp size={14} />
          </IconBtn>
          <IconBtn title="Mover para baixo (Alt ↓)" disabled={index >= siblings.length - 1 || !!node.locked} onClick={() => dispatch(commands.moveBy(doc, id, 1))}>
            <ArrowDown size={14} />
          </IconBtn>
          <IconBtn
            title="Duplicar (Ctrl/Cmd D)"
            onClick={() => {
              const dup = commands.duplicate(doc, id);
              if (dup) dispatch(dup.tx, { select: dup.newId });
            }}
          >
            <Copy size={14} />
          </IconBtn>
          <IconBtn title={node.locked ? 'Destravar' : 'Travar'} active={!!node.locked} onClick={() => dispatch(commands.toggle(doc, id, 'locked'))}>
            {node.locked ? <Lock size={14} /> : <LockOpen size={14} />}
          </IconBtn>
          <IconBtn title="Ocultar" onClick={() => dispatch(commands.toggle(doc, id, 'hidden'), { select: null })}>
            <EyeOff size={14} />
          </IconBtn>
          <IconBtn title="Excluir (Delete)" danger disabled={!!node.locked} onClick={() => dispatch(commands.remove(doc, id), { select: null })}>
            <Trash2 size={14} />
          </IconBtn>
          <span className="floating-bar__sep" />
          <IconBtn title="IA contextual: chega na fase 3" disabled>
            <Sparkles size={14} />
          </IconBtn>
        </>
      )}
    </div>
  );
}

function IconBtn(props: { title: string; onClick?: () => void; disabled?: boolean; active?: boolean; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className={`icon-btn${props.active ? ' is-active' : ''}${props.danger ? ' is-danger' : ''}`}
      title={props.title}
      aria-label={props.title}
      disabled={props.disabled}
      onClick={props.onClick}
    >
      {props.children}
    </button>
  );
}

export { IconBtn };
