import { z } from 'zod';
import { ResponsiveStyle, val, Color, SafeCss } from './style';

export const NodeId = z.string().regex(/^[a-zA-Z0-9_-]{1,32}$/);
export type NodeId = z.infer<typeof NodeId>;

export const NODE_TYPES = [
  'page',
  'section',
  'stack',
  'grid',
  'card',
  'text',
  'image',
  'button',
  'icon',
  'shape',
  'divider',
] as const;
export const NodeType = z.enum(NODE_TYPES);
export type NodeType = z.infer<typeof NodeType>;

// ─── Props por tipo ─────────────────────────────────────────────────────────

export const Link = z
  .object({
    kind: z.enum(['url', 'page', 'anchor', 'email', 'phone']),
    value: z.string().max(500),
    newTab: z.boolean().optional(),
  })
  .strict();
export type Link = z.infer<typeof Link>;

/**
 * Texto do conteúdo. Por enquanto é texto puro com quebras de linha.
 * O formato rico (negrito, itálico, link) entra depois, sem HTML.
 */
export const RichText = z.string().max(5000);

export const ICON_SETS = ['lucide'] as const;
export const SHAPE_KINDS = ['glow', 'blob', 'ring', 'dots'] as const;

export const PROPS = {
  page: z
    .object({
      title: z.string().max(120),
      path: z.string().regex(/^\/[a-z0-9-/]*$/),
      description: z.string().max(300).optional(),
      lang: z.string().max(10).optional(),
    })
    .strict(),
  section: z
    .object({
      tag: z.enum(['section', 'header', 'footer']),
      /** Âncora para links internos (#precos). */
      anchor: z.string().regex(/^[a-z0-9-]+$/).max(40).optional(),
      /** O que a seção precisa conseguir. A IA usa isto como contexto. */
      purpose: z.string().max(200).optional(),
      category: z
        .enum(['header', 'hero', 'features', 'about', 'testimonials', 'pricing', 'faq', 'cta', 'footer', 'other'])
        .optional(),
    })
    .strict(),
  stack: z.object({}).strict(),
  grid: z.object({}).strict(),
  card: z.object({}).strict(),
  text: z
    .object({
      content: RichText,
      tag: z.enum(['h1', 'h2', 'h3', 'h4', 'p', 'span']),
    })
    .strict(),
  image: z
    .object({
      /** Vazio = imagem provisória. */
      src: SafeCss.or(z.literal('')),
      alt: z.string().max(300),
      fit: z.enum(['cover', 'contain']).optional(),
      /** Descrição para buscar ou gerar a imagem depois. */
      prompt: z.string().max(300).optional(),
    })
    .strict(),
  button: z
    .object({
      label: z.string().max(80),
      link: Link,
      variant: z.enum(['primary', 'secondary', 'ghost']),
    })
    .strict(),
  icon: z
    .object({
      set: z.enum(ICON_SETS),
      name: z.string().regex(/^[a-z0-9-]+$/),
      size: z.number().min(8).max(160).optional(),
      strokeWidth: z.number().min(0.5).max(4).optional(),
    })
    .strict(),
  shape: z
    .object({
      kind: z.enum(SHAPE_KINDS),
      color: val(Color),
    })
    .strict(),
  divider: z.object({}).strict(),
} satisfies Record<NodeType, z.ZodType>;

export type PropsOf<T extends NodeType> = z.infer<(typeof PROPS)[T]>;

// ─── Slots ──────────────────────────────────────────────────────────────────

export const SlotKind = z.enum(['text', 'image', 'color', 'link', 'icon']);
export type SlotKind = z.infer<typeof SlotKind>;

/** Uma propriedade do nó marcada como editável no modo simples. */
export const SlotDecl = z
  .object({
    key: z.string().regex(/^[a-zA-Z0-9_-]+$/),
    kind: SlotKind,
    /** Caminho dentro do nó: 'props.content', 'props.src', 'style.base.background'. */
    path: z.string().regex(/^(props|style)(\.[a-zA-Z0-9_]+)+$/),
    label: z.string().max(60).optional(),
    constraints: z
      .object({
        maxLength: z.number().int().positive().optional(),
        aspect: z.string().optional(),
        palette: z.literal('tokens').optional(),
      })
      .strict()
      .optional(),
  })
  .strict();
export type SlotDecl = z.infer<typeof SlotDecl>;

// ─── Nós ────────────────────────────────────────────────────────────────────

const commonShape = {
  name: z.string().max(60).optional(),
  style: ResponsiveStyle,
  slots: z.array(SlotDecl).max(20).optional(),
  locked: z.boolean().optional(),
  hidden: z.boolean().optional(),
  meta: z
    .object({
      createdBy: z.enum(['user', 'ai', 'system']),
      aiRunId: z.string().optional(),
      componentId: z.string().optional(),
    })
    .strict()
    .optional(),
};

function normalized<T extends NodeType, P extends z.ZodType>(type: T, props: P) {
  return z
    .object({
      id: NodeId,
      type: z.literal(type),
      parent: NodeId.nullable(),
      children: z.array(NodeId),
      props,
      ...commonShape,
    })
    .strict();
}

/** Nó dentro do documento normalizado (mapa id → nó). */
export const Node = z.discriminatedUnion('type', [
  normalized('page', PROPS.page),
  normalized('section', PROPS.section),
  normalized('stack', PROPS.stack),
  normalized('grid', PROPS.grid),
  normalized('card', PROPS.card),
  normalized('text', PROPS.text),
  normalized('image', PROPS.image),
  normalized('button', PROPS.button),
  normalized('icon', PROPS.icon),
  normalized('shape', PROPS.shape),
  normalized('divider', PROPS.divider),
]);
export type Node = z.infer<typeof Node>;
export type NodeOf<T extends NodeType> = Extract<Node, { type: T }>;

/**
 * Nó aninhado: o formato que a IA gera, que a galeria guarda e que vai
 * dentro de uma operação `insert`. `id` e `style` são opcionais na entrada.
 */
export type NestedNode = {
  [K in NodeType]: {
    type: K;
    props: PropsOf<K>;
    id?: string;
    name?: string;
    style?: ResponsiveStyle;
    slots?: SlotDecl[];
    locked?: boolean;
    hidden?: boolean;
    meta?: Node['meta'];
    children?: NestedNode[];
  };
}[NodeType];

function nested<T extends NodeType, P extends z.ZodType>(type: T, props: P) {
  return z
    .object({
      id: NodeId.optional(),
      type: z.literal(type),
      props,
      ...commonShape,
      style: ResponsiveStyle.optional(),
      get children() {
        return z.array(NestedNodeSchema).optional();
      },
    })
    .strict();
}

export const NestedNodeSchema: z.ZodType<NestedNode> = z.lazy(() =>
  z.discriminatedUnion('type', [
    nested('page', PROPS.page),
    nested('section', PROPS.section),
    nested('stack', PROPS.stack),
    nested('grid', PROPS.grid),
    nested('card', PROPS.card),
    nested('text', PROPS.text),
    nested('image', PROPS.image),
    nested('button', PROPS.button),
    nested('icon', PROPS.icon),
    nested('shape', PROPS.shape),
    nested('divider', PROPS.divider),
  ]),
) as z.ZodType<NestedNode>;

export { SafeCss };
