'use client';

import { commands, insertionPoint } from '@sb/ops';
import { TYPE_LABELS } from '@sb/schema';
import { ELEMENTS, SECTIONS, SHAPES, type CatalogItem } from './catalog';
import { TYPE_ICONS } from './Layers';
import { useEditor } from './store';

/**
 * Inserção por clique: o bloco entra junto da seleção atual (dentro do container
 * selecionado ou logo depois do elemento). Arrastar e soltar entra na próxima etapa.
 */
export function AddPanel() {
  const doc = useEditor((s) => s.doc);
  const pageId = useEditor((s) => s.pageId);
  const selected = useEditor((s) => s.selected);
  const dispatch = useEditor((s) => s.dispatch);
  const notify = useEditor((s) => s.notify);

  const add = (item: CatalogItem) => {
    const at = insertionPoint(doc, selected, pageId, item.node);
    if (!at) return notify(`Selecione uma seção ou container para adicionar ${item.label.toLowerCase()}`, 'error');
    const { tx, newId } = commands.insert(doc, item.node, at, `Adicionar ${item.label.toLowerCase()}`);
    dispatch(tx, { select: newId });
  };

  const target = selected ? doc.nodes[selected] : null;

  return (
    <div className="add-panel">
      <p className="panel-hint">
        {target ? (
          <>
            Entra junto de: <strong>{TYPE_LABELS[target.type]}</strong>
          </>
        ) : (
          'Sem seleção: seções vão para o fim da página.'
        )}
      </p>
      <Group title="Seções" items={SECTIONS} onAdd={add} />
      <Group title="Elementos" items={ELEMENTS} onAdd={add} grid />
      <Group title="Formas" items={SHAPES} onAdd={add} grid />
    </div>
  );
}

function Group({ title, items, onAdd, grid }: { title: string; items: CatalogItem[]; onAdd: (i: CatalogItem) => void; grid?: boolean }) {
  return (
    <section className="add-group">
      <h3 className="panel-title">{title}</h3>
      <div className={grid ? 'add-grid' : 'add-list'}>
        {items.map((item) => {
          const Icon = TYPE_ICONS[item.node.type];
          return (
            <button key={item.id} type="button" className="add-item" onClick={() => onAdd(item)} title={item.hint}>
              <Icon size={15} />
              <span className="add-item__label">{item.label}</span>
              {!grid && <span className="add-item__hint">{item.hint}</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
