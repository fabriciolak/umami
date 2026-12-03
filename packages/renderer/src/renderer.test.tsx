import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { EXAMPLES, padaria } from '@sb/examples';
import { normalizeSite } from '@sb/schema';
import { SiteRenderer, hrefFor, iconExists } from './index';
import { renderPageToHtml } from './static';

describe('HTML estático', () => {
  for (const [id, site] of Object.entries(EXAMPLES)) {
    it(`${id} gera documento completo e limpo`, () => {
      const doc = normalizeSite(site);
      const html = renderPageToHtml(doc);
      expect(html.startsWith('<!doctype html>')).toBe(true);
      expect(html).toContain('<meta name="viewport"');
      expect(html).not.toContain('data-node-id');
      expect(html).not.toContain('<script');
      expect(html.match(/<h1/g)).toHaveLength(1);
    });
  }

  it('usa as tags semânticas das seções e âncoras', () => {
    const html = renderPageToHtml(normalizeSite(padaria));
    expect(html).toContain('<header class="sb-section');
    expect(html).toContain('<footer class="sb-section');
    expect(html).toContain('id="encomendas"');
    expect(html).toContain('href="#encomendas"');
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
  });

  it('desenha ícones do Lucide como SVG', () => {
    const html = renderPageToHtml(normalizeSite(padaria));
    expect(html).toContain('lucide-wheat');
    expect(iconExists('calendar-days')).toBe(true);
    expect(iconExists('nao-existe')).toBe(false);
  });

  it('imagem sem src vira placeholder com o texto alternativo', () => {
    const html = renderPageToHtml(normalizeSite(padaria));
    expect(html).toContain('role="img" aria-label="Pães de casca escura');
  });

  it('escapa o título', () => {
    const doc = normalizeSite(padaria);
    const page = doc.nodes[doc.pages[0]!]!;
    if (page.type === 'page') page.props.title = '</title><script>alert(1)</script>';
    expect(renderPageToHtml(doc)).not.toContain('<script>alert');
  });
});

describe('modo editor', () => {
  it('marca cada nó com data-node-id', () => {
    const doc = normalizeSite(padaria);
    const html = renderToStaticMarkup(<SiteRenderer doc={doc} pageId={doc.pages[0]!} mode="editor" />);
    const count = html.match(/data-node-id=/g)?.length ?? 0;
    expect(count).toBe(Object.keys(doc.nodes).length);
  });
});

describe('links', () => {
  it('bloqueia javascript:', () => {
    expect(hrefFor({ kind: 'url', value: 'javascript:alert(1)' })).toBe('#');
    expect(hrefFor({ kind: 'url', value: 'https://exemplo.com' })).toBe('https://exemplo.com');
    expect(hrefFor({ kind: 'phone', value: '(11) 9 0000-0000' })).toBe('tel:11900000000');
    expect(hrefFor({ kind: 'anchor', value: '#precos' })).toBe('#precos');
  });
});
