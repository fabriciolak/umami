// Prévia em miniatura do site e quadro da identidade visual. Tudo desenhado com a própria direção,
// para a pessoa ver a marca aplicada e não uma lista de valores.
import { useEffect, type CSSProperties } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { fontesUrl, SECAO_LABEL, TIPOS_SECAO, type Direcao, type Secao, type TipoSecao } from './direcao';

/** Carrega fontes do Google Fonts uma vez por conjunto. */
export function useFontes(fams: string[]) {
  const key = [...new Set(fams.filter(Boolean))].sort().join('|');
  useEffect(() => {
    if (!key) return;
    const id = `gf-${key.replace(/[^a-z0-9]/gi, '')}`.slice(0, 120);
    if (document.getElementById(id)) return;
    const l = document.createElement('link');
    l.id = id;
    l.rel = 'stylesheet';
    l.href = fontesUrl(key.split('|'));
    document.head.appendChild(l);
  }, [key]);
}

export function varsDe(d: Direcao): CSSProperties {
  const c = d.cores;
  return {
    '--m-fundo': c.fundo,
    '--m-sup': c.superficie,
    '--m-texto': c.texto,
    '--m-apoio': c.apoio,
    '--m-dest': c.destaque,
    '--m-sobre': c.sobreDestaque,
    '--m-linha': c.linha,
    '--m-titulo': `'${d.fontes.titulo}', system-ui, sans-serif`,
    '--m-corpo': `'${d.fontes.texto}', system-ui, sans-serif`,
    '--m-peso': String(d.fontes.pesoTitulo),
    '--m-raio': `${d.forma.raio}px`,
    '--m-btn-raio': d.forma.raio >= 20 ? '999px' : `${d.forma.raio}px`,
    '--m-esp': d.fontes.titulos === 'abertos' ? '0' : '-0.03em',
  } as CSSProperties;
}

const TAM_GIGANTE = { contida: 34, media: 44, dramatica: 58 };

/** Um "site" de bolso: cabeçalho, abertura, três blocos. Muda na hora a cada escolha. */
export function MiniSite({ d, subtitulo, rotulo }: { d: Direcao; subtitulo?: string; rotulo?: string }) {
  useFontes([d.fontes.titulo, d.fontes.texto]);
  const abertura = d.secoes.find((s) => s.tipo === 'abertura');
  const nav = d.secoes.filter((s) => !['cabecalho', 'abertura', 'rodape'].includes(s.tipo)).slice(0, 3);
  const pad = d.forma.densidade === 'denso' ? 22 : 34;
  return (
    <div className="mini" style={varsDe(d)}>
      {rotulo && <span className="mini-tag">{rotulo}</span>}
      <div className="mini-top">
        <strong>{d.marca || 'Sua marca'}</strong>
        <nav>
          {nav.map((s) => <span key={s.id}>{SECAO_LABEL[s.tipo]}</span>)}
          <span className="mini-btn sm">{d.acao.texto}</span>
        </nav>
      </div>
      <div className="mini-hero" style={{ padding: `${pad}px 28px ${pad + 6}px` }}>
        <h1 style={{ fontSize: TAM_GIGANTE[d.forma.escala] }}>{abertura?.titulo || d.conceito || d.marca}</h1>
        {subtitulo && <p>{subtitulo}</p>}
        <div className="mini-actions">
          <span className="mini-btn">{d.acao.texto}</span>
          <span className="mini-link">Ver como funciona</span>
        </div>
      </div>
      <div className="mini-cards">
        {(nav.length ? nav : d.secoes.slice(0, 3)).map((s, i) => (
          <div key={s.id} className="mini-card">
            <span className="mini-num">{String(i + 1).padStart(2, '0')}</span>
            <b>{s.titulo || SECAO_LABEL[s.tipo]}</b>
            <i />
            <i style={{ width: '62%' }} />
          </div>
        ))}
      </div>
      <div className="mini-swatches">
        {[d.cores.fundo, d.cores.superficie, d.cores.texto, d.cores.destaque, d.cores.linha].map((c, i) => <span key={i} style={{ background: c }} />)}
      </div>
    </div>
  );
}

const PAPEIS: [keyof Direcao['cores'], string][] = [
  ['fundo', 'Fundo'],
  ['superficie', 'Superfície'],
  ['texto', 'Texto'],
  ['apoio', 'Apoio'],
  ['destaque', 'Destaque'],
  ['sobreDestaque', 'Sobre o destaque'],
  ['linha', 'Linha'],
];
const ESTRATEGIA = { contida: 'Contida: neutros e um destaque raro', comprometida: 'Comprometida: uma cor forte em boa parte', paleta: 'Paleta: cores com papéis', banhada: 'Cor no fundo: o fundo é a cor' };

