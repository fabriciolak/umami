import { renderToStaticMarkup } from 'react-dom/server';
import type { NodeId, SiteDocument } from '@sb/schema';
import { getNode } from '@sb/schema';
import { compileSite, googleFontsUrl } from '@sb/style';
import { SiteRenderer } from './SiteRenderer';

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export interface StaticPage {
  /** Caminho do arquivo dentro do export: 'index.html', 'sobre/index.html'. */
  file: string;
  html: string;
}

/** Documento HTML completo de uma página, com CSS embutido. Sem JavaScript. */
export function renderPageToHtml(doc: SiteDocument, pageId: NodeId = doc.pages[0]!): string {
  const page = getNode(doc, pageId);
  if (page.type !== 'page') throw new Error(`${pageId} não é uma página`);
  const body = renderToStaticMarkup(<SiteRenderer doc={doc} pageId={pageId} mode="static" />);
  const css = compileSite(doc, { pageId });
  const fonts = googleFontsUrl(doc.tokens);
  const { title, description, lang } = page.props;

  return `<!doctype html>
<html lang="${escapeHtml(lang ?? 'pt-BR')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
${description ? `<meta name="description" content="${escapeHtml(description)}">\n<meta property="og:description" content="${escapeHtml(description)}">\n` : ''}<meta property="og:title" content="${escapeHtml(title)}">
${fonts ? `<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="${escapeHtml(fonts)}">\n` : ''}<style>
${css}
</style>
</head>
<body>
${body}
</body>
</html>
`;
}

/** Todas as páginas do site como arquivos estáticos. */
export function renderSiteToFiles(doc: SiteDocument): StaticPage[] {
  return doc.pages.map((pageId) => {
    const page = getNode(doc, pageId);
    const path = page.type === 'page' ? page.props.path : '/';
    const dir = path.replace(/^\/+|\/+$/g, '');
    return { file: dir ? `${dir}/index.html` : 'index.html', html: renderPageToHtml(doc, pageId) };
  });
}
