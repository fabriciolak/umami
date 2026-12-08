// Casa do estúdio: barra lateral, home "Hoje", lista de workspaces, skills e IA.
// A rota mora na URL (?ws=id&v=aba ou ?p=pagina) para o voltar do navegador funcionar.
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Blocks, BookOpen, Cpu, Globe, Home, LayoutGrid, Palette, PanelLeft, PenLine, Plus, Server, Settings, X } from 'lucide-react';
import { api, ENGINE_INFO, fmtTokens, QUALITY_INFO, somaUso, type IaConfig, type Skill, type Tipo, type Workspace } from './api';
import { MiniSite } from './Identidade';
import { WorkspaceView } from './WorkspaceView';
import { rascunho } from './direcao';

const Editor = lazy(() => import('../editor/Editor'));

export type Rota = { p: 'home' | 'workspaces' | 'skills' | 'ia' } | { ws: string; v: string };

function lerRota(): Rota {
  const q = new URLSearchParams(location.search);
  const ws = q.get('ws');
  if (ws) return { ws, v: q.get('v') || 'site' };
  const p = q.get('p');
  return { p: p === 'workspaces' || p === 'skills' || p === 'ia' ? p : 'home' };
}
function urlDe(r: Rota) {
  if ('ws' in r) return `/?ws=${r.ws}${r.v && r.v !== 'site' ? `&v=${r.v}` : ''}`;
  return r.p === 'home' ? '/' : `/?p=${r.p}`;
}

export const ETAPA_LABEL: Record<string, string> = {
  conversa: 'Conversa inicial',
  orientacao: 'Orientação visual',
  identidade: 'Aprovar identidade',
  construcao: 'Construção',
  pronto: 'Pronto',
};

