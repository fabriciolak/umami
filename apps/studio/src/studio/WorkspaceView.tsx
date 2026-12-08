// Um workspace: enquanto está em onboarding mostra o onboarding; depois, abas de site, identidade, back-end e configurações.
import { useEffect, useState } from 'react';
import { ArrowLeft, Code2, Globe, Palette, PenLine, Server, Settings } from 'lucide-react';
import { api, fmtTokens, somaUso, type IaConfig, type Workspace } from './api';
import { QuadroIdentidade } from './Identidade';
import { Onboarding } from './Onboarding';

export function WorkspaceView({ ws, ia, aba, irPara, onMudou, onVoltar }: {
  ws: Workspace;
  ia: IaConfig | null;
  aba: string;
  irPara: (v: string) => void;
  onMudou: () => void;
  onVoltar: () => void;
}) {
  if (ws.status === 'onboarding') return <Onboarding ws={ws} ia={ia} onMudou={onMudou} abrirEditor={() => irPara('editor')} />;

  const abas = [
    { id: 'site', nome: 'Site', icon: <Globe size={14} /> },
    { id: 'identidade', nome: 'Identidade', icon: <Palette size={14} /> },
    ...(ws.tipo === 'plataforma' ? [{ id: 'backend', nome: 'Back-end', icon: <Server size={14} /> }] : []),
    { id: 'config', nome: 'Configurações', icon: <Settings size={14} /> },
  ];
  return (
    <div>
      <div className="st-wshead">
        <button className="st-btn ghost sm" onClick={onVoltar} aria-label="Voltar"><ArrowLeft size={15} /></button>
        <h1>{ws.nome}</h1>
        <span className="st-badge">{ws.tipo === 'site' ? 'Site' : 'Plataforma'}</span>
        {ws.cliente && <span className="st-badge">{ws.cliente}</span>}
        <span style={{ flex: 1 }} />
        <button className="st-btn pri" onClick={() => irPara('editor')}><PenLine size={14} /> Abrir no editor</button>
      </div>
      <nav className="st-tabs">
        {abas.map((a) => (
          <button key={a.id} className={`st-tab ${aba === a.id ? 'on' : ''}`} onClick={() => irPara(a.id)}>{a.icon} {a.nome}</button>
        ))}
      </nav>
      <div className="st-wsbody">
        {aba === 'identidade' ? (
          ws.onboarding.direcao ? <QuadroIdentidade d={ws.onboarding.direcao} /> : <p className="st-sub">Sem identidade registrada.</p>
        ) : aba === 'backend' && ws.tipo === 'plataforma' ? (
          <Backend id={ws.id} />
        ) : aba === 'config' ? (
          <Config ws={ws} onMudou={onMudou} />
        ) : (
          <div className="st-sitebig">
            <iframe src={`/api/ws/${ws.id}/site?t=${encodeURIComponent(ws.atualizadoEm)}`} sandbox="allow-same-origin" title={ws.nome} />
          </div>
        )}
      </div>
    </div>
  );
}

function Backend({ id }: { id: string }) {
  const [files, setFiles] = useState<{ path: string; content: string }[]>([]);
  const [sel, setSel] = useState('');
  useEffect(() => {
    api.backend(id).then((r) => {
      setFiles(r.files);
      setSel(r.files[0]?.path || '');
    });
  }, [id]);
  const atual = files.find((f) => f.path === sel);
  return (
    <>
      <p className="st-sub">API em Cloudflare Worker com banco D1, isolada por cliente. As skills de back-end entram aqui quando você colocar arquivos em <span className="st-code">skills/back</span>.</p>
      <div className="st-files">
        <nav>
          {files.map((f) => (
            <button key={f.path} className={`st-nav-item ${sel === f.path ? 'on' : ''}`} onClick={() => setSel(f.path)}>
              <Code2 size={14} /> <span className="txt">{f.path}</span>
            </button>
          ))}
        </nav>
        <pre>{atual?.content || ''}</pre>
      </div>
    </>
  );
}

function Config({ ws, onMudou }: { ws: Workspace; onMudou: () => void }) {
  const [nome, setNome] = useState(ws.nome);
  const [cliente, setCliente] = useState(ws.cliente);
  const [dominio, setDominio] = useState(ws.config.dominio || '');
  const [salvo, setSalvo] = useState(false);
  const total = somaUso(ws.uso || []);
  const salvar = async () => {
    await api.update(ws.id, { nome, cliente, config: { dominio } });
    setSalvo(true);
    setTimeout(() => setSalvo(false), 1600);
    onMudou();
  };
  return (
    <div style={{ display: 'grid', gap: 18, maxWidth: 760 }}>
      <div className="st-two">
        <label className="st-field"><span>Nome</span><input className="st-input" value={nome} onChange={(e) => setNome(e.target.value)} /></label>
        <label className="st-field"><span>Cliente</span><input className="st-input" value={cliente} onChange={(e) => setCliente(e.target.value)} /></label>
      </div>
      <label className="st-field"><span>Domínio <em>(quando publicar)</em></span><input className="st-input" value={dominio} onChange={(e) => setDominio(e.target.value)} placeholder="www.cliente.com.br" /></label>
      <div className="st-actions" style={{ justifyContent: 'flex-start' }}>
        <button className="st-btn pri" onClick={salvar}>Salvar</button>
        {salvo && <span className="st-sub" style={{ margin: 0 }}>Salvo.</span>}
      </div>
      <h2 className="st-h2" style={{ marginBottom: 0 }}>Uso de IA <small>{total.chamadas} chamadas · {fmtTokens(total.tokens)} tokens · US$ {total.custo.toFixed(2)}</small></h2>
      <div className="st-list">
        {!ws.uso?.length ? (
          <div className="st-empty">Nenhuma chamada ainda.</div>
        ) : (
          <table className="st-table">
            <thead><tr><th>Quando</th><th>Etapa</th><th>Motor</th><th className="num">Entrada</th><th className="num">Cache</th><th className="num">Saída</th><th className="num">US$</th></tr></thead>
            <tbody>
              {ws.uso.slice().reverse().slice(0, 60).map((u, i) => (
                <tr key={i}>
                  <td>{new Date(u.em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td>{u.etapa}</td>
                  <td>{u.engine}{u.model ? ` · ${u.model}` : ''}</td>
                  <td className="num">{fmtTokens(u.inputTokens || 0)}</td>
                  <td className="num">{fmtTokens(u.cacheRead || 0)}</td>
                  <td className="num">{fmtTokens(u.outputTokens || 0)}</td>
                  <td className="num">{u.costUsd == null ? '–' : u.costUsd.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="st-sub" style={{ fontSize: 12 }}>Pasta do workspace: <span className="st-code">workspaces/{ws.id}</span></p>
    </div>
  );
}