/** Quadro da identidade: substitui o documento de direção em slides por uma página só, viva. */
export function QuadroIdentidade({ d, rascunho, onSecoes }: { d: Direcao; rascunho?: boolean; onSecoes?: (s: Secao[]) => void }) {
  useFontes([d.fontes.titulo, d.fontes.texto]);
  const abertura = d.secoes.find((s) => s.tipo === 'abertura');
  const mover = (i: number, dir: -1 | 1) => {
    if (!onSecoes) return;
    const s = d.secoes.slice();
    const j = i + dir;
    if (j < 0 || j >= s.length) return;
    [s[i], s[j]] = [s[j], s[i]];
    onSecoes(s);
  };
  return (
    <div className={`quadro ${rascunho ? 'is-rascunho' : ''}`} style={varsDe(d)}>
      <section className="q-capa">
        <span className="q-rotulo">Conceito</span>
        <h2>{d.conceito || 'O conceito sai da IA.'}</h2>
        {d.palavras.length > 0 && <div className="q-chips">{d.palavras.map((p) => <span key={p}>{p}</span>)}</div>}
        {d.tensao && <p className="q-tensao">{d.tensao}</p>}
      </section>

      <section className="q-bloco">
        <span className="q-rotulo">Cores · {ESTRATEGIA[d.cores.estrategia]}</span>
        <div className="q-cores">
          {PAPEIS.map(([k, label]) => (
            <div key={k} className={`q-cor q-cor-${k}`}>
              <span style={{ background: d.cores[k] as string }} />
              <b>{label}</b>
              <code>{String(d.cores[k]).toUpperCase()}</code>
            </div>
          ))}
        </div>
      </section>

      <section className="q-bloco q-tipo">
        <span className="q-rotulo">Tipografia</span>
        <div className="q-aa">Aa</div>
        <div>
          <h3>{abertura?.titulo || d.marca}</h3>
          <p>Texto corrido em {d.fontes.texto}. Uma frase real do site fica assim, com o tamanho e o peso que o visitante vai ler.</p>
          <small>
            {d.fontes.titulo} {d.fontes.pesoTitulo} nos títulos, {d.fontes.titulos} · {d.fontes.texto} {d.fontes.pesoTexto} no texto · cantos de {d.forma.raio}px · ritmo {d.forma.densidade}
          </small>
        </div>
      </section>

      {(d.assinatura || d.movimento || d.imagem) && (
        <section className="q-bloco q-linhas">
          {d.assinatura && <p><b>Assinatura</b>{d.assinatura}</p>}
          {d.imagem && <p><b>Imagem</b>{d.imagem}</p>}
          {d.movimento && <p><b>Movimento</b>{d.movimento}</p>}
        </section>
      )}

      {(d.assets.length > 0 || d.fora.length > 0) && (
        <section className="q-bloco q-duas">
          {d.assets.length > 0 && (
            <div>
              <span className="q-rotulo">Assets sugeridos</span>
              <ul>{d.assets.map((a, i) => <li key={i}><b>{a.tipo}</b> {a.oque}{a.onde ? ` · ${a.onde}` : ''}</li>)}</ul>
            </div>
          )}
          {d.fora.length > 0 && (
            <div>
              <span className="q-rotulo">Fica de fora</span>
              <ul>{d.fora.map((f, i) => <li key={i}>{f}</li>)}</ul>
            </div>
          )}
        </section>
      )}

      <section className="q-bloco">
        <span className="q-rotulo">Estrutura · {d.secoes.length} seções</span>
        <ol className="q-secoes">
          {d.secoes.map((s, i) => (
            <li key={s.id}>
              <span className="q-n">{i + 1}</span>
              <div>
                {onSecoes ? (
                  <>
                    <select
                      aria-label={`Tipo da seção ${i + 1}`}
                      value={s.tipo}
                      onChange={(e) => onSecoes(d.secoes.map((x, k) => (k === i ? { ...x, tipo: e.target.value as TipoSecao } : x)))}
                    >
                      {TIPOS_SECAO.map((t) => <option key={t} value={t}>{SECAO_LABEL[t]}</option>)}
                    </select>
                    <input aria-label={`Título da seção ${i + 1}`} value={s.titulo} onChange={(e) => onSecoes(d.secoes.map((x, k) => (k === i ? { ...x, titulo: e.target.value } : x)))} />
                  </>
                ) : (
                  <>
                    <em>{SECAO_LABEL[s.tipo]}</em>
                    <b>{s.titulo}</b>
                  </>
                )}
                {s.mensagem && <small>{s.mensagem}</small>}
                {s.forma && <small className="q-forma">{s.forma}</small>}
              </div>
              {onSecoes && (
                <span className="q-acoes">
                  <button title="Subir" aria-label="Subir" onClick={() => mover(i, -1)}><ArrowUp size={13} /></button>
                  <button title="Descer" aria-label="Descer" onClick={() => mover(i, 1)}><ArrowDown size={13} /></button>
                  <button title="Tirar" aria-label="Tirar" onClick={() => onSecoes(d.secoes.filter((_, k) => k !== i))}><Trash2 size={13} /></button>
                </span>
              )}
            </li>
          ))}
        </ol>
        {onSecoes && (
          <button
            className="q-add"
            onClick={() => {
              const n = d.secoes.slice();
              const pos = Math.max(0, n.findIndex((s) => s.tipo === 'rodape'));
              n.splice(pos || n.length, 0, { id: `secao-${Date.now().toString(36).slice(-4)}`, tipo: 'apresentacao', titulo: 'Nova seção', mensagem: '', forma: '', efeito: '' });
              onSecoes(n);
            }}
          >
            <Plus size={13} /> Adicionar seção
          </button>
        )}
      </section>
    </div>
  );
}
