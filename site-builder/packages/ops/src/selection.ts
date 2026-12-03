/**
 * Seleção por níveis.
 *
 * O clique seleciona o filho do ancestral comum entre a seleção atual e o ponto
 * clicado. Na prática:
 * - nada selecionado → seção;
 * - clique dentro do selecionado → desce um nível;
 * - clique num irmão → seleciona o irmão, no mesmo nível;
 * - clique em outra seção → volta para o nível de seção.
 */
import { type SiteDocument, type NodeId, pathTo } from '@sb/schema';

export type SelectableFilter = (id: NodeId) => boolean;

export function nextSelection(
  doc: SiteDocument,
  selected: NodeId | null,
  clicked: NodeId,
  selectable: SelectableFilter = () => true,
): NodeId | null {
  // O caminho sem a página: a página nunca é selecionada pelo canvas.
  const path = pathTo(doc, clicked).slice(1).filter(selectable);
  if (!path.length) return null;
  if (!selected || !doc.nodes[selected]) return path[0]!;

  const selPath = pathTo(doc, selected).slice(1).filter(selectable);
  const idx = path.indexOf(selected);
  if (idx >= 0) return path[Math.min(idx + 1, path.length - 1)]!;

  let common = 0;
  while (common < path.length && common < selPath.length && path[common] === selPath[common]) common++;
  return path[Math.min(common, path.length - 1)]!;
}

/** Duplo clique: vai direto à folha. */
export function deepestSelection(doc: SiteDocument, clicked: NodeId, selectable: SelectableFilter = () => true) {
  const path = pathTo(doc, clicked).slice(1).filter(selectable);
  return path.at(-1) ?? null;
}

/** Esc: sobe um nível (sem chegar na página). */
export function parentSelection(doc: SiteDocument, selected: NodeId, selectable: SelectableFilter = () => true) {
  const path = pathTo(doc, selected).slice(1).filter(selectable);
  const i = path.indexOf(selected);
  return i > 0 ? path[i - 1]! : null;
}

/** Enter: desce para o primeiro filho selecionável. */
export function childSelection(doc: SiteDocument, selected: NodeId, selectable: SelectableFilter = () => true) {
  const queue = [...(doc.nodes[selected]?.children ?? [])];
  while (queue.length) {
    const id = queue.shift()!;
    if (selectable(id) && !doc.nodes[id]?.hidden) return id;
    queue.push(...(doc.nodes[id]?.children ?? []));
  }
  return null;
}