export default function Studio() {
  const [rota, setRota] = useState<Rota>(lerRota);
  const [lista, setLista] = useState<Workspace[]>([]);
  const [ia, setIaState] = useState<IaConfig | null>(null);
  const [novo, setNovo] = useState<false | { descricao?: string }>(false);
  const [compacta, setCompacta] = useState(() => {
    try {
      return localStorage.getItem('st-compacta') === '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('st-compacta', compacta ? '1' : '0');
    } catch {}
  }, [compacta]);

  const ir = useCallback((r: Rota) => {
    history.pushState(null, '', urlDe(r));
    setRota(r);
  }, []);
  const recarregar = useCallback(() => api.list().then((r) => setLista(r.workspaces)).catch(() => {}), []);

  useEffect(() => {
    const h = () => setRota(lerRota());
    window.addEventListener('popstate', h);
    recarregar();
    api.ia().then(setIaState).catch(() => {});
    return () => window.removeEventListener('popstate', h);
  }, [recarregar]);

  const atual = 'ws' in rota ? lista.find((w) => w.id === rota.ws) : undefined;

  const noEditor = 'ws' in rota && rota.v === 'editor';

  return (
    <div className={`st ${compacta ? 'compact' : ''}`}>
      <aside className="st-side">
        <div className="st-logo">
          <img src="/logo.svg" alt="" /> <span className="txt">Estúdio</span>
          <button className="st-collapse" onClick={() => setCompacta((c) => !c)} title={compacta ? 'Abrir a barra lateral' : 'Recolher a barra lateral'} aria-label={compacta ? 'Abrir a barra lateral' : 'Recolher a barra lateral'}>
            <PanelLeft size={15} />
          </button>
        </div>
        {'ws' in rota ? (
          <>
            <Item icon={<ArrowLeft size={15} />} onClick={() => ir({ p: 'workspaces' })}>Todos os workspaces</Item>
            <div className="st-ws-name" title={atual?.nome}>
              <span className="dot" style={{ background: atual?.onboarding.direcao?.cores.destaque || 'var(--line-2)' }} />
              <span className="txt">{atual?.nome || 'Workspace'}</span>
            </div>
            <Item icon={<Globe size={15} />} on={rota.v === 'site'} onClick={() => ir({ ws: rota.ws, v: 'site' })}>{atual?.status === 'onboarding' ? 'Criação' : 'Visão geral'}</Item>
            <Item icon={<PenLine size={15} />} on={rota.v === 'editor'} onClick={() => ir({ ws: rota.ws, v: 'editor' })}>Editor</Item>
            <Item icon={<Palette size={15} />} on={rota.v === 'identidade'} onClick={() => ir({ ws: rota.ws, v: 'identidade' })}>Identidade</Item>
            {atual?.tipo === 'plataforma' && <Item icon={<Server size={15} />} on={rota.v === 'backend'} onClick={() => ir({ ws: rota.ws, v: 'backend' })}>Back-end</Item>}
            <Item icon={<Settings size={15} />} on={rota.v === 'config'} onClick={() => ir({ ws: rota.ws, v: 'config' })}>Configurações</Item>
          </>
        ) : (
          <>
            <Item icon={<Home size={15} />} on={rota.p === 'home'} onClick={() => ir({ p: 'home' })}>Hoje</Item>
            <Item icon={<LayoutGrid size={15} />} on={rota.p === 'workspaces'} onClick={() => ir({ p: 'workspaces' })}>Workspaces</Item>
            <Item icon={<BookOpen size={15} />} on={rota.p === 'skills'} onClick={() => ir({ p: 'skills' })}>Skills</Item>
            <Item icon={<Cpu size={15} />} on={rota.p === 'ia'} onClick={() => ir({ p: 'ia' })}>IA e custo</Item>

            {lista.length > 0 && (
              <div className="st-ws-links st-scroll">
                <div className="st-nav-label">Recentes</div>
                {lista.slice(0, 8).map((w) => (
                  <Item
                    key={w.id}
                    icon={<span className="dot" style={{ background: w.onboarding.direcao?.cores.destaque || 'var(--line-2)' }} />}
                    onClick={() => ir({ ws: w.id, v: 'site' })}
                  >
                    {w.nome}
                  </Item>
                ))}
              </div>
            )}
          </>
        )}
        <div className="st-side-foot">
          <button className="st-btn pri full" onClick={() => setNovo({})} title="Novo workspace">
            <Plus size={15} /> <span className="txt">Novo workspace</span>
          </button>
        </div>
      </aside>

      <main className={`st-main ${noEditor ? 'st-main-editor' : ''}`}>
        {'ws' in rota && rota.v === 'editor' ? (
          <EditorDoWorkspace
            key={rota.ws}
            id={rota.ws}
            nome={atual?.nome || 'Workspace'}
            onVoltar={() => { recarregar(); ir({ ws: rota.ws, v: 'site' }); }}
            onWorkspaces={() => { recarregar(); ir({ p: 'workspaces' }); }}
            onConfig={() => ir({ ws: rota.ws, v: 'config' })}
            outros={lista.filter((w) => w.id !== rota.ws).map((w) => ({ id: w.id, nome: w.nome }))}
            onAbrir={(id) => ir({ ws: id, v: 'editor' })}
          />
        ) : 'ws' in rota ? (
          atual ? (
            <WorkspaceView key={atual.id} ws={atual} ia={ia} aba={rota.v} irPara={(v) => ir({ ws: atual.id, v })} onMudou={recarregar} onVoltar={() => ir({ p: 'home' })} />
          ) : (
            <div className="st-page"><p className="st-sub">Carregando…</p></div>
          )
        ) : rota.p === 'skills' ? (
          <Skills />
        ) : rota.p === 'ia' ? (
          <IaPagina ia={ia} onMudou={setIaState} lista={lista} />
        ) : (
          <Hoje lista={lista} ia={ia} soLista={rota.p === 'workspaces'} abrir={(id) => ir({ ws: id, v: 'site' })} novo={(descricao) => setNovo({ descricao })} />
        )}
      </main>

      {novo && (
        <NovoWorkspace
          descricao={novo.descricao}
          fechar={() => setNovo(false)}
          criado={(w) => {
            setNovo(false);
            setLista((l) => [w, ...l]);
            ir({ ws: w.id, v: 'site' });
          }}
        />
      )}
    </div>
  );
}

function Item({ icon, on, onClick, children }: { icon: React.ReactNode; on?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button className={`st-nav-item ${on ? 'on' : ''}`} onClick={onClick} title={typeof children === 'string' ? children : undefined}>
      {icon}
      <span className="txt">{children}</span>
    </button>
  );
}

function EditorDoWorkspace({ id, nome, onVoltar, onWorkspaces, onConfig, outros, onAbrir }: {
  id: string; nome: string; onVoltar: () => void; onWorkspaces: () => void; onConfig: () => void; outros: { id: string; nome: string }[]; onAbrir: (id: string) => void;
}) {
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState('');
  useEffect(() => {
    api.open(id).then(() => setPronto(true)).catch((e) => setErro((e as Error).message));
  }, [id]);
  if (erro) return <div className="st-page"><p className="st-erro">{erro}</p><button className="st-btn" onClick={onVoltar}>Voltar</button></div>;
  if (!pronto) return null;
  return (
    <Suspense fallback={null}>
      <Editor workspace={{ nome, onVoltar, onWorkspaces, onConfig, outros, onAbrir }} />
    </Suspense>
  );
}

