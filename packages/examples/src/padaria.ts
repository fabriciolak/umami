import type { NestedSite } from '@sb/schema';
import { page, section, stack, grid, card, text, image, button, icon, shape, content, url, anchor, t } from './build';

/** Padaria de bairro: tom caloroso, serifada nos títulos, terracota. */
export const padaria: NestedSite = {
  schemaVersion: 1,
  siteId: 'exemplo-padaria',
  name: 'Fermento Padaria',
  tokens: {
    color: {
      primary: '#b5532d',
      onPrimary: '#fff8f0',
      background: '#f4ede1',
      surface: '#fbf7f0',
      text: '#2a1d14',
      muted: '#6b5a4c',
      border: '#e2d6c4',
      dark: '#2a1d14',
      onDark: '#f4ede1',
      glow: '#e9a46f',
    },
    font: {
      heading: { family: 'Fraunces', fallback: 'serif', source: 'google', weights: [400, 600] },
      body: { family: 'Work Sans', fallback: 'sans-serif', source: 'google', weights: [400, 500, 600] },
    },
    type: {
      display: { font: 'heading', size: 64, mobileSize: 40, weight: 600, lineHeight: 1.05, letterSpacing: -0.02 },
      h2: { font: 'heading', size: 40, mobileSize: 30, weight: 600, lineHeight: 1.15, letterSpacing: -0.01 },
      h3: { font: 'heading', size: 22, weight: 600, lineHeight: 1.3 },
      quote: { font: 'heading', size: 32, mobileSize: 24, weight: 400, lineHeight: 1.35 },
      body: { font: 'body', size: 17, mobileSize: 16, weight: 400, lineHeight: 1.6 },
      small: { font: 'body', size: 14, weight: 500, lineHeight: 1.45 },
      eyebrow: { font: 'body', size: 13, weight: 600, lineHeight: 1.4, letterSpacing: 0.08, uppercase: true },
    },
    space: { xs: 8, sm: 12, md: 20, lg: 32, xl: 56, '2xl': 96 },
    radius: { sm: 6, md: 14, lg: 28, pill: 999 },
    shadow: { soft: [{ x: 0, y: 10, blur: 30, color: 'rgba(42, 29, 20, 0.08)' }] },
  },
  pages: [
    page({ title: 'Fermento Padaria · Vila Mariana', path: '/', lang: 'pt-BR', description: 'Pão de fermentação natural assado toda madrugada na Vila Mariana.' }, [
      section(
        { tag: 'header', category: 'header', purpose: 'Marca e caminho rápido para encomendar' },
        { padding: [t('space.md'), 24, t('space.md'), 24], background: { kind: 'color', color: t('color.background') } },
        [
          content({ direction: 'row', justify: 'between', align: 'center', gap: t('space.md') }, [
            text('span', 'Fermento', { textStyle: 'h3', color: t('color.text') }, { name: 'Marca' }),
            stack({ direction: 'row', align: 'center', gap: t('space.xs') }, [
              button('Pães', anchor('paes'), 'ghost', {}, { mobile: { display: 'none' } }),
              button('Horários', anchor('horarios'), 'ghost', {}, { mobile: { display: 'none' } }),
              button('Encomendar', anchor('encomendas'), 'primary'),
            ], { name: 'Navegação' }),
          ]),
        ],
        { name: 'Topo' },
      ),

      section(
        { tag: 'section', category: 'hero', purpose: 'Mostrar o produto e levar a ver o cardápio da semana' },
        { padding: [t('space.xl'), 24, t('space.2xl'), 24], background: { kind: 'color', color: t('color.background') } },
        [
          shape('glow', t('color.glow'), { top: -120, right: -160, width: 520, height: 520, opacity: 0.55 }),
          grid({ width: 'fill', maxWidth: 1120, alignSelf: 'center', columns: 2, gap: t('space.xl'), align: 'center' }, [
            stack({ gap: t('space.md') }, [
              text('span', 'Vila Mariana · desde 2016', { textStyle: 'eyebrow', color: t('color.primary') }),
              text('h1', 'Pão de fermentação lenta, assado toda madrugada.', { textStyle: 'display', color: t('color.text') }),
              text(
                'p',
                'Massa madre de nove anos, farinha de moinho pequeno e 36 horas de descanso antes do forno. A fornada das 7h costuma acabar até as 10h.',
                { textStyle: 'body', color: t('color.muted'), maxWidth: 480 },
              ),
              stack({ direction: 'row', gap: t('space.sm'), wrap: true }, [
                button('Ver o cardápio da semana', anchor('paes'), 'primary'),
                button('Como encomendar', anchor('encomendas'), 'secondary'),
              ]),
            ], { name: 'Texto do destaque' }),
            image('Pães de casca escura esfriando sobre uma bancada de madeira', { aspect: '4/5', radius: t('radius.lg'), width: 'fill' }, {
              prompt: 'pães de fermentação natural, casca escura, bancada de madeira, luz da manhã',
              name: 'Foto dos pães',
            }),
          ], { mobile: { columns: 1 }, name: 'Destaque' }),
        ],
        { name: 'Destaque' },
      ),

      section(
        { tag: 'section', anchor: 'paes', category: 'features', purpose: 'Apresentar os pães principais' },
        { padding: [t('space.2xl'), 24, t('space.2xl'), 24], background: { kind: 'color', color: t('color.surface') } },
        [
          content({ gap: t('space.xl') }, [
            stack({ gap: t('space.sm'), maxWidth: 560 }, [
              text('span', 'Toda semana', { textStyle: 'eyebrow', color: t('color.primary') }),
              text('h2', 'O que sai do forno', { textStyle: 'h2', color: t('color.text') }),
            ]),
            grid({ columns: 3, gap: t('space.md') }, [
              card({ gap: t('space.sm'), padding: t('space.lg'), radius: t('radius.md'), background: { kind: 'color', color: t('color.background') }, border: { width: 1, style: 'solid', color: t('color.border') } }, [
                icon('wheat', { color: t('color.primary') }, 28),
                text('h3', 'Campagne', { textStyle: 'h3', color: t('color.text') }),
                text('p', 'Casca grossa e miolo úmido. Pesa 900 g e dura cinco dias embrulhado em pano.', { textStyle: 'body', color: t('color.muted') }),
              ], { name: 'Card Campagne' }),
              card({ gap: t('space.sm'), padding: t('space.lg'), radius: t('radius.md'), background: { kind: 'color', color: t('color.background') }, border: { width: 1, style: 'solid', color: t('color.border') } }, [
                icon('flame', { color: t('color.primary') }, 28),
                text('h3', 'Centeio 70%', { textStyle: 'h3', color: t('color.text') }),
                text('p', 'Denso e levemente ácido. Vai bem com manteiga salgada e peixe defumado.', { textStyle: 'body', color: t('color.muted') }),
              ], { name: 'Card Centeio' }),
              card({ gap: t('space.sm'), padding: t('space.lg'), radius: t('radius.md'), background: { kind: 'color', color: t('color.background') }, border: { width: 1, style: 'solid', color: t('color.border') } }, [
                icon('calendar-days', { color: t('color.primary') }, 28),
                text('h3', 'Focaccia de sábado', { textStyle: 'h3', color: t('color.text') }),
                text('p', 'Só aos sábados, com o tomate e as ervas que chegarem da feira de sexta.', { textStyle: 'body', color: t('color.muted') }),
              ], { name: 'Card Focaccia' }),
            ], { tablet: { columns: 2 }, mobile: { columns: 1 }, name: 'Pães' }),
          ]),
        ],
        { name: 'Pães' },
      ),

      section(
        { tag: 'section', category: 'testimonials', purpose: 'Prova social de cliente antigo' },
        { padding: [t('space.2xl'), 24, t('space.2xl'), 24], background: { kind: 'color', color: t('color.dark') } },
        [
          content({ gap: t('space.md'), maxWidth: 760 }, [
            text('p', '“Compro o campagne de quinta desde a primeira fornada. Já levei para três mudanças de apartamento e nunca achei outro igual perto de casa.”', {
              textStyle: 'quote',
              color: t('color.onDark'),
            }),
            text('span', 'Marta, cliente desde 2016', { textStyle: 'small', color: t('color.glow') }),
          ]),
        ],
        { name: 'Depoimento' },
      ),

      section(
        { tag: 'section', anchor: 'encomendas', category: 'cta', purpose: 'Converter em encomenda' },
        { padding: [t('space.2xl'), 24, t('space.2xl'), 24], background: { kind: 'color', color: t('color.background') } },
        [
          content({ direction: 'row', justify: 'between', align: 'center', gap: t('space.lg'), wrap: true }, [
            stack({ gap: t('space.sm'), maxWidth: 560 }, [
              text('h2', 'Encomende até quinta, retire no sábado.', { textStyle: 'h2', color: t('color.text') }),
              text('p', 'Terça a sábado, das 7h às 13h. Rua Joaquim Távora, 1240.', { textStyle: 'body', color: t('color.muted') }),
            ]),
            button('Encomendar pelo WhatsApp', url('https://wa.me/5511900000000', true), 'primary'),
          ]),
        ],
        { name: 'Encomendas' },
      ),

      section(
        { tag: 'footer', anchor: 'horarios', category: 'footer', purpose: 'Contato e redes' },
        { padding: [t('space.lg'), 24, t('space.lg'), 24], background: { kind: 'color', color: t('color.surface') } },
        [
          content({ direction: 'row', justify: 'between', align: 'center', gap: t('space.md'), wrap: true }, [
            text('span', '© Fermento Padaria', { textStyle: 'small', color: t('color.muted') }),
            button('Instagram', url('https://instagram.com/', true), 'ghost'),
          ]),
        ],
        { name: 'Rodapé' },
      ),
    ]) as NestedSite['pages'][number],
  ],
};
