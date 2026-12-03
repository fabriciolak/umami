# 02. Modelo de dados

## Árvore normalizada, não aninhada

A IA gera e a exportação lê uma árvore aninhada, que é fácil de entender. Dentro do editor e no banco a árvore fica **normalizada**: um mapa `id → nó`, e cada nó guarda os ids dos filhos.

Motivos:

- Operações apontam para um `id` estável. Um caminho como `sections[2].children[0]` muda quando algo é movido; o id não.
- Mover um nó é trocar um id de lista, sem copiar subárvores.
- Seleção, camadas e breadcrumb ficam baratos (pai e filhos acessíveis direto).
- A IA ainda recebe o caminho legível como contexto ("Página › Hero › Card 2 › Título"), mas devolve operações por id.

A conversão aninhada ⇄ normalizada é uma função pura no pacote `schema` (ver [07-arquitetura.md](07-arquitetura.md)).

## Hierarquia e regras de encaixe

```
Page
 └─ Section            (só dentro de Page)
     └─ Container      (Stack | Grid | Card; pode aninhar Container)
         └─ Element    (Text | Image | Button | Icon | Shape | Form | Embed | Divider)
```

| Pai | Filhos permitidos |
| --- | --- |
| Page | Section |
| Section | Container, Element, Shape (decorativa, posicionada em camada) |
| Container | Container, Element |
| Element | nenhum (exceto Form, que aceita campos) |

O validador recusa operações que quebram essas regras. É o que impede o drag and drop e a IA de produzirem estrutura inválida.

## Tipos (rascunho em TypeScript)

O schema real fica em Zod. Dele saem os tipos TS, o JSON Schema que vai para a IA e a validação em runtime.

```ts
type NodeId = string; // nanoid curto, estável

interface SiteDocument {
  schemaVersion: number;
  siteId: string;
  tokens: Tokens;
  pages: NodeId[];             // ids de PageNode, em ordem
  nodes: Record<NodeId, AnyNode>;
}

interface BaseNode {
  id: NodeId;
  type: NodeType;
  name?: string;               // nome no painel de camadas
  parent: NodeId | null;
  children: NodeId[];
  props: Record<string, unknown>; // específicas do tipo (texto, src, href...)
  style: ResponsiveStyle;
  slots?: SlotDecl[];          // o que é editável no modo simples
  locked?: boolean;            // travado: não move, não apaga, IA não mexe
  hidden?: boolean;
  componentRef?: ComponentRef; // se é instância de componente da galeria
  meta?: { createdBy: 'user' | 'ai'; aiRunId?: string };
}

type NodeType =
  | 'page' | 'section'
  | 'stack' | 'grid' | 'card'
  | 'text' | 'image' | 'button' | 'icon' | 'shape'
  | 'form' | 'field' | 'embed' | 'divider';
```

### Props por tipo (exemplos)

```ts
interface TextProps   { content: RichText; tag: 'h1'|'h2'|'h3'|'h4'|'p'|'span'; }
interface ImageProps  { src: AssetRef; alt: string; fit: 'cover'|'contain'; focal?: [number, number]; }
interface ButtonProps { label: string; link: Link; variant: 'primary'|'secondary'|'ghost'; }
interface IconProps   { set: 'lucide'|'tabler'|'phosphor'; name: string; }
interface ShapeProps  { kind: 'glow'|'blob'|'ring'|'dots'|'grid'|'star'|'arc'|'band'; }
interface Link        { kind: 'url'|'page'|'anchor'|'email'|'phone'; value: string; newTab?: boolean; }
```

`RichText` é um formato pequeno e fechado (parágrafos, negrito, itálico, link). Nada de HTML.

## Estilo

### Responsivo por sobrescrita

```ts
interface ResponsiveStyle {
  base: Style;                 // desktop
  tablet?: Partial<Style>;     // só o que muda
  mobile?: Partial<Style>;
  hover?: Partial<Style>;      // estado
}
```

O editor mostra no painel qual tamanho está sendo editado e marca propriedades sobrescritas, com um botão para "voltar ao desktop".

### Valores literais ou tokens