// ── Hoje ──
function saudacao() {
  const h = new Date().getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}
const usd = (n: number) => `US$ ${n < 10 ? n.toFixed(2) : n.toFixed(0)}`;

function Hoje({ lista, ia, soLista, abrir, novo }: { lista: Workspace[]; ia: IaConfig | null; soLista: boolean; abrir: (id: string) => void; novo: (descricao?: string) => void }) {
  const [pedido, setPedido] = useState('');
  const inicioMes = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  }, []);
  const mes = useMemo(() => {
    const todos = lista.flatMap((w) => w.uso || []);
    return somaUso(todos, inicioMes);
  }, [lista, inicioMes]);
  const emOnboarding = lista.filter((w) => w.status === 'onboarding');
  const sites = lista.filter((w) => w.tipo === 'site').length;

  if (soLista) {
    return (
      <div className="st-page">
        <h1>Workspaces</h1>
        <p className="st-sub">Cada cliente tem a própria pasta, o próprio histórico e, se for plataforma, o próprio back-end.</p>
        <Grade lista={lista} abrir={abrir} novo={novo} />
      </div>
    );
  }

  return (
    <div className="st-page">
      <h1>{saudacao()}</h1>
      <p className="st-sub">
        {lista.length === 0
          ? 'Comece criando o primeiro workspace. Leva uns minutos.'
          : emOnboarding.length
            ? `${emOnboarding.length} ${emOnboarding.length === 1 ? 'workspace espera' : 'workspaces esperam'} uma decisão sua.`
            : 'Nada parado esperando você.'}
      </p>

      <form
        className="st-pedido"
        onSubmit={(e) => {
          e.preventDefault();
          novo(pedido.trim() || undefined);
          setPedido('');
        }}
      >
        <textarea
          className="st-input"
          aria-label="Descreva o próximo projeto"
          rows={2}
          value={pedido}
          placeholder="Descreva o próximo projeto. Ex.: site para uma clínica de fisioterapia em Curitiba, com agendamento."
          onChange={(e) => setPedido(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              (e.currentTarget.form as HTMLFormElement).requestSubmit();
            }
          }}
        />
        <button className="st-btn pri" type="submit"><Plus size={14} /> Começar</button>
      </form>

      <div className="st-cards">
        <div className="st-card">
          <span>Workspaces</span>
          <b>{lista.length}</b>
          <small>{sites} {sites === 1 ? 'site' : 'sites'} · {lista.length - sites} {lista.length - sites === 1 ? 'plataforma' : 'plataformas'}</small>
        </div>
        <div className="st-card">
          <span>Em onboarding</span>
          <b>{emOnboarding.length}</b>
          <small>{lista.length - emOnboarding.length} {lista.length - emOnboarding.length === 1 ? 'pronto' : 'prontos'} para editar</small>
        </div>
        <div className="st-card">
          <span>Tokens no mês</span>
          <b>{fmtTokens(mes.tokens)}</b>
          <small>{mes.chamadas} {mes.chamadas === 1 ? 'chamada' : 'chamadas'} de IA</small>
        </div>
        <div className="st-card">
          <span>Custo estimado no mês</span>
          <b>{usd(mes.custo)}</b>
          <small>{ia ? `${ENGINE_INFO[ia.engine]?.nome || ia.engine} · ${QUALITY_INFO[ia.quality]}` : '…'}</small>
        </div>
      </div>

      <h2 className="st-h2">Precisa de você</h2>
      <div className="st-list">
        {emOnboarding.length === 0 && <div className="st-empty">Tudo em dia.</div>}
        {emOnboarding.map((w) => (
          <div key={w.id} className="st-row">
            {w.tipo === 'site' ? <Globe size={16} /> : <Server size={16} />}
            <div className="grow">
              <b>{w.nome}</b>
              <small>{ETAPA_LABEL[w.onboarding.etapa] || w.onboarding.etapa}{w.cliente ? ` · ${w.cliente}` : ''}</small>
            </div>
            <button className="st-btn sm" onClick={() => abrir(w.id)}>Continuar</button>
          </div>
        ))}
      </div>

      <h2 className="st-h2">
        Workspaces <small>{lista.length ? 'mais recentes primeiro' : ''}</small>
      </h2>
      <Grade lista={lista} abrir={abrir} novo={novo} />
    </div>
  );
}

