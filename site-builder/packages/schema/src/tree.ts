import { customAlphabet } from 'nanoid';
import type { NestedNode, Node, NodeId, SlotDecl } from './nodes';
import { Node as NodeSchema, NestedNodeSchema } from './nodes';
import { SiteDocument, NestedSiteSchema, SCHEMA_VERSION, type NestedSite } from './document';
import { canContain } from './rules';
import { TYPE_LABELS } from './rules';

export const createId = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyz', 10);

// ─── Slots padrão ───────────────────────────────────────────────────────────

/**
 * Slots que um nó recebe quando ninguém declarou nenhum. A IA pode sobrescrever,
 * mas assim todo site gerado já sai pronto para o modo simples.
 */
export function defaultSlotsFor(node: Pick<NestedNode, 'type'>): SlotDecl[] {
  switch (node.type) {
    case 'text':
      return [{ key: 'content', kind: 'text', path: 'props.content', label: 'Texto' }];
    case 'image':
      return [{ key: 'image', kind: 'image', path: 'props.src', label: 'Imagem' }];
    case 'button':
      return [
        { key: 'label', kind: 'text', path: 'props.label', label: 'Texto do botão' },
        { key: 'link', kind: 'link', path: 'props.link', label: 'Link' },
      ];
    case 'icon':
      return [{ key: 'icon', kind: 'icon', path: 'props.name', label: 'Ícone' }];
    default:
      return [];
  }
}

// ─── Aninhado → normalizado ─────────────────────────────────────────────────

export interface NormalizeOptions {
  /** Gera ids para nós sem id. Padrão: `createId`. */
  idGen?: () => string;
  /** Preenche slots padrão em nós sem `slots`. Padrão: true. */
  autoSlots?: boolean;
}

/**
 * Adiciona uma subárvore aninhada ao mapa de nós. Devolve o id da raiz.
 * Não valida encaixe: quem chama decide (normalize valida no fim, ops valida antes).
 */
export function flattenInto(
  nodes: Record<NodeId, Node>,
  input: NestedNode,
  parent: NodeId | null,
  opts: NormalizeOptions = {},
): NodeId {
  const idGen = opts.idGen ?? createId;
  const autoSlots = opts.autoSlots ?? true;

  const visit = (n: NestedNode, parentId: NodeId | null): NodeId => {
    const id = n.id ?? idGen();
    if (nodes[id]) throw new Error(`Id duplicado: ${id}`);
    const { children = [], style, slots, ...rest } = n;
    const node = {
      ...rest,
      id,
      parent: parentId,
      children: [] as NodeId[],
      style: style ?? { base: {} },
      ...(slots ? { slots } : autoSlots && defaultSlotsFor(n).length ? { slots: defaultSlotsFor(n) } : {}),
    } as Node;
    nodes[id] = node;
    node.children = children.map((c) => visit(c, id));
    return id;
  };

  return visit(input, parent);
}

export function normalizeSite(input: NestedSite, opts: NormalizeOptions = {}): SiteDocument {
  const parsed = NestedSiteSchema.parse(input);
  const nodes: Record<NodeId, Node> = {};
  const pages = parsed.pages.map((p) => flattenInto(nodes, p, null, opts));
  const doc: SiteDocument = {
    schemaVersion: SCHEMA_VERSION,
    siteId: parsed.siteId ?? createId(),
    name: parsed.name,
    tokens: parsed.tokens,
    pages,
    nodes,
  };
  const errors = validateDocument(doc);
  if (errors.length) throw new Error(`Documento inválido:\n${errors.join('\n')}`);
  return doc;
}

// ─── Normalizado → aninhado ─────────────────────────────────────────────────

export function denormalize(doc: SiteDocument, id: NodeId): NestedNode {
  const node = getNode(doc, id);
  const { parent: _p, children, ...rest } = node;
  return {
    ...structuredClone(rest),
    children: children.map((c) => denormalize(doc, c)),
  } as NestedNode;
}

export function denormalizeSite(doc: SiteDocument): NestedSite {
  return {
    schemaVersion: SCHEMA_VERSION,
    siteId: doc.siteId,
    name: doc.name,
    tokens: structuredClone(doc.tokens),
    pages: doc.pages.map((p) => denormalize(doc, p)) as NestedSite['pages'],
  };
}

/** Cópia de uma subárvore aninhada com ids novos (duplicar, colar, inserir da galeria). */
export function withFreshIds(node: NestedNode, idGen: () => string = createId): NestedNode {
  return {
    ...structuredClone(node),
    id: idGen(),
    children: node.children?.map((c) => withFreshIds(c, idGen)),
  } as NestedNode;
}

