import { describe, expect, it } from 'vitest';
import { padaria } from '@sb/examples';
import { normalizeSite } from '@sb/schema';
import { compileSite, compileTokens, styleToDeclarations, googleFontsUrl, nodeClass } from './index';

describe('styleToDeclarations', () => {
  it('tokens viram variáveis CSS', () => {
    expect(styleToDeclarations({ color: { token: 'color.primary' }, gap: { token: 'space.md' } })).toEqual({
      color: 'var(--color-primary)',
      gap: 'var(--space-md)',
    });
  });

  it('layout e tamanhos', () => {
    expect(
      styleToDeclarations({ display: 'grid', columns: 3, width: 'fill', maxWidth: 1120, justify: 'between', padding: [8, 16, 8, 16] }),
    ).toEqual({
      display: 'grid',
      'grid-template-columns': 'repeat(3, minmax(0, 1fr))',
      width: '100%',
      'max-width': '1120px',
      'justify-content': 'space-between',
      padding: '8px 16px 8px 16px',
    });
  });

  it('cantos individuais e sombra', () => {
    const d = styleToDeclarations({ radius: [4, 4, 0, 0], shadow: [{ x: 0, y: 2, blur: 8, color: 'rgba(0,0,0,.1)' }] });
    expect(d['border-radius']).toBe('4px 4px 0 0');
    expect(d['box-shadow']).toBe('0 2px 8px rgba(0,0,0,.1)');
  });

  it('textStyle usa as variáveis do tipo', () => {
    expect(styleToDeclarations({ textStyle: 'h2' })['font-size']).toBe('var(--type-h2-size)');
  });
});

describe('compileSite', () => {
  const doc = normalizeSite(padaria);
  const css = compileSite(doc);

  it('inclui tokens, base e uma classe por nó com estilo', () => {
    expect(css).toContain('--color-primary: #b5532d');
    expect(css).toContain('.sb-btn--primary');
    const hero = doc.nodes[doc.pages[0]!]!.children[1]!;
    expect(css).toContain(`.${nodeClass(hero)} {`);
  });

  it('sobrescritas viram media queries', () => {
    expect(css).toMatch(/@media \(max-width: 767px\) \{\n  \.n-[a-z0-9]+ \{ grid-template-columns: repeat\(1, minmax\(0, 1fr\)\); \}/);
  });

  it('tamanho de texto no celular vem do token', () => {
    expect(compileTokens(doc.tokens)).toMatch(/@media \(max-width: 767px\) \{\n  :root \{[^}]*--type-display-size: 40px/);
  });

  it('não emite CSS de nós ocultos', () => {
    const id = doc.nodes[doc.pages[0]!]!.children[1]!;
    const hidden = { ...doc, nodes: { ...doc.nodes, [id]: { ...doc.nodes[id]!, hidden: true } } };
    expect(compileSite(hidden)).not.toContain(`.${nodeClass(id)} {`);
  });

  it('URL do Google Fonts junta as duas famílias', () => {
    expect(googleFontsUrl(doc.tokens)).toBe(
      'https://fonts.googleapis.com/css2?family=Fraunces:wght@400;600&family=Work+Sans:wght@400;500;600&display=swap',
    );
  });
});
