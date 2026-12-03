/**
 * Ações do editor traduzidas em transações. Não aplicam nada: só montam as operações.
 * Assim a barra flutuante, os atalhos e a IA produzem exatamente o mesmo tipo de mudança.
 */
import {
  type SiteDocument,
  type NodeId,
  type NestedNode,
  type Breakpoint,
  type Style,
  type StyleKey,
  canContain,
  denormalize,
  displayName,
  getNode,
  indexInParent,
  isContainerType,
  withFreshIds,
} from '@sb/schema';
import type { Op, Transaction } from './ops';

const tx = (label: string, ops: Op[]): Transaction => ({ label, ops, author: 'user' });

export function moveBy(doc: SiteDocument, id: NodeId, delta: -1 | 1): Transaction | null {
  const node = getNode(doc, id);
  if (!node.parent) return null;
  const siblings = getNode(doc, node.parent).children;
  const from = siblings.indexOf(id);
  const to = from + delta;
  if (to < 0 || to >= siblings.length) return null;
  return tx(delta < 0 ? 'Mover para cima' : 'Mover para baixo', [{ op: 'move', id, parent: node.parent, index: to }]);
}

export function duplicate(doc: SiteDocument, id: NodeId): { tx: Transaction; newId: NodeId } | null {
  const node = getNode(doc, id);
  if (!node.parent) return null;
  const copy = withFreshIds(denormalize(doc, id));
  // A cópia nasce destravada, para poder ser editada logo em seguida.
  delete (copy as { locked?: boolean }).locked;
  return {
    tx: tx(`Duplicar ${displayName(node)}`, [
      { op: 'insert', node: copy, parent: node.parent, index: indexInParent(doc, id) + 1 },
    ]),
    newId: copy.id!,
  };
}

export function remove(doc: SiteDocument, id: NodeId): Transaction | null {
  const node = getNode(doc, id);
  if (!node.parent) return null;
  return tx(`Excluir ${displayName(node)}`, [{ op: 'remove', id }]);
}

export function toggle(doc: SiteDocument, id: NodeId, flag: 'locked' | 'hidden'): Transaction {
  const node = getNode(doc, id);
  const next = !node[flag];
  const label = flag === 'locked' ? (next ? 'Travar' : 'Destravar') : next ? 'Ocultar' : 'Mostrar';
  return tx(label, [{ op: 'update', id, path: flag, value: next || undefined }]);
}

export function setProp(id: NodeId, key: string, value: unknown, label = 'Editar conteúdo'): Transaction {
  return tx(label, [{ op: 'update', id, path: `props.${key}`, value }]);
}

/** Muda uma propriedade de estilo no tamanho de tela indicado. `undefined` remove a sobrescrita. */
export function setStyle(id: NodeId, bp: Breakpoint | 'hover', key: StyleKey, value: unknown): Transaction {
  return tx('Editar estilo', [{ op: 'update', id, path: `style.${bp}.${key}`, value }]);
}

/** Cola o estilo de base (e as sobrescritas) de um nó em outro. */
export function pasteStyle(doc: SiteDocument, targetId: NodeId, style: SiteDocument['nodes'][string]['style']): Transaction {
  getNode(doc, targetId);
  return tx('Colar estilo', [{ op: 'update', id: targetId, path: 'style', value: structuredClone(style) }]);
}

export function setToken(path: string, value: unknown): Transaction {
  return tx('Editar token', [{ op: 'setTokens', path, value }]);
}

/**
 * Onde inserir um nó novo a partir da seleção atual:
 * dentro do container selecionado, ou logo depois do elemento selecionado.
 * Seções novas vão depois da seção selecionada (ou no fim da página).
 */
export function insertionPoint(
  doc: SiteDocument,
  selectedId: NodeId | null,
  pageId: NodeId,
  node: Pick<NestedNode, 'type'>,
): { parent: NodeId; index: number } | null {
  let cur: NodeId | null = selectedId;
  let after: NodeId | null = null;
  while (cur) {
    const n = getNode(doc, cur);
    if (canContain(n.type, node.type) && (n.type === 'page' || n.type === 'section' || isContainerType(n.type))) {
      if (after) return { parent: cur, index: n.children.indexOf(after) + 1 };
      return { parent: cur, index: n.children.length };
    }
    after = cur;
    cur = n.parent;
  }
  const page = getNode(doc, pageId);
  if (canContain(page.type, node.type)) return { parent: pageId, index: page.children.length };
  return null;
}

export function insert(doc: SiteDocument, node: NestedNode, at: { parent: NodeId; index: number }, label: string) {
  const fresh = withFreshIds(node);
  return { tx: tx(label, [{ op: 'insert', node: fresh, parent: at.parent, index: at.index }]), newId: fresh.id! };
}

/** Valor efetivo de uma propriedade de estilo num tamanho de tela (com herança do desktop). */
export function effectiveStyle<K extends StyleKey>(
  style: SiteDocument['nodes'][string]['style'],
  bp: Breakpoint,
  key: K,
): { value: Style[K]; from: Breakpoint | null } {
  const chain: Breakpoint[] = bp === 'mobile' ? ['mobile', 'tablet', 'base'] : bp === 'tablet' ? ['tablet', 'base'] : ['base'];
  for (const b of chain) {
    const v = style[b]?.[key];
    if (v !== undefined) return { value: v as Style[K], from: b };
  }
  return { value: undefined as Style[K], from: null };
}
