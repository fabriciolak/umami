import type { NodeType } from './nodes';

const CONTAINERS = ['stack', 'grid', 'card'] as const satisfies readonly NodeType[];
const ELEMENTS = ['text', 'image', 'button', 'icon', 'shape', 'divider'] as const satisfies readonly NodeType[];

/** Quem pode ficar dentro de quem. Editor, IA e operações respeitam a mesma tabela. */
export const ALLOWED_CHILDREN: Record<NodeType, readonly NodeType[]> = {
  page: ['section'],
  section: [...CONTAINERS, ...ELEMENTS],
  stack: [...CONTAINERS, ...ELEMENTS],
  grid: [...CONTAINERS, ...ELEMENTS],
  card: [...CONTAINERS, ...ELEMENTS],
  text: [],
  image: [],
  button: [],
  icon: [],
  shape: [],
  divider: [],
};

export const canContain = (parent: NodeType, child: NodeType) => ALLOWED_CHILDREN[parent].includes(child);

export const isContainerType = (t: NodeType): t is (typeof CONTAINERS)[number] =>
  (CONTAINERS as readonly NodeType[]).includes(t);

export const isElementType = (t: NodeType): t is (typeof ELEMENTS)[number] =>
  (ELEMENTS as readonly NodeType[]).includes(t);

export type Level = 'page' | 'section' | 'container' | 'element';

export function levelOf(t: NodeType): Level {
  if (t === 'page') return 'page';
  if (t === 'section') return 'section';
  if (isContainerType(t)) return 'container';
  return 'element';
}

/** Rótulos em português para camadas, breadcrumb e painel. */
export const TYPE_LABELS: Record<NodeType, string> = {
  page: 'Página',
  section: 'Seção',
  stack: 'Pilha',
  grid: 'Grade',
  card: 'Card',
  text: 'Texto',
  image: 'Imagem',
  button: 'Botão',
  icon: 'Ícone',
  shape: 'Forma',
  divider: 'Divisor',
};
