import type { NestedSite } from '@sb/schema';
import { page, section, stack, grid, card, text, image, button, content, divider, url, anchor, shape, t } from './build';

/** Estúdio de interiores: preto e off-white, sans grande, verde-oliva de detalhe. */
export const estudio: NestedSite = {
  schemaVersion: 1,
  siteId: 'exemplo-estudio',
  name: 'Bloco Sete Interiores',
  tokens: {
    color: {
      primary: '#141414',
      onPrimary: '#f2f0eb',
      background: '#f2f0eb',
      surface: '#e8e5dd',
      text: '#141414',
      muted: '#5c5a55',
      border: '#cfcbc0',
      accent: '#6b7148',
    },
    font: {
      heading: { family: 'Space Grotesk', fallback: 'sans-serif', source: 'google', weights: [500, 700] },
      body: { family: 'IBM Plex Sans', fallback: 'sans-serif', source: 'google', weights: [400, 500] },
    },
    type: {
      display: { font: 'heading', size: 88, mobileSize: 44, weight: 500, lineHeight: 0.98, letterSpacing: -0.04 },
      h2: { font: 'heading', size: 44, mobileSize: 32, weight: 500, lineHeight: 1.08, letterSpacing: -0.02 },
      h3: { font: 'heading', size: 24, weight: 500, lineHeight: 1.2 },
      number: { font: 'heading', size: 14, weight: 700, lineHeight: 1.2, letterSpacing: 0.04 },
      body: { font: 'body', size: 17, mobileSize: 16, weight: 400, lineHeight: 1.6 },
      small: { font: 'body', size: 14, weight: 500, lineHeight: 1.45 },
    },
    space: { xs: 8, sm: 14, md: 24, lg: 40, xl: 72, '2xl': 128 },
    radius: { none: 0, sm: 2, pill: 999 },
    shadow: {},
  },
  pages: [
    page({ title: 'Bloco Sete · Interiores residenciais', path: '/', lang: 'pt-BR' }, [
      section(
        { tag: 'header', category: 'header' },
        { padding: [t('space.md'), 24, t('space.md'), 24] },
        [
          content({ direction: 'row', justify: 'between', align: 'center' }, [
            text('span', 'BLOCO SETE', { textStyle: 'number', color: t('color.text') }),
            button('Agendar visita', anchor('contato'), 'secondary'),
          ]),
        ],
        { name: 'Topo' },
      ),
      section(
        { tag: 'section', category: 'hero', purpose: 'Posicionar o estúdio para reformas de apartamentos' },
        { padding: [t('space.xl'), 24, t('space.xl'), 24], gap: t('space.xl') },
        [
          content({ gap: t('space.lg') }, [
            text('h1', 'Reformas de apartamento pensadas para quem mora nelas.', { textStyle: 'display', color: t('color.text'), maxWidth: 980 }),
            stack({ direction: 'row', justify: 'between', align: 'end', gap: t('space.lg'), wrap: true }, [
              text('p', 'Projeto, obra e marcenaria com um só time. Atendemos 6 apartamentos por semestre em São Paulo para acompanhar cada um de perto.', {
                textStyle: 'body',
                color: t('color.muted'),
                maxWidth: 460,
              }),
              button('Ver projetos', anchor('projetos'), 'primary'),
            ]),
          ]),
          image('Sala com marcenaria clara, piso de madeira e janela ampla', { aspect: '16/7', width: 'fill', maxWidth: 1120, alignSelf: 'center' }, {
            mobile: { aspect: '4/3' },
            prompt: 'sala de apartamento reformado, marcenaria clara, luz natural, minimalista',
          }),
        ],
        { name: 'Destaque' },
      ),
      section(
        { tag: 'section', anchor: 'projetos', category: 'features', purpose: 'Explicar o que o estúdio faz' },
        { padding: [t('space.2xl'), 24, t('space.2xl'), 24], background: { kind: 'color', color: t('color.surface') } },
        [
          shape('ring', t('color.border'), { bottom: -180, left: -140, width: 420, height: 420 }),
          grid({ width: 'fill', maxWidth: 1120, alignSelf: 'center', columns: 2, gap: t('space.xl') }, [
            text('h2', 'O que fazemos, do primeiro desenho à entrega da chave.', { textStyle: 'h2', color: t('color.text') }),
            stack({ gap: t('space.lg') }, [
              ...[
                ['01', 'Projeto de interiores', 'Levantamento, layout, iluminação e detalhamento de marcenaria em 5 a 7 semanas.'],
                ['02', 'Gestão da obra', 'Cronograma semanal, compra de materiais e uma visita nossa por semana na obra.'],
                ['03', 'Marcenaria própria', 'Móveis feitos na nossa oficina em Osasco, com acabamento conferido antes da instalação.'],
              ].flatMap(([n, h, p], i) => [
                ...(i > 0 ? [divider({ color: t('color.border') })] : []),
                card({ direction: 'row', gap: t('space.md'), align: 'start' }, [
                  text('span', n!, { textStyle: 'number', color: t('color.accent'), width: 32 }),
                  stack({ gap: t('space.xs') }, [
                    text('h3', h!, { textStyle: 'h3', color: t('color.text') }),
                    text('p', p!, { textStyle: 'body', color: t('color.muted') }),
                  ]),
                ], { name: `Serviço ${n}` }),
              ]),
            ]),
          ], { mobile: { columns: 1, gap: t('space.lg') }, name: 'Serviços' }),
        ],
        { name: 'Serviços' },
      ),
      section(
        { tag: 'section', anchor: 'contato', category: 'cta', purpose: 'Agendar visita técnica' },
        { padding: [t('space.2xl'), 24, t('space.2xl'), 24], background: { kind: 'color', color: t('color.primary') } },
        [
          content({ gap: t('space.md'), align: 'start' }, [
            text('h2', 'A primeira visita ao apartamento é gratuita.', { textStyle: 'h2', color: t('color.onPrimary'), maxWidth: 720 }),
            text('p', 'Levamos uma trena, ouvimos o que incomoda na casa hoje e saímos com uma estimativa de prazo e faixa de custo.', {
              textStyle: 'body',
              color: t('color.border'),
              maxWidth: 560,
            }),
            button('Agendar visita', url('mailto:contato@blocosete.example'), 'secondary', {
              background: { kind: 'color', color: t('color.onPrimary') },
              color: t('color.primary'),
            }),
          ]),
        ],
        { name: 'Contato' },
      ),
      section(
        { tag: 'footer', category: 'footer' },
        { padding: [t('space.lg'), 24, t('space.lg'), 24] },
        [
          content({ direction: 'row', justify: 'between', wrap: true, gap: t('space.md') }, [
            text('span', 'Bloco Sete Interiores · São Paulo', { textStyle: 'small', color: t('color.muted') }),
            text('span', 'contato@blocosete.example', { textStyle: 'small', color: t('color.muted') }),
          ]),
        ],
        { name: 'Rodapé' },
      ),
    ]) as NestedSite['pages'][number],
  ],
};
