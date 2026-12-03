import Link from 'next/link';
import { EXAMPLES } from '@sb/examples';
import { normalizeSite } from '@sb/schema';

/** Sem banco ainda: a lista de sites são os exemplos escritos à mão. */
export default function Home() {
  const sites = Object.values(EXAMPLES).map((site) => {
    const doc = normalizeSite(site);
    const page = doc.nodes[doc.pages[0]!]!;
    return {
      id: doc.siteId,
      name: doc.name,
      title: page.type === 'page' ? page.props.title : '',
      sections: page.children.length,
      nodes: Object.keys(doc.nodes).length,
      colors: [doc.tokens.color.background, doc.tokens.color.primary, doc.tokens.color.text],
      font: doc.tokens.font.heading.family,
    };
  });

  return (
    <main className="home">
      <header className="home__head">
        <h1>Sites</h1>
        <p>
          Exemplos escritos à mão no mesmo formato que a IA vai gerar. As mudanças ficam salvas neste navegador.
        </p>
      </header>
      <ul className="home__list">
        {sites.map((s) => (
          <li key={s.id}>
            <Link href={`/editor/${s.id}`} className="site-card">
              <span className="site-card__swatches" aria-hidden="true">
                {s.colors.map((c) => (
                  <span key={c} style={{ background: c }} />
                ))}
              </span>
              <span className="site-card__name">{s.name}</span>
              <span className="site-card__meta">
                {s.sections} seções · {s.nodes} nós · {s.font}
              </span>
            </Link>
          </li>
        ))}
        <li>
          <div className="site-card site-card--disabled" title="Chega na fase 2 do roadmap">
            <span className="site-card__name">Gerar com IA a partir de um briefing</span>
            <span className="site-card__meta">Fase 2</span>
          </div>
        </li>
      </ul>
    </main>
  );
}
