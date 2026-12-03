import { produce, setAutoFreeze, current, isDraft } from 'immer';
import {
  type SiteDocument,
  type NestedNode,
  type NodeId,
  type Node,
  canContain,
  createId,
  denormalize,
  flattenInto,
  getAtPath,
  setAtPath,
  subtreeIds,
  validateNestedNode,
  validateNode,
  Tokens,
  TYPE_LABELS,
} from '@sb/schema';

// O editor guarda documentos em stores imutáveis por convenção; congelar fica caro em árvores grandes.
setAutoFreeze(false);

/**
 * Toda mudança no documento é uma destas operações.
 * Usuário, IA e (no futuro) colaboração falam a mesma língua.
 */
export type Op =
  | { op: 'insert'; node: NestedNode; parent: NodeId; index: number }
  | { op: 'remove'; id: NodeId }
  | { op: 'move'; id: NodeId; parent: NodeId; index: number }
  | { op: 'update'; id: NodeId; path: string; value: unknown }
  | { op: 'setTokens'; path: string; value: unknown };

export type Author = 'user' | 'ai';

export interface Transaction {
  ops: Op[];
  /** Aparece no histórico: "Mover seção", "IA: reescrever título". */
  label: string;
  author: Author;
}

export type EditMode = 'advanced' | 'simple';

export interface ApplyOptions {
  /** No modo simples só `update` em caminhos de slot é permitido. */
  mode?: EditMode;
}

export type ApplyResult =
  | { ok: true; doc: SiteDocument; inverse: Transaction; applied: Transaction }
  | { ok: false; error: string; opIndex: number };

/** Caminhos que um `update` pode tocar. `parent`, `children`, `id`, `type` só mudam por insert/move/remove. */
const UPDATABLE_ROOTS = new Set(['props', 'style', 'name', 'locked', 'hidden', 'slots']);

class OpError extends Error {}

/** Cópia de um valor que pode ser um rascunho do Immer (structuredClone não aceita Proxy). */
const snap = <T>(v: T): T => (isDraft(v) ? current(v) : v === undefined ? v : structuredClone(v));

function fail(msg: string): never {
  throw new OpError(msg);
}

function lockedBy(doc: SiteDocument, id: NodeId): NodeId | null {
  let cur: NodeId | null = id;
  while (cur) {
    const n: Node | undefined = doc.nodes[cur];
    if (!n) return null;
    if (n.locked) return cur;
    cur = n.parent;
  }
  return null;
}

function assertUnlocked(doc: SiteDocument, id: NodeId, what: string) {
  const by = lockedBy(doc, id);
  if (by) fail(`${what}: ${by === id ? 'o nó' : 'um nó acima dele'} está travado (${by})`);
}

function assertIndex(index: number, max: number) {
  if (!Number.isInteger(index) || index < 0 || index > max) fail(`Posição inválida: ${index} (0 a ${max})`);
}

/** Dá ids a nós sem id antes de aplicar, para que a operação e a inversa apontem para os mesmos nós. */
export function assignIds(node: NestedNode): NestedNode {
  return {
    ...node,
    id: node.id ?? createId(),
    children: node.children?.map(assignIds),
  } as NestedNode;
}

function checkSimpleMode(doc: SiteDocument, op: Op) {
  if (op.op !== 'update') fail('No modo simples só é possível editar o conteúdo marcado como editável');
  const node = doc.nodes[op.id];
  const allowed = node?.slots?.some((s) => op.path === s.path || op.path.startsWith(`${s.path}.`));
  if (!allowed) fail(`No modo simples, "${op.path}" não é um campo editável deste ${TYPE_LABELS[node?.type ?? 'text'].toLowerCase()}`);
}

/**
 * Aplica uma operação num rascunho e devolve a inversa.
 * Lança OpError com uma mensagem legível se a operação for inválida.
 */
