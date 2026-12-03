/**
 * Blocos do painel "Adicionar". Usam só tokens que todo site tem
 * (REQUIRED_COLOR_TOKENS e REQUIRED_TYPE_TOKENS), então funcionam em qualquer site.
 */
import type { NestedNode, Style } from '@sb/schema';

const t = (token: string) => ({ token });
const rs = (base: Style = {}, mobile?: Style) => ({ base, ...(mobile ? { mobile } : {}) });
const inner = (style: Style, children: NestedNode[]): NestedNode => ({
  type: 'stack',
  props: {},
  style: rs({ width: 'fill', maxWidth: 1120, alignSelf: 'center', ...style }),
  children,
});
const sectionStyle: Style = { padding: [96, 24, 96, 24], background: { kind: 'color', color: t('color.background') } };
const txt = (tag: 'h2' | 'h3' | 'p' | 'span', content: string, textStyle: string, color = 'color.text'): NestedNode => ({
  type: 'text',
  props: { tag, content },
  style: rs({ textStyle, color: t(color) }),
});
const btn = (label: string, variant: 'primary' | 'secondary' | 'ghost' = 'primary'): NestedNode => ({
  type: 'button',
  props: { label, variant, link: { kind: 'url', value: '#' } },
  style: rs(),
});
const img = (alt: string, aspect = '4/3'): NestedNode => ({
  type: 'image',
  props: { src: '', alt, fit: 'cover' },
  style: rs({ aspect, width: 'fill', radius: 12 }),
});
const cardNode = (title: string): NestedNode => ({
  type: 'card',
  props: {},
  style: rs({ gap: 12, padding: 28, radius: 14, background: { kind: 'color', color: t('color.surface') }, border: { width: 1, style: 'solid', color: t('color.border') } }),
  children: [
    { type: 'icon', props: { set: 'lucide', name: 'sparkle', size: 24, strokeWidth: 1.75 }, style: rs({ color: t('color.primary') }) },
    txt('h3', title, 'h3'),
    txt('p', 'Uma ou duas frases concretas sobre este ponto. Troque por um fato do negócio.', 'body', 'color.muted'),
  ],
});

export interface CatalogItem {
  id: string;
  label: string;
  hint: string;
  node: NestedNode;
}

export const SECTIONS: CatalogItem[] = [
  {
    id: 'blank',
    label: 'Seção em branco',
    hint: 'Fundo e espaçamento, sem conteúdo',
    node: { type: 'section', name: 'Seção', props: { tag: 'section', category: 'other' }, style: rs(sectionStyle), children: [inner({ gap: 24 }, [])] },
  },
  {
    id: 'split',
    label: 'Texto e imagem',
    hint: 'Duas colunas; vira uma no celular',
    node: {
      type: 'section',
      name: 'Texto e imagem',
      props: { tag: 'section', category: 'about' },
      style: rs(sectionStyle),
      children: [
        {
          type: 'grid',
          props: {},
          style: rs({ display: 'grid', columns: 2, gap: 56, align: 'center', width: 'fill', maxWidth: 1120, alignSelf: 'center' }, { columns: 1, gap: 32 }),
          children: [
            {
              type: 'stack',
              props: {},
              style: rs({ gap: 16 }),
              children: [txt('h2', 'Um título que diz o que muda para o cliente', 'h2'), txt('p', 'Explique como funciona em duas ou três frases.', 'body', 'color.muted'), btn('Saiba como')],
            },
            img('Descreva a foto que deve ir aqui'),
          ],
        },
      ],
    },
  },
  {
    id: 'cards',
    label: 'Três cards',
    hint: 'Título e três pontos lado a lado',
    node: {
      type: 'section',
      name: 'Cards',
      props: { tag: 'section', category: 'features' },
      style: rs({ ...sectionStyle, background: { kind: 'color', color: t('color.surface') } }),
      children: [
        inner({ gap: 40 }, [
          txt('h2', 'Três motivos, um por card', 'h2'),
          {
            type: 'grid',
            props: {},
            style: { base: { display: 'grid', columns: 3, gap: 20 }, tablet: { columns: 2 }, mobile: { columns: 1 } },
            children: [cardNode('Primeiro ponto'), cardNode('Segundo ponto'), cardNode('Terceiro ponto')],
          },
        ]),
      ],
    },
  },
  {
    id: 'cta',
    label: 'Chamada final',
    hint: 'Frase forte e um botão',
    node: {
      type: 'section',
      name: 'Chamada',
      props: { tag: 'section', category: 'cta' },
      style: rs({ ...sectionStyle, background: { kind: 'color', color: t('color.primary') } }),
      children: [
        inner({ gap: 20, align: 'start' }, [
          txt('h2', 'O próximo passo, dito de forma direta.', 'h2', 'color.onPrimary'),
          { ...btn('Falar com a gente', 'secondary'), style: rs({ background: { kind: 'color', color: t('color.onPrimary') }, color: t('color.primary') }) },
        ]),
      ],
    },
  },
];

export const ELEMENTS: CatalogItem[] = [
  { id: 'heading', label: 'Título', hint: 'h2', node: txt('h2', 'Novo título', 'h2') },
  { id: 'text', label: 'Texto', hint: 'parágrafo', node: txt('p', 'Novo parágrafo.', 'body', 'color.muted') },
  { id: 'button', label: 'Botão', hint: 'link', node: btn('Novo botão') },
  { id: 'image', label: 'Imagem', hint: 'provisória', node: img('Nova imagem') },
  { id: 'icon', label: 'Ícone', hint: 'Lucide', node: { type: 'icon', props: { set: 'lucide', name: 'star', size: 28, strokeWidth: 1.75 }, style: rs({ color: t('color.primary') }) } },
  { id: 'divider', label: 'Divisor', hint: 'linha', node: { type: 'divider', props: {}, style: rs({ color: t('color.border') }) } },
  { id: 'stack', label: 'Pilha', hint: 'container vertical', node: { type: 'stack', props: {}, style: rs({ gap: 16 }), children: [] } },
  { id: 'row', label: 'Linha', hint: 'container horizontal', node: { type: 'stack', name: 'Linha', props: {}, style: rs({ direction: 'row', gap: 12, align: 'center', wrap: true }), children: [] } },
  { id: 'grid', label: 'Grade', hint: '2 colunas', node: { type: 'grid', props: {}, style: rs({ display: 'grid', columns: 2, gap: 20 }, { columns: 1 }), children: [] } },
  { id: 'card', label: 'Card', hint: 'caixa com fundo', node: cardNode('Novo card') },
];

export const SHAPES: CatalogItem[] = (['glow', 'blob', 'ring', 'dots'] as const).map((kind) => ({
  id: `shape-${kind}`,
  label: { glow: 'Brilho', blob: 'Bolha', ring: 'Anel', dots: 'Pontos' }[kind],
  hint: 'decorativa',
  node: {
    type: 'shape',
    props: { kind, color: t(kind === 'ring' ? 'color.border' : 'color.primary') },
    style: rs({ position: 'absolute', top: -60, right: -60, width: 320, height: 320, zIndex: 0, opacity: kind === 'glow' ? 0.5 : 0.25 }),
  },
}));