// ─── Navegação ──────────────────────────────────────────────────────────────

export function getNode(doc: SiteDocument, id: NodeId): Node {
  const node = doc.nodes[id];
  if (!node) throw new Error(`Nó não encontrado: ${id}`);
  return node;
}

/** Do nó raiz (página) até o próprio nó, inclusive. */
export function pathTo(doc: SiteDocument, id: NodeId): NodeId[] {
  const path: NodeId[] = [];
  let cur: NodeId | null = id;
  const seen = new Set<NodeId>();
  while (cur) {
    if (seen.has(cur)) throw new Error(`Ciclo na árvore em ${cur}`);
    seen.add(cur);
    path.unshift(cur);
    cur = doc.nodes[cur]?.parent ?? null;
  }
  return path;
}

export function isAncestor(doc: SiteDocument, ancestor: NodeId, id: NodeId): boolean {
  return pathTo(doc, id).slice(0, -1).includes(ancestor);
}

export function pageOf(doc: SiteDocument, id: NodeId): NodeId {
  return pathTo(doc, id)[0]!;
}

export function indexInParent(doc: SiteDocument, id: NodeId): number {
  const node = getNode(doc, id);
  if (!node.parent) return doc.pages.indexOf(id);
  return getNode(doc, node.parent).children.indexOf(id);
}

/** Todos os ids da subárvore, em pré-ordem. */
export function subtreeIds(doc: SiteDocument, id: NodeId): NodeId[] {
  const out: NodeId[] = [];
  const visit = (n: NodeId) => {
    out.push(n);
    getNode(doc, n).children.forEach(visit);
  };
  visit(id);
  return out;
}

/** Nome para camadas e breadcrumb: nome dado, início do texto ou tipo. */
export function displayName(node: Node): string {
  if (node.name) return node.name;
  if (node.type === 'text') {
    const t = node.props.content.replace(/\s+/g, ' ').trim();
    return t.length > 28 ? `${t.slice(0, 28)}…` : t || TYPE_LABELS.text;
  }
  if (node.type === 'button') return node.props.label || TYPE_LABELS.button;
  if (node.type === 'page') return node.props.title;
  return TYPE_LABELS[node.type];
}

// ─── Validação de integridade ───────────────────────────────────────────────

/**
 * Checa o que o Zod sozinho não checa: ligações pai/filho, encaixe e ciclos.
 * Devolve a lista de problemas (vazia = documento válido).
 */
export function validateDocument(doc: SiteDocument): string[] {
  const errors: string[] = [];
  const shape = SiteDocument.safeParse(doc);
  if (!shape.success) {
    for (const issue of shape.error.issues.slice(0, 10)) {
      errors.push(`${issue.path.join('.')}: ${issue.message}`);
    }
    return errors;
  }

  const reached = new Set<NodeId>();
  const visit = (id: NodeId, parent: NodeId | null) => {
    const node = doc.nodes[id];
    if (!node) return errors.push(`Nó ausente: ${id}`);
    if (reached.has(id)) return errors.push(`Nó alcançado duas vezes (ciclo ou duplicata): ${id}`);
    reached.add(id);
    if (node.id !== id) errors.push(`Id divergente: chave ${id}, nó ${node.id}`);
    if (node.parent !== parent) errors.push(`Pai incorreto em ${id}: ${node.parent} ≠ ${parent}`);
    for (const c of node.children) {
      const child = doc.nodes[c];
      if (child && !canContain(node.type, child.type)) {
        errors.push(`${node.type} (${id}) não pode conter ${child.type} (${c})`);
      }
      visit(c, id);
    }
  };

  for (const p of doc.pages) {
    if (doc.nodes[p]?.type !== 'page') errors.push(`Raiz não é página: ${p}`);
    visit(p, null);
  }
  for (const id of Object.keys(doc.nodes)) {
    if (!reached.has(id)) errors.push(`Nó órfão: ${id}`);
  }
  return errors;
}

/** Valida um único nó contra o schema. Usado depois de cada `update`. */
export function validateNode(node: unknown): string | null {
  const r = NodeSchema.safeParse(node);
  if (r.success) return null;
  const i = r.error.issues[0]!;
  return `${i.path.join('.') || '(nó)'}: ${i.message}`;
}

export function validateNestedNode(node: unknown): string | null {
  const r = NestedNodeSchema.safeParse(node);
  if (r.success) return null;
  const i = r.error.issues[0]!;
  return `${i.path.join('.') || '(nó)'}: ${i.message}`;
}
