// Onboarding em quatro passos: conversa, orientação, identidade e construção.
// O que dá para fazer sem IA acontece na hora no navegador. A IA entra em dois pontos:
// uma chamada para a identidade (com a estrutura junto) e uma por seção na construção, com cache.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, ImagePlus, RefreshCw, Shuffle, Sparkles, Type, X, Contrast, Square, CircleSlash } from 'lucide-react';
import { api, fmtTokens, reduzirImagem, somaUso, type IaConfig, type Uso, type Workspace } from './api';
import {
  CLIMA_PADRAO, coresPara, fundoEscuro, montarPagina, ORIENTACOES, outraCor, outraFonte, rascunho, SECAO_LABEL, secaoLocal,
  type Briefing, type Direcao, type Orientacao,
} from './direcao';
import { MiniSite, QuadroIdentidade } from './Identidade';

type Etapa = 'conversa' | 'orientacao' | 'identidade' | 'construcao';
const PASSOS: [Etapa, string][] = [['conversa', 'Conversa'], ['orientacao', 'Orientação'], ['identidade', 'Identidade'], ['construcao', 'Construção']];

const tokensDe = (u?: Uso) => (u ? (u.inputTokens || 0) + (u.outputTokens || 0) : 0);

export function Onboarding({ ws, ia, onMudou, abrirEditor }: { ws: Workspace; ia: IaConfig | null; onMudou: () => void; abrirEditor: () => void }) {
  const ob = ws.onboarding;
  const [etapa, setEtapa] = useState<Etapa>(ob.etapa === 'pronto' ? 'construcao' : ob.etapa);
  const [briefing, setBriefing] = useState<Briefing>(ob.briefing || {});
  const [orient, setOrient] = useState<Orientacao>(ob.orientacao || {});
  const [tocados, setTocados] = useState<Set<string>>(() => new Set(Object.keys(ob.orientacao || {})));
  const [refs, setRefs] = useState(ob.referencias || []);
  const [ajuste, setAjuste] = useState({ cor: 0, fonte: 0 });
  const [direcao, setDirecao] = useState<Direcao | null>(ob.direcao);
  const [pensando, setPensando] = useState(false);
  const [erro, setErro] = useState('');
  const [gasto, setGasto] = useState(() => somaUso(ws.uso || []).tokens);
  const [mais, setMais] = useState(Boolean(ob.briefing?.publico || ob.briefing?.palavras));
  const local = !ia || ia.engine === 'local';

  const draft = useMemo(() => rascunho(ws, briefing, orient, ajuste), [ws, briefing, orient, ajuste]);
  const subtitulo = (briefing.descricao || '').trim().slice(0, 140);
  const salvar = (patch: Partial<Workspace['onboarding']>) => api.update(ws.id, { onboarding: patch }).catch(() => {});

  const irPara = (e: Etapa) => {
    setEtapa(e);
    salvar({ etapa: e, briefing, orientacao: orient });
  };

  // ── IA da identidade: uma chamada, devolve identidade e estrutura juntas ──
  const gerar = async (pedido?: string) => {
    setErro('');
    if (local) {
      setDirecao(draft);
      salvar({ direcao: draft });
      return;
    }
    setPensando(true);
    try {
      const r = await api.identidade(ws.id, { briefing, orientacao: orient, rascunho: draft, ajuste: pedido, atual: pedido ? direcao || draft : undefined });
      setDirecao(r.direcao);
      setGasto((g) => g + tokensDe(r.usage));
      salvar({ direcao: r.direcao });
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setPensando(false);
    }
  };

  const escolher = (key: keyof Orientacao, id: string) => {
    if (key === 'clima') {
      const base = CLIMA_PADRAO[id] || {};
      setOrient((o) => {
        const n: Orientacao = { ...o, clima: id };
        for (const [k, v] of Object.entries(base)) if (!tocados.has(k)) n[k as keyof Orientacao] = v;
        return n;
      });
    } else {
      setOrient((o) => ({ ...o, [key]: id }));
      setTocados((t) => new Set(t).add(key));
    }
  };

  const passoIdx = PASSOS.findIndex(([p]) => p === etapa);
  const passos = (
    <div className="ob-passos">
      {PASSOS.map(([p, nome], i) => (
        <span key={p} style={{ display: 'contents' }}>
          {i > 0 && <span className="sep" />}
          <span className={i === passoIdx ? 'on' : i < passoIdx ? 'feito' : ''}>
            <i>{i < passoIdx ? <Check size={11} /> : i + 1}</i>
            {nome}
          </span>
        </span>
      ))}
    </div>
  );
  const custo = (txt: string) => (
    <div className="ob-custo">
      <CircleSlash size={12} /> {txt}
      {gasto > 0 && ` · ${fmtTokens(gasto)} tokens até agora`}
    </div>
  );

  // ── 1. Conversa ──
  if (etapa === 'conversa') {
    const ok = (briefing.descricao || '').trim().length >= 12;
    const campo = (k: keyof Briefing, label: string, ph: string, area = false) => (
      <label className="st-field">
        <span>{label}</span>
        {area ? (
          <textarea className="st-input" value={briefing[k] || ''} placeholder={ph} onChange={(e) => setBriefing((b) => ({ ...b, [k]: e.target.value }))} />
        ) : (
          <input className="st-input" value={briefing[k] || ''} placeholder={ph} onChange={(e) => setBriefing((b) => ({ ...b, [k]: e.target.value }))} />
        )}
      </label>
    );
    return (
      <div className="ob">
        <div className="ob-esq">
          {passos}
          <div>
            <h2>Conta do projeto</h2>
            <p className="lead">Duas ou três frases bastam. O resto é opcional.</p>
          </div>
          {campo('descricao', 'O que é e para quem', 'Padaria de bairro em Pinheiros, pão de fermentação natural, público que mora perto e passa a pé.', true)}
          {campo('acao', 'O que o visitante deve fazer', 'Encomendar pelo WhatsApp')}
          {campo('contato', 'Contato principal', 'WhatsApp, e-mail ou link')}
          {!mais ? (
            <button className="ob-mais" onClick={() => setMais(true)}>+ Mais detalhes (público, tom, o que evitar)</button>
          ) : (
            <>
              {campo('publico', 'Público', 'Quem vai visitar')}
              {campo('palavras', 'Três palavras para o tom', 'artesanal, calorosa, direta')}
              {campo('naoParecer', 'Não pode parecer', 'rede de padarias, site de franquia')}
              {campo('material', 'Material que já existe', 'Logo, fotos, textos, cardápio')}
            </>
          )}
          <div className="st-field">
            <span>Referências <em>(opcional, até 6 imagens)</em></span>
            <div className="ob-refs">
              {refs.map((r) => (
                <div key={r.file} className="ob-ref">
                  <img src={`/api/ws/${ws.id}/referencias/${r.file}`} alt="" />
                  <button aria-label="Tirar" onClick={() => api.delRef(ws.id, r.file).then((x) => setRefs(x.referencias))}><X size={11} /></button>
                </div>
              ))}
              {refs.length < 6 && (
                <label className="ob-ref-add" title="Adicionar imagem">
                  <ImagePlus size={18} />
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={async (e) => {
                      const files = [...(e.target.files || [])].slice(0, 6 - refs.length);
                      e.target.value = '';
                      for (const f of files) {
                        try {
                          const dataUrl = await reduzirImagem(f);
                          const r = await api.addRef(ws.id, dataUrl, '');
                          setRefs(r.referencias);
                        } catch (err) {
                          setErro((err as Error).message);
                        }
                      }
                    }}
                  />
                </label>
              )}
            </div>
            {erro && <span className="st-erro">{erro}</span>}
          </div>
          <div className="ob-rodape">
            {custo('Nenhum token gasto aqui')}
            <span className="grow" />
            <button className="st-btn pri" disabled={!ok} onClick={() => irPara('orientacao')}>Continuar</button>
          </div>
        </div>
        <div className="ob-dir">
          <MiniSite d={draft} subtitulo={subtitulo} rotulo="Prévia ao vivo" />
          <p className="st-sub" style={{ margin: 0, fontSize: 12.5 }}>Rascunho montado na hora com a biblioteca, para você já ter uma ideia. A IA só entra depois da orientação.</p>
        </div>
      </div>
    );
  }

  // ── 2. Orientação ──
  if (etapa === 'orientacao') {
    return (
      <div className="ob">
        <div className="ob-esq">
          {passos}
          <div>
            <h2>Para onde vai o visual</h2>
            <p className="lead">Escolha o clima e ajuste o que quiser. A prévia muda na hora.</p>
          </div>
          {ORIENTACOES.map((g) => (
            <div key={g.key} className="ob-grupo">
              <span>{g.titulo}</span>
              <div className="ob-chips">
                {g.opcoes.map((o) => (
                  <button key={o.id} className={`ob-chip ${orient[g.key] === o.id ? 'on' : ''}`} onClick={() => escolher(g.key, o.id)}>
                    {o.label} {o.dica && <small>{o.dica}</small>}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="ob-rodape">
            <button className="st-btn ghost" onClick={() => irPara('conversa')}><ArrowLeft size={14} /> Voltar</button>
            <span className="grow" />
            <button
              className="st-btn pri"
              onClick={() => {
                irPara('identidade');
                gerar();
              }}
            >
              <Sparkles size={14} /> {local ? 'Montar identidade' : 'Gerar identidade'}
            </button>
          </div>
          {custo(local ? 'Modo sem IA: nada é cobrado' : 'Até aqui, zero token. O próximo passo faz uma chamada')}
        </div>
        <div className="ob-dir">
          <MiniSite d={draft} subtitulo={subtitulo} rotulo="Prévia ao vivo" />
          <div className="ob-chips">
            <button className="ob-chip" onClick={() => setAjuste((a) => ({ ...a, cor: a.cor + 1 }))}><Shuffle size={12} /> Outra cor</button>
            <button className="ob-chip" onClick={() => setAjuste((a) => ({ ...a, fonte: a.fonte + 1 }))}><Type size={12} /> Outra fonte</button>
          </div>
        </div>
      </div>
    );
  }

  // ── 3. Identidade ──
  if (etapa === 'identidade') {
    const d = direcao || draft;
    const mudarLocal = (f: (x: Direcao) => Direcao) => {
      const n = f(d);
      setDirecao(n);
      salvar({ direcao: n });
    };
    return (
      <div className="ob">
        <div className="ob-esq">
          {passos}
          <div>
            <h2>A identidade segue a ideia?</h2>
            <p className="lead">{pensando ? 'Enquanto a IA trabalha, o quadro mostra o rascunho feito com as suas escolhas.' : 'Se estiver no caminho, aprove e a construção começa. Se não, ajuste.'}</p>
          </div>
          {pensando && <Pensando />}
          {erro && (
            <div className="ob-status">
              <span className="st-erro grow">{erro}</span>
              <button className="st-btn sm" onClick={() => gerar()}><RefreshCw size={13} /> Tentar de novo</button>
            </div>
          )}
          {!direcao && !pensando && !local && (
            <button className="st-btn acc" onClick={() => gerar()}><Sparkles size={14} /> Gerar com IA</button>
          )}
          <button
            className="st-btn pri full"
            disabled={pensando}
            onClick={() => {
              const final = direcao || draft;
              setDirecao(final);
              setEtapa('construcao');
              salvar({ direcao: final, aprovadoEm: new Date().toISOString(), etapa: 'construcao' });
            }}
          >
            <Check size={15} /> Segue a ideia, pode construir
          </button>

          <div className="ob-grupo">
            <span>Ajustes na hora (sem IA)</span>
            <div className="ob-chips">
              <button className="ob-chip" disabled={pensando} onClick={() => mudarLocal((x) => outraCor(x))}><Shuffle size={12} /> Outra cor</button>
              <button className="ob-chip" disabled={pensando} onClick={() => mudarLocal(outraFonte)}><Type size={12} /> Outra fonte</button>
              <button
                className="ob-chip"
                disabled={pensando}
                onClick={() => mudarLocal((x) => ({ ...x, cores: coresPara(x.cores.destaque, x.cores.apoio, x.cores.estrategia, !fundoEscuro(x)) }))}
              >
                <Contrast size={12} /> {fundoEscuro(d) ? 'Fundo claro' : 'Fundo escuro'}
              </button>
              <button
                className="ob-chip"
                disabled={pensando}
                onClick={() => mudarLocal((x) => ({ ...x, forma: { ...x.forma, raio: x.forma.raio === 0 ? 8 : x.forma.raio < 20 ? 24 : 0 } }))}
              >
                <Square size={12} /> Cantos
              </button>
            </div>
            <small className="st-sub" style={{ margin: 0, fontSize: 12 }}>A estrutura dá para mexer direto no quadro: trocar tipo, renomear, subir, descer ou tirar.</small>
          </div>

          {!local && <AjusteIa disabled={pensando} pedir={(t) => gerar(t)} />}

          <div className="ob-rodape">
            <button className="st-btn ghost" disabled={pensando} onClick={() => irPara('orientacao')}><ArrowLeft size={14} /> Orientação</button>
            <span className="grow" />
          </div>
          {custo(local ? 'Modo sem IA' : 'Cada ajuste com IA é uma chamada curta')}
        </div>
        <div className="ob-dir">
          <QuadroIdentidade d={d} rascunho={pensando && !direcao} onSecoes={pensando ? undefined : (secoes) => mudarLocal((x) => ({ ...x, secoes }))} />
        </div>
      </div>
    );
  }

  // ── 4. Construção ──
  return (
    <Construcao
      ws={ws}
      d={direcao || draft}
      local={local}
      descricao={briefing.descricao || ''}
      passos={passos}
      gastoInicial={gasto}
      voltar={() => irPara('identidade')}
      concluir={(editor) => {
        onMudou();
        if (editor) abrirEditor();
      }}
    />
  );
}

const FRASES = ['Lendo o briefing', 'Olhando as referências', 'Escolhendo o conceito', 'Testando a cor de destaque', 'Combinando as fontes', 'Desenhando a estrutura', 'Conferindo o contraste'];

function Pensando() {
  const [t, setT] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setT((x) => x + 1), 1000);
    return () => clearInterval(i);
  }, []);
  const frase = FRASES[Math.floor(t / 3) % FRASES.length];
  const p = 1 - Math.exp(-t / 22);
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div className="ob-status">
        <span className="ob-spin" />
        <span className="grow"><b>{frase}</b>…</span>
        <span>{t}s</span>
      </div>
      <div className="ob-barra"><i style={{ width: `${Math.round(p * 92)}%` }} /></div>
    </div>
  );
}

const PEDIDOS = ['Mais ousado', 'Mais sóbrio', 'Mais quente', 'Mais frio', 'Menos seções', 'Outro conceito'];

function AjusteIa({ disabled, pedir }: { disabled: boolean; pedir: (t: string) => void }) {
  const [txt, setTxt] = useState('');
  return (
    <div className="ob-grupo ob-ajuste">
      <span>Ajustar com IA</span>
      <div className="ob-chips">
        {PEDIDOS.map((p) => <button key={p} className="ob-chip" disabled={disabled} onClick={() => pedir(p)}>{p}</button>)}
      </div>
      <textarea className="st-input" style={{ minHeight: 60 }} value={txt} placeholder="Ou diga com as suas palavras. Ex.: a cor está fria demais para uma padaria." onChange={(e) => setTxt(e.target.value)} />
      <div>
        <button
          className="st-btn sm"
          disabled={disabled || !txt.trim()}
          onClick={() => {
            pedir(txt.trim());
            setTxt('');
          }}
        >
          <Sparkles size={13} /> Pedir ajuste
        </button>
      </div>
    </div>
  );
}

// ── Construção ──
type EstadoSecao = 'rascunho' | 'gerando' | 'ia' | 'falhou';

function Construcao({ ws, d, local, descricao, passos, gastoInicial, voltar, concluir }: {
  ws: Workspace;
  d: Direcao;
  local: boolean;
  descricao: string;
  passos: React.ReactNode;
  gastoInicial: number;
  voltar: () => void;
  concluir: (editor: boolean) => void;
}) {
  const [secs, setSecs] = useState(() => d.secoes.map((s) => ({ html: secaoLocal(d, s, ws.id), estado: 'rascunho' as EstadoSecao })));
  const [rodando, setRodando] = useState(false);
  const [fim, setFim] = useState(false);
  const [gasto, setGasto] = useState(gastoInicial);
  const [erro, setErro] = useState('');
  const parar = useRef(false);
  const secsRef = useRef(secs);
  secsRef.current = secs;
  const iniciou = useRef(false);

  const pagina = useMemo(() => montarPagina(d, secs.map((s) => s.html), descricao), [d, secs, descricao]);

  const publicar = async () => {
    try {
      await api.publicar(ws.id, montarPagina(d, secsRef.current.map((s) => s.html), descricao));
      setFim(true);
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  const marcar = (i: number, patch: Partial<{ html: string; estado: EstadoSecao }>) =>
    setSecs((l) => l.map((s, k) => (k === i ? { ...s, ...patch } : s)));

  const umaSecao = async (i: number) => {
    if (parar.current) return;
    marcar(i, { estado: 'gerando' });
    try {
      const r = await api.secao(ws.id, d, i);
      if (parar.current) return marcar(i, { estado: 'rascunho' });
      marcar(i, { html: r.html, estado: 'ia' });
      setGasto((g) => g + tokensDe(r.usage));
    } catch {
      marcar(i, { estado: 'falhou' });
    }
  };

  const construir = async () => {
    parar.current = false;
    setRodando(true);
    setErro('');
    const fila = d.secoes.map((_, i) => i).filter((i) => secsRef.current[i].estado !== 'ia');
    if (fila.length) {
      // a primeira sozinha grava o cache das skills e da direção; as outras leem dele
      await umaSecao(fila[0]);
      const resto = fila.slice(1);
      const trabalhar = async () => {
        while (resto.length && !parar.current) await umaSecao(resto.shift()!);
      };
      await Promise.all([trabalhar(), trabalhar(), trabalhar()]);
    }
    setRodando(false);
    await publicar();
  };

  useEffect(() => {
    if (iniciou.current) return;
    iniciou.current = true;
    if (local) publicar();
    else construir();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const prontas = secs.filter((s) => s.estado === 'ia').length;
  return (
    <div className="ob">
      <div className="ob-esq">
        {passos}
        <div>
          <h2>{fim ? 'Site montado' : 'Construindo o site'}</h2>
          <p className="lead">
            {local
              ? 'Montado com a biblioteca de seções, vestido com a identidade aprovada.'
              : fim
                ? 'As seções foram escritas com a identidade aprovada.'
                : 'O esqueleto já está na tela. Cada seção é trocada pela versão da IA assim que fica pronta.'}
          </p>
        </div>
        {!local && !fim && (
          <div className="ob-barra"><i style={{ width: `${Math.round((prontas / Math.max(1, secs.length)) * 100)}%` }} /></div>
        )}
        <div className="ob-secs">
          {d.secoes.map((s, i) => (
            <div key={s.id} className={`ob-sec ${secs[i]?.estado}`}>
              {secs[i]?.estado === 'gerando' ? <span className="ob-spin" /> : secs[i]?.estado === 'ia' ? <Check size={14} className="ok" /> : secs[i]?.estado === 'falhou' ? <X size={14} className="falhou" /> : <Square size={12} />}
              <span className="grow">{s.titulo || SECAO_LABEL[s.tipo]}</span>
              <small>
                {secs[i]?.estado === 'gerando' ? 'escrevendo' : secs[i]?.estado === 'ia' ? 'IA' : secs[i]?.estado === 'falhou' ? 'ficou o rascunho' : 'biblioteca'}
              </small>
            </div>
          ))}
        </div>
        {erro && <span className="st-erro">{erro}</span>}
        {fim ? (
          <div className="ob-feito">
            <span>Salvo em <span className="st-code">workspaces/{ws.id}/index.html</span>.{ws.tipo === 'plataforma' ? ' O back-end inicial está na aba Back-end.' : ''}</span>
            <div className="st-actions" style={{ justifyContent: 'flex-start' }}>
              <button className="st-btn pri" onClick={() => concluir(true)}>Abrir no editor</button>
              <button className="st-btn" onClick={() => concluir(false)}>Ver workspace</button>
            </div>
          </div>
        ) : (
          <div className="ob-rodape">
            {rodando ? (
              <button
                className="st-btn"
                onClick={() => {
                  parar.current = true;
                }}
              >
                Parar e ficar com o que tem
              </button>
            ) : (
              <button className="st-btn ghost" onClick={voltar}><ArrowLeft size={14} /> Identidade</button>
            )}
            <span className="grow" />
          </div>
        )}
        <div className="ob-custo">
          <CircleSlash size={12} /> {local ? 'Zero token' : `${fmtTokens(gasto)} tokens no onboarding`}
        </div>
      </div>
      <div className="ob-dir">
        <div className="ob-frame">
          <iframe title="Prévia do site" sandbox="" srcDoc={pagina} />
        </div>
      </div>
    </div>
  );
}