function Grade({ lista, abrir, novo }: { lista: Workspace[]; abrir: (id: string) => void; novo: (descricao?: string) => void }) {
  if (!lista.length)
    return (
      <div className="st-list">
        <div className="st-empty">
          Nenhum workspace ainda. <button className="st-btn sm" style={{ marginLeft: 8 }} onClick={() => novo()}><Plus size={13} /> Criar</button>
        </div>
      </div>
    );
  return (
    <div className="st-grid">
      {lista.map((w) => (
        <button key={w.id} className="st-ws" onClick={() => abrir(w.id)}>
          <Miniatura ws={w} />
          <div className="st-ws-info">
            <b>{w.nome}</b>
            <small>
              <span className="st-badge">{w.tipo === 'site' ? 'Site' : 'Plataforma'}</span>
              <span className={`st-badge ${w.status === 'pronto' ? 'ok' : 'warn'}`}>{w.status === 'pronto' ? 'Pronto' : ETAPA_LABEL[w.onboarding.etapa]}</span>
            </small>
          </div>
        </button>
      ))}
    </div>
  );
}

/** Miniatura: o próprio index.html quando existe, senão a prévia da identidade. */
export function Miniatura({ ws }: { ws: Workspace }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [k, setK] = useState(0.2);
  useEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(() => setK(el.clientWidth / 1280));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  const d = ws.onboarding.direcao || (ws.onboarding.briefing.descricao ? rascunho(ws, ws.onboarding.briefing, ws.onboarding.orientacao) : null);
  return (
    <div className="st-thumb" ref={setEl}>
      {ws.status === 'pronto' ? (
        <iframe src={`/api/ws/${ws.id}/site?t=${encodeURIComponent(ws.atualizadoEm)}`} sandbox="" loading="lazy" tabIndex={-1} title="" style={{ transform: `scale(${k})` }} />
      ) : d ? (
        <div style={{ transform: `scale(${(k * 1280) / 520})`, transformOrigin: '0 0', width: 520, position: 'absolute', inset: 0 }}>
          <MiniSite d={d} />
        </div>
      ) : (
        <div className="st-thumb-vazio">Aguardando a conversa inicial</div>
      )}
    </div>
  );
}

// ── Novo workspace ──
const TIPOS: { id: Tipo; nome: string; dica: string; itens: string[] }[] = [
  { id: 'site', nome: 'Site', dica: 'Só o front. Institucional, landing, portfólio.', itens: ['Página em HTML', 'Editor visual', 'Publicação estática'] },
  { id: 'plataforma', nome: 'Plataforma', dica: 'Front e back. Formulários, dados, área do cliente.', itens: ['Tudo do site', 'API em Worker com banco D1', 'Skills de back-end'] },
];

const RECURSOS_POR_PALAVRA: [RegExp, string][] = [
  [/agend|reserva|consulta marcada|horário/i, 'agendamento'],
  [/newsletter|novidades|lista de e-?mail/i, 'novidades'],
  [/cat[aá]logo|produtos|card[aá]pio|loja/i, 'catalogo'],
];