```ts
type Value<T> = T | { token: string };   // ex.: { token: 'color.primary' }

interface Style {
  // Estilo
  background?: Background;               // cor, gradiente, imagem; aceita token
  radius?: Value<number> | [number, number, number, number]; // por canto
  border?: Border;
  shadow?: Value<Shadow[]>;
  opacity?: number;
  blendMode?: BlendMode;                 // pós-MVP
  filter?: Filter[];                     // pós-MVP
  clip?: ClipOrMask;                     // pós-MVP

  // Layout
  display?: 'flex' | 'grid' | 'block';
  direction?: 'row' | 'column';
  gap?: Value<Space>;
  padding?: Value<Space> | [Space, Space, Space, Space];
  align?: Align; justify?: Justify;
  columns?: number | string;             // grid
  width?: Size; height?: Size; maxWidth?: Size;

  // Tipografia (para text/button)
  font?: Value<FontRef>; fontSize?: Value<number>; lineHeight?: number;
  color?: Value<Color>;

  // Movimento e Efeitos (pós-MVP, já reservados)
  motion?: Motion;
  effects?: EffectRef[];
}
```

Só existe o que está no schema. Isso limita o editor e a IA ao que o renderizador sabe desenhar e ao que a exportação sabe converter em CSS limpo.

## Tokens

```ts
interface Tokens {
  color:  Record<string, Color>;      // primary, surface, text, muted, accent...
  font:   { heading: FontRef; body: FontRef };
  type:   Record<string, TypeStyle>;  // display, h1, h2, body, small
  space:  Record<string, number>;     // xs..3xl
  radius: Record<string, number>;
  shadow: Record<string, Shadow[]>;
}
```

A IA define os tokens primeiro e usa referências a eles nos nós. Trocar a cor primária no painel de tokens repinta o site inteiro. Na exportação, tokens viram variáveis CSS (`--color-primary`).

## Slots

Um slot é uma marca sobre uma propriedade de um nó:

```ts
interface SlotDecl {
  key: string;                 // 'title', 'heroImage', 'ctaLink'
  kind: 'text' | 'image' | 'color' | 'link' | 'icon';
  path: string;                // 'props.content', 'props.src', 'style.base.background'
  label?: string;              // o que o cliente leigo vê: "Título principal"
  constraints?: { maxLength?: number; aspect?: string; palette?: 'tokens' };
}
```

- No **modo simples**, o editor só mostra os slots: clicar em um texto marcado abre a edição inline, clicar numa imagem abre o seletor de imagem. Todo o resto fica travado.
- No **modo avançado**, slots são só uma camada de informação, e tudo é editável.
- A IA marca slots quando gera (títulos, textos, imagens, botões, cores de destaque). O usuário pode adicionar ou remover no modo avançado.

## Componentes da galeria

```ts
interface ComponentDef {
  id: string;
  name: string;
  category: 'hero'|'features'|'testimonials'|'pricing'|'faq'|'cta'|'footer'|'header'|'card'|'other';
  root: NestedNode;            // subárvore aninhada, com ids locais
  slots: SlotDecl[];           // slots expostos (agregados da subárvore)
  thumbnail?: AssetRef;
  source: 'system' | 'ai' | 'user';
  scope: 'global' | 'workspace' | 'site';
}

interface ComponentRef { componentId: string; version: number; detached?: boolean; }
```

No MVP, inserir um componente **copia** a subárvore para o site e guarda a referência só para rastrear a origem. Instâncias ligadas (mudar o componente atualiza todos os usos) ficam para depois, porque trazem a complexidade de sobrescritas por instância.

## Entidades persistidas

```
workspace ─┬─ member (user, role)
           ├─ site ─┬─ site_version (snapshot do SiteDocument)
           │        ├─ site_op_log  (operações, para histórico e auditoria de IA)
           │        ├─ asset        (imagens enviadas ou geradas)
           │        ├─ deployment   (publicações; aponta para uma site_version)
           │        └─ domain
           ├─ component (galeria)
           └─ ai_run   (briefing, modelo, custo, entrada/saída resumidas)

-- extra
site ─┬─ event_rule ─┬─ action
      │              └─ segment
      └─ experiment ─── variant
```

Detalhes:

- **`site_version`** guarda o documento inteiro em JSONB. É simples e suficiente: um site de landing tem dezenas a poucas centenas de nós. Salvamento automático grava uma versão nova a cada N operações ou X segundos.
- **`site_op_log`** guarda as operações aplicadas com autor (`user` ou `ai`). Serve para mostrar o que a IA mudou e para depurar.
- **`deployment`** é imutável: publicar é congelar uma versão e gerar os arquivos estáticos. Voltar uma publicação é apontar o domínio para um deployment anterior.

## Versionamento do schema

`schemaVersion` no documento e migrações puras (`v3 → v4`) no pacote `schema`. Toda leitura do banco passa pelo migrador antes de chegar no editor.