function applyOp(draft: SiteDocument, op: Op): Op {
  switch (op.op) {
    case 'insert': {
      const parent = draft.nodes[op.parent] ?? fail(`Pai não encontrado: ${op.parent}`);
      if (!canContain(parent.type, op.node.type)) {
        fail(`${TYPE_LABELS[parent.type]} não pode conter ${TYPE_LABELS[op.node.type]}`);
      }
      assertUnlocked(draft, op.parent, 'Não dá para inserir aqui');
      assertIndex(op.index, parent.children.length);
      const invalid = validateNestedNode(op.node);
      if (invalid) fail(`Nó inválido: ${invalid}`);
      const node = assignIds(op.node);
      // Checa encaixe dentro da subárvore inserida também.
      const checkTree = (n: NestedNode) => {
        for (const c of n.children ?? []) {
          if (!canContain(n.type, c.type)) fail(`${TYPE_LABELS[n.type]} não pode conter ${TYPE_LABELS[c.type]}`);
          checkTree(c);
        }
      };
      checkTree(node);
      let rootId: NodeId;
      try {
        rootId = flattenInto(draft.nodes, node, op.parent);
      } catch (e) {
        return fail((e as Error).message);
      }
      parent.children.splice(op.index, 0, rootId);
      return { op: 'remove', id: rootId };
    }

    case 'remove': {
      const node = draft.nodes[op.id] ?? fail(`Nó não encontrado: ${op.id}`);
      if (!node.parent) fail('Páginas não são removidas por aqui');
      assertUnlocked(draft, op.id, 'Não dá para excluir');
      const parent = draft.nodes[node.parent!]!;
      const index = parent.children.indexOf(op.id);
      const snapshot = denormalize(current(draft), op.id);
      for (const id of subtreeIds(draft, op.id)) delete draft.nodes[id];
      parent.children.splice(index, 1);
      return { op: 'insert', node: snapshot, parent: parent.id, index };
    }

    case 'move': {
      const node = draft.nodes[op.id] ?? fail(`Nó não encontrado: ${op.id}`);
      const target = draft.nodes[op.parent] ?? fail(`Destino não encontrado: ${op.parent}`);
      if (!node.parent) fail('Páginas não são movidas por aqui');
      if (!canContain(target.type, node.type)) fail(`${TYPE_LABELS[target.type]} não pode conter ${TYPE_LABELS[node.type]}`);
      assertUnlocked(draft, op.id, 'Não dá para mover');
      assertUnlocked(draft, op.parent, 'Não dá para mover para cá');
      // Não pode mover para dentro de si mesmo.
      let cur: NodeId | null = op.parent;
      while (cur) {
        if (cur === op.id) fail('Não dá para mover um bloco para dentro dele mesmo');
        cur = draft.nodes[cur]?.parent ?? null;
      }
      const from = draft.nodes[node.parent!]!;
      const fromIndex = from.children.indexOf(op.id);
      from.children.splice(fromIndex, 1);
      assertIndex(op.index, target.children.length);
      target.children.splice(op.index, 0, op.id);
      node.parent = target.id;
      return { op: 'move', id: op.id, parent: from.id, index: fromIndex };
    }

    case 'update': {
      const node = draft.nodes[op.id] ?? fail(`Nó não encontrado: ${op.id}`);
      const root = op.path.split('.')[0]!;
      if (!UPDATABLE_ROOTS.has(root)) fail(`Caminho não editável: ${op.path}`);
      if (op.path !== 'locked') assertUnlocked(draft, op.id, 'Não dá para editar');
      const previous = snap(getAtPath(node, op.path));
      try {
        setAtPath(node as unknown as Record<string, unknown>, op.path, structuredClone(op.value));
      } catch (e) {
        return fail((e as Error).message);
      }
      // `style.tablet` vazio volta a não existir, para o documento não acumular lixo.
      for (const bp of ['tablet', 'mobile', 'hover'] as const) {
        const s = node.style[bp];
        if (s && Object.keys(s).length === 0) delete node.style[bp];
      }
      const invalid = validateNode(node);
      if (invalid) fail(`Valor inválido: ${invalid}`);
      return { op: 'update', id: op.id, path: op.path, value: previous };
    }

    case 'setTokens': {
      const previous = snap(getAtPath(draft.tokens, op.path));
      try {
        setAtPath(draft.tokens as unknown as Record<string, unknown>, op.path, structuredClone(op.value));
      } catch (e) {
        return fail((e as Error).message);
      }
      const r = Tokens.safeParse(draft.tokens);
      if (!r.success) fail(`Token inválido: ${r.error.issues[0]?.message}`);
      return { op: 'setTokens', path: op.path, value: previous };
    }
  }
}

/**
 * Aplica uma transação inteira ou nada. Devolve o novo documento e a transação
 * inversa (para desfazer). O documento de entrada nunca é alterado.
 */
export function applyTransaction(doc: SiteDocument, tx: Transaction, opts: ApplyOptions = {}): ApplyResult {
  const inverseOps: Op[] = [];
  const appliedOps: Op[] = [];
  let opIndex = 0;
  try {
    const next = produce(doc, (draft) => {
      for (; opIndex < tx.ops.length; opIndex++) {
        const raw = tx.ops[opIndex]!;
        const op = raw.op === 'insert' ? { ...raw, node: assignIds(raw.node) } : raw;
        if (opts.mode === 'simple') checkSimpleMode(draft, op);
        inverseOps.unshift(applyOp(draft, op));
        appliedOps.push(op);
      }
    });
    return {
      ok: true,
      doc: next,
      inverse: { ops: inverseOps, label: tx.label, author: tx.author },
      applied: { ...tx, ops: appliedOps },
    };
  } catch (e) {
    if (e instanceof OpError) return { ok: false, error: e.message, opIndex };
    throw e;
  }
}