function NovoWorkspace({ descricao, fechar, criado }: { descricao?: string; fechar: () => void; criado: (w: Workspace) => void }) {
  const [tipo, setTipo] = useState<Tipo>(() => (/(agend|login|cadastr|área do cliente|area do cliente|catálogo|catalogo|banco|sistema|plataforma)/i.test(descricao || '') ? 'plataforma' : 'site'));
  const [origem, setOrigem] = useState<'zero' | 'importar'>('zero');
  const [arquivo, setArquivo] = useState<{ nome: string; html: string } | null>(null);
  const [nome, setNome] = useState('');
  const [cliente, setCliente] = useState('');
  const [erro, setErro] = useState('');
  const [indo, setIndo] = useState(false);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && fechar();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [fechar]);
  const criar = async () => {
    if (!nome.trim()) return setErro('Dê um nome ao projeto.');
    if (origem === 'importar' && !arquivo) return setErro('Escolha o arquivo HTML.');
    setIndo(true);
    try {
      let w = await api.create({ nome: nome.trim(), tipo, cliente: cliente.trim(), html: origem === 'importar' ? arquivo?.html : undefined });
      // o que foi escrito na home já entra como a conversa inicial
      if (origem === 'zero' && descricao) {
        const recursos = ['contato', ...RECURSOS_POR_PALAVRA.filter(([re]) => re.test(descricao)).map(([, id]) => id)];
        w = await api.update(w.id, { onboarding: { briefing: { descricao }, ...(tipo === 'plataforma' ? { recursos } : {}) } });
      }
      criado(w);
    } catch (e) {
      setErro((e as Error).message);
      setIndo(false);
    }
  };
  return (
    <div className="st-modal-bg" onMouseDown={(e) => e.target === e.currentTarget && fechar()}>
      <div className="st-modal" role="dialog" aria-modal="true" aria-label="Novo workspace">
        <div className="st-actions" style={{ justifyContent: 'space-between' }}>
          <h2>Novo workspace</h2>
          <button className="st-btn ghost sm" onClick={fechar} aria-label="Fechar"><X size={15} /></button>
        </div>
        <div className="st-tipos">
          {TIPOS.map((t) => (
            <button key={t.id} className={`st-tipo ${tipo === t.id ? 'on' : ''}`} aria-pressed={tipo === t.id} onClick={() => setTipo(t.id)}>
              <b>{t.id === 'site' ? <Globe size={16} /> : <Blocks size={16} />} {t.nome}</b>
              <small>{t.dica}</small>
              <ul>{t.itens.map((i) => <li key={i}>{i}</li>)}</ul>
            </button>
          ))}
        </div>
        <div className="st-origem" role="radiogroup" aria-label="Como começar">
          <button role="radio" aria-checked={origem === 'zero'} className={origem === 'zero' ? 'on' : ''} onClick={() => setOrigem('zero')}>
            <b>Começar do zero</b>
            <small>Onboarding curto com identidade visual</small>
          </button>
          <button role="radio" aria-checked={origem === 'importar'} className={origem === 'importar' ? 'on' : ''} onClick={() => setOrigem('importar')}>
            <b>Importar HTML</b>
            <small>A página já veio pronta de outra IA ou de um site antigo</small>
          </button>
        </div>
        {origem === 'importar' && (
          <label className="st-field">
            <span>Arquivo da página</span>
            <input
              className="st-input"
              type="file"
              accept=".html,.htm,text/html"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return setArquivo(null);
                setArquivo({ nome: f.name, html: await f.text() });
                if (!nome.trim()) setNome(f.name.replace(/\.html?$/i, '').replace(/[-_]+/g, ' '));
              }}
            />
          </label>
        )}
        {origem === 'zero' && descricao && <p className="st-sub" style={{ margin: 0 }}>A conversa inicial já começa com: “{descricao.slice(0, 140)}{descricao.length > 140 ? '…' : ''}”</p>}
        <div className="st-two">
          <label className="st-field">
            <span>Nome do projeto</span>
            <input className="st-input" autoFocus value={nome} onChange={(e) => setNome(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && criar()} placeholder="Padaria Trigo Fino" />
          </label>
          <label className="st-field">
            <span>Cliente <em>(opcional)</em></span>
            <input className="st-input" value={cliente} onChange={(e) => setCliente(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && criar()} placeholder="Maria Souza" />
          </label>
        </div>
        <div className="st-actions">
          {erro && <span className="st-erro" style={{ marginRight: 'auto' }}>{erro}</span>}
          <button className="st-btn ghost" onClick={fechar}>Cancelar</button>
          <button className="st-btn pri" disabled={indo} onClick={criar}>{origem === 'importar' ? 'Importar e abrir' : 'Começar onboarding'}</button>
        </div>
      </div>
    </div>
  );
}

// ── Skills ──
function Skills() {
  const [dados, setDados] = useState<{ dir: string; skills: Skill[] } | null>(null);
  const [erro, setErro] = useState('');
  useEffect(() => {
    api.skills().then(setDados).catch((e) => setErro((e as Error).message));
  }, []);
  const grupos: [string, Skill[]][] = dados
    ? [
        ['Front-end (site e plataforma)', dados.skills.filter((s) => s.escopo !== 'back')],
        ['Back-end (só plataforma)', dados.skills.filter((s) => s.escopo === 'back')],
      ]
    : [];
  return (
    <div className="st-page">
      <h1>Skills</h1>
      <p className="st-sub">Instruções que a IA recebe em cada etapa. Cada chamada leva só as skills da etapa e do tipo do workspace, e esse texto fica em cache.</p>
      {erro && <p className="st-erro">{erro}</p>}
      {grupos.map(([titulo, lista]) => (
        <div key={titulo}>
          <h2 className="st-h2">{titulo} <small>{lista.length} {lista.length === 1 ? 'skill' : 'skills'}</small></h2>
          <div className="st-list">
            {lista.length === 0 && <div className="st-empty">Nenhuma ainda. Coloque arquivos .md em <span className="st-code">skills/back</span> com <span className="st-code">escopo: back</span> e <span className="st-code">etapas: [backend]</span>.</div>}
            {lista.map((s) => (
              <div key={s.file} className="st-row">
                <div className="grow st-skill">
                  <b>{s.nome}</b>
                  <span className="st-badge">~{fmtTokens(s.tokens)} tokens</span>
                  {s.resumo && <p>{s.resumo}</p>}
                  <div className="tags">
                    <span className="st-badge">{s.escopo}</span>
                    {s.etapas.map((e) => <span key={e} className="st-badge">{e}</span>)}
                    <span className="st-code" style={{ marginLeft: 'auto' }}>{s.file}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {dados && (
        <>
          <h2 className="st-h2">Como adicionar</h2>
          <div className="st-nota">
            <span>Pasta: <span className="st-code">{dados.dir}</span></span>
            <span>Cada arquivo começa com um cabeçalho: <span className="st-code">nome</span>, <span className="st-code">escopo</span> (front, back ou ambos), <span className="st-code">etapas</span> (contexto, estrutura, identidade, construcao, edicao, backend) e <span className="st-code">ordem</span>. O servidor relê a pasta a cada chamada, então não precisa reiniciar.</span>
          </div>
        </>
      )}
    </div>
  );
}

// ── IA e custo ──
function IaPagina({ ia, onMudou, lista }: { ia: IaConfig | null; onMudou: (c: IaConfig) => void; lista: Workspace[] }) {
  const set = (b: Partial<IaConfig>) => api.setIa(b).then(onMudou);
  const porWs = lista
    .map((w) => ({ w, s: somaUso(w.uso || []) }))
    .filter((x) => x.s.chamadas > 0)
    .sort((a, b) => b.s.tokens - a.s.tokens);
  if (!ia) return <div className="st-page"><p className="st-sub">Carregando…</p></div>;
  return (
    <div className="st-page">
      <h1>IA e custo</h1>
      <p className="st-sub">Onde a IA roda e quanto ela pensa. Vale para os próximos onboardings e para o editor.</p>
      <h2 className="st-h2">Motor</h2>
      <div className="st-opcoes">
        {['claude', 'codex', 'api', 'local'].map((e) => (
          <button key={e} className={`st-opcao ${ia.engine === e ? 'on' : ''}`} disabled={!ia.engines.includes(e)} onClick={() => set({ engine: e })}>
            <b>{ENGINE_INFO[e].nome}</b>
            <small>{ia.engines.includes(e) ? ENGINE_INFO[e].dica : e === 'api' ? 'Defina ANTHROPIC_API_KEY para ativar.' : 'Não encontrado nesta máquina.'}</small>
          </button>
        ))}
      </div>
      <h2 className="st-h2">Qualidade</h2>
      <div className="st-opcoes">
        {(['fast', 'good', 'max'] as const).map((q) => (
          <button key={q} className={`st-opcao ${ia.quality === q ? 'on' : ''}`} disabled={ia.engine === 'local'} onClick={() => set({ quality: q })}>
            <b>{QUALITY_INFO[q]}</b>
            <small>{q === 'fast' ? 'Modelo menor, pensa pouco. O mais barato.' : q === 'good' ? 'Modelo maior, pensa pouco. O padrão.' : 'Modelo maior, pensa bastante. Para casos difíceis.'}</small>
          </button>
        ))}
      </div>
      <h2 className="st-h2">Gasto por workspace</h2>
      <div className="st-list">
        {porWs.length === 0 ? (
          <div className="st-empty">Nenhuma chamada de IA registrada ainda.</div>
        ) : (
          <table className="st-table">
            <thead><tr><th>Workspace</th><th className="num">Chamadas</th><th className="num">Tokens</th><th className="num">Custo estimado</th></tr></thead>
            <tbody>
              {porWs.map(({ w, s }) => (
                <tr key={w.id}><td>{w.nome}</td><td className="num">{s.chamadas}</td><td className="num">{fmtTokens(s.tokens)}</td><td className="num">{usd(s.custo)}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="st-sub" style={{ marginTop: 12, fontSize: 12 }}>No terminal (Claude ou Codex) o gasto entra na sua assinatura; o valor mostrado é o que a mesma chamada custaria pela API.</p>
    </div>
  );
}
