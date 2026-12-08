// Editor do site, no formato do Site Editor do deco:
// topo com trilha e salvar · barra com Visual/Conteúdo, aparelho, endereço e página ·
// painel da esquerda (seções ou propriedades) · prévia grande à direita.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, FileText, Laptop, MousePointer2, Redo2, RefreshCw, Smartphone, Tablet, Undo2 } from 'lucide-react';
import { CANVAS_SOURCE, EDITOR_SOURCE, type ElementInfo, type FieldSection, type FromCanvas, type PageToken, type ToCanvas, type TreeNode } from '../shared/protocol';
import { AiModal, AiReviewBar, useAi } from './ai';
import type { Apply, Swatch } from './fields';
import { Props } from './Props';
import { Sections } from './Sections';
import { Content } from './Content';
import { diag, getWorkspace, post, saveFile, type WorkspaceInfo } from './server';

type Viewport = 'desktop' | 'tablet' | 'mobile';
type Modo = 'visual' | 'conteudo';
const VIEWPORT_W: Record<Viewport, number | null> = { desktop: null, tablet: 820, mobile: 390 };

/** Vindo de um workspace: a trilha do topo mostra Workspaces › nome › Editor. */
export interface EditorProps { workspace?: { nome: string; onVoltar: () => void; onWorkspaces?: () => void } }

const nomeDaPagina = (f: string) => {
  const base = f.replace(/\.html?$/i, '');
  if (!base || base === 'index') return 'Início';
  return base.charAt(0).toUpperCase() + base.slice(1).replace(/[-_]/g, ' ');
};
const caminhoDa = (f: string) => {
  const base = f.replace(/\.html?$/i, '');
  return !base || base === 'index' ? '/' : `/${base}`;
};

const lsGet = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const lsSet = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

export default function Editor({ workspace }: EditorProps = {}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const readyRef = useRef(false);
  const queue = useRef<ToCanvas[]>([]);
  const pendingScroll = useRef<number | null>(null);

  const [ws, setWs] = useState<WorkspaceInfo | null>(null);
  const [file, setFile] = useState<string>(() => new URLSearchParams(location.search).get('file') || '');
  const [frameKey, setFrameKey] = useState(0);
  const [modo, setModo] = useState<Modo>('visual');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [info, setInfo] = useState<ElementInfo | null>(null);
  const [tree, setTree] = useState<TreeNode | null>(null);
  const [fields, setFields] = useState<FieldSection[] | null>(null);
  const [tokens, setTokens] = useState<PageToken[]>([]);
  const [hist, setHist] = useState({ canUndo: false, canRedo: false, dirty: false });
  const [toastMsg, setToastMsg] = useState('');
  const [diskChanged, setDiskChanged] = useState(false);
  const [connectIssue, setConnectIssue] = useState(false);
  const [camadas, setCamadas] = useState(() => lsGet('ed-camadas') === '1');
  const [largura, setLargura] = useState(() => Math.min(480, Math.max(260, Number(lsGet('ed-largura')) || 320)));
  const [paginas, setPaginas] = useState(false);
  const toastTimer = useRef<number>(0);
  const visitWin = useRef<Window | null>(null);
  const readyAt = useRef(0);

  useEffect(() => lsSet('ed-camadas', camadas ? '1' : '0'), [camadas]);
  useEffect(() => lsSet('ed-largura', String(largura)), [largura]);

  // Diagnóstico: o que acontece no navegador de quem usa vai para data/client.log
  useEffect(() => {
    diag('boot', { ua: navigator.userAgent, w: innerWidth, h: innerHeight });
    const onErr = (e: ErrorEvent) => diag('error', { message: String(e.message || e.error), file: e.filename, line: e.lineno });
    const onRej = (e: PromiseRejectionEvent) => diag('rejection', { message: String(e.reason) });
    window.addEventListener('error', onErr);
    window.addEventListener('unhandledrejection', onRej);
    return () => {
      window.removeEventListener('error', onErr);
      window.removeEventListener('unhandledrejection', onRej);
    };
  }, []);

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(''), 3200);
  }, []);

  const send = useCallback((msg: ToCanvas) => {
    if (!readyRef.current) {
      queue.current.push(msg);
      return;
    }
    iframeRef.current?.contentWindow?.postMessage({ source: EDITOR_SOURCE, msg }, '*');
  }, []);

  const ai = useAi(send, file, toast);
  const aiRef = useRef(ai);
  aiRef.current = ai;

  // ── Páginas do workspace ──
  const loadWs = useCallback(async () => {
    const w = await getWorkspace();
    setWs(w);
    setFile((f) => (w.files.some((x) => x.name === f) ? f : w.files.find((x) => x.name === 'index.html')?.name || w.files[0]?.name || ''));
  }, []);
  useEffect(() => {
    loadWs();
  }, [loadWs]);
  useEffect(() => {
    readyRef.current = false;
    setTree(null);
    setInfo(null);
    setFields(null);
    if (!file) return;
    const u = new URL(location.href);
    u.searchParams.set('file', file);
    history.replaceState(null, '', u);
  }, [file]);

  const reloadFrame = useCallback(() => {
    readyRef.current = false;
    send({ type: 'GET_SCROLL' });
    setTimeout(() => {
      readyRef.current = false;
      setFrameKey((k) => k + 1);
    }, 60);
  }, [send]);

  // ── Aperto de mão: manda HELLO até o canvas da página responder READY ──
  useEffect(() => {
    if (!file) return;
    setConnectIssue(false);
    readyAt.current = performance.now();
    let tries = 0;
    const iv = window.setInterval(() => {
      if (readyRef.current) return window.clearInterval(iv);
      tries++;
      iframeRef.current?.contentWindow?.postMessage({ source: EDITOR_SOURCE, msg: { type: 'HELLO' } }, '*');
      if (tries === 12) {
        setConnectIssue(true);
        diag('no-ready', { file, src: iframeRef.current?.src });
      }
    }, 700);
    return () => window.clearInterval(iv);
  }, [file, frameKey]);

  // ── Recarrega quando o arquivo muda no disco (a IA escrevendo a página) ──
  const histRef = useRef(hist);
  histRef.current = hist;
  const modoRef = useRef(modo);
  modoRef.current = modo;
  useEffect(() => {
    const es = new EventSource('/api/events');
    es.addEventListener('file-changed', (e) => {
      try {
        const d = JSON.parse((e as MessageEvent).data);
        loadWs();
        if (d.filename === file || /\.(css|js|png|jpe?g|svg|webp)$/i.test(d.filename)) {
          if (histRef.current.dirty) setDiskChanged(true);
          else reloadFrame();
        }
      } catch {}
    });
    return () => es.close();
  }, [file, loadWs, reloadFrame]);

  const canvasMode = modo === 'visual' ? 'edit' : 'preview';

  // ── Mensagens do canvas ──
  useEffect(() => {
    const onMsg = async (e: MessageEvent) => {
      const d = e.data;
      if (!d || d.source !== CANVAS_SOURCE || !d.msg) return;
      if (e.source !== iframeRef.current?.contentWindow) return;
      const m = d.msg as FromCanvas;
      const w = iframeRef.current?.contentWindow;
      const direct = (msg: ToCanvas) => w?.postMessage({ source: EDITOR_SOURCE, msg }, '*');
      switch (m.type) {
        case 'READY': {
          if (!readyRef.current) diag('ready', { file, ms: Math.round(performance.now() - readyAt.current), nodes: m.tree.children.length });
          setConnectIssue(false);
          readyRef.current = true;
          setTree(m.tree);
          setTokens(m.tokens);
          setHist({ canUndo: false, canRedo: false, dirty: false });
          direct({ type: 'SET_MODE', mode: modoRef.current === 'visual' ? 'edit' : 'preview' });
          if (pendingScroll.current !== null) {
            direct({ type: 'SET_SCROLL', y: pendingScroll.current });
            pendingScroll.current = null;
          }
          direct({ type: 'GET_FIELDS' });
          queue.current.splice(0).forEach(direct);
          break;
        }
        case 'SELECTED':
          setInfo(m.info);
          break;
        case 'TREE':
          setTree(m.tree);
          direct({ type: 'GET_FIELDS' });
          break;
        case 'FIELDS':
          setFields(m.sections);
          break;
        case 'TOKENS':
          setTokens(m.tokens);
          break;
        case 'HISTORY':
          setHist({ canUndo: m.canUndo, canRedo: m.canRedo, dirty: m.dirty });
          break;
        case 'SCROLL':
          pendingScroll.current = m.y;
          break;
        case 'TOAST':
          toast(m.message);
          break;
        case 'KEY':
          if (m.key === 's') save();
          break;
        case 'SWAP_REQUEST':
          aiRef.current.setDraft(m.payload);
          break;
        case 'AI_SWAP_RESULT':
          aiRef.current.onApplyResult(m.id, m.ok, m.reason);
          break;
        case 'EXPORT_RESULT': {
          if (m.requestId === 'visit') {
            try {
              const r = await post<{ url: string }>('/api/visit', { file, html: m.html });
              if (visitWin.current && !visitWin.current.closed) visitWin.current.location.href = r.url;
              else window.open(r.url, '_blank');
            } catch (err) {
              toast(`Não deu para abrir: ${(err as Error).message}`);
            }
            break;
          }
          try {
            await saveFile(file, m.html);
            setDiskChanged(false);
            toast('Salvo');
          } catch (err) {
            toast(`Erro ao salvar: ${(err as Error).message}`);
          }
          break;
        }
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [file, toast]);

  useEffect(() => {
    send({ type: 'SET_MODE', mode: canvasMode });
    if (canvasMode === 'preview') send({ type: 'SELECT', id: null });
  }, [canvasMode, send]);

  const save = useCallback(() => {
    if (file) send({ type: 'EXPORT', requestId: 'save' });
  }, [file, send]);

  // ── Atalhos (quando o foco está no editor, fora de um campo) ──
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save();
        return;
      }
      if (typing || modoRef.current !== 'visual') return;
      if (meta && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        send({ type: e.shiftKey ? 'REDO' : 'UNDO' });
      } else if (meta && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        send({ type: 'DUPLICATE' });
      } else if (meta && !e.altKey && !e.shiftKey && ['KeyC', 'KeyX', 'KeyV', 'KeyA'].includes(e.code) && !window.getSelection()?.toString()) {
        e.preventDefault();
        send({ type: e.code === 'KeyC' ? 'COPY' : e.code === 'KeyX' ? 'CUT' : e.code === 'KeyV' ? 'PASTE' : 'SELECT_ALL' });
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && info && info.kind !== 'body') {
        e.preventDefault();
        send({ type: 'DELETE' });
      } else if (e.key === 'Escape') {
        if (info && info.kind !== 'body' && info.path.length > 1) send({ type: 'SELECT_PARENT' });
        else send({ type: 'SELECT', id: null });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [info, save, send]);

  // avisa antes de fechar com mudança não salva
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (histRef.current.dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, []);

  // Arrastar a borda do painel para mudar a largura
  const startResize = (e: React.PointerEvent) => {
    e.preventDefault();
    const x0 = e.clientX;
    const w0 = largura;
    document.body.classList.add('ed-resizing');
    const move = (ev: PointerEvent) => setLargura(Math.min(480, Math.max(260, w0 + ev.clientX - x0)));
    const up = () => {
      document.body.classList.remove('ed-resizing');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const apply: Apply = useCallback((styles, phase) => info && send({ type: 'SET_STYLE', id: info.id, styles, phase }), [info, send]);
  const swatches: Swatch[] = useMemo(() => tokens.filter((t) => t.kind === 'color').map((t) => ({ name: t.name, value: t.value })), [tokens]);
  const fonts = useMemo(
    () => [...new Set(tokens.filter((t) => t.kind === 'font').map((t) => t.value.split(',')[0].replace(/["']/g, '').trim()))],
    [tokens]
  );

  const vw = VIEWPORT_W[viewport];
  const pagina = nomeDaPagina(file);
  const caminho = caminhoDa(file);
  const trilhaSel = info && modo === 'visual' ? info.path.filter((p) => p.kind !== 'body').slice(-2) : [];
  const trocarPagina = (f: string) => {
    setPaginas(false);
    if (f === file) return;
    if (hist.dirty && !window.confirm('Você tem mudanças não salvas nesta página. Trocar mesmo assim?')) return;
    setFile(f);
  };

  return (
    <div className="ed">
      <header className="ed-top">
        <nav className="ed-trail" aria-label="Trilha">
          {workspace ? (
            <>
              {workspace.onWorkspaces && (
                <>
                  <button onClick={workspace.onWorkspaces}>Workspaces</button>
                  <ChevronRight size={13} aria-hidden />
                </>
              )}
              <button onClick={workspace.onVoltar}>{workspace.nome}</button>
              <ChevronRight size={13} aria-hidden />
            </>
          ) : null}
          <button className={trilhaSel.length ? '' : 'cur'} onClick={() => send({ type: 'SELECT', id: null })}>Editor</button>
          {trilhaSel.map((p, i) => (
            <span key={p.id} className="ed-trail-seg">
              <ChevronRight size={13} aria-hidden />
              <button className={i === trilhaSel.length - 1 ? 'cur' : ''} onClick={() => send({ type: 'SELECT', id: p.id })}>
                {p.label.split(' · ')[0]}
              </button>
            </span>
          ))}
        </nav>
        <div className="ed-top-right">
          <span className={`ed-status ${hist.dirty ? 'dirty' : ''}`} title={hist.dirty ? 'Há mudanças que ainda não foram salvas' : 'Tudo salvo'}>
            <span className="ed-dot" />
            {hist.dirty ? 'Não salvo' : 'Salvo'}
          </span>
          {ai.status.running > 0 && <span className="ed-status ai">IA trabalhando ({ai.status.running})</span>}
          <span className="ed-sep" />
          <button className="ed-icon" disabled={!hist.canUndo} onClick={() => send({ type: 'UNDO' })} title="Desfazer (⌘Z)" aria-label="Desfazer"><Undo2 size={15} /></button>
          <button className="ed-icon" disabled={!hist.canRedo} onClick={() => send({ type: 'REDO' })} title="Refazer (⇧⌘Z)" aria-label="Refazer"><Redo2 size={15} /></button>
          <button className="ed-btn ed-btn-pri" onClick={save} disabled={!file}>Salvar</button>
        </div>
      </header>

      <div className="ed-bar">
        <div className="ed-seg" role="radiogroup" aria-label="Modo">
          <button role="radio" aria-checked={modo === 'visual'} className={modo === 'visual' ? 'on' : ''} onClick={() => setModo('visual')} title="Clique na página para selecionar e mudar o visual">
            <MousePointer2 size={14} /> Visual
          </button>
          <button role="radio" aria-checked={modo === 'conteudo'} className={modo === 'conteudo' ? 'on' : ''} onClick={() => setModo('conteudo')} title="Textos, links e imagens por formulário">
            <FileText size={14} /> Conteúdo
          </button>
        </div>
        <div className="ed-address">
          <div className="ed-devices" role="radiogroup" aria-label="Aparelho">
            <button role="radio" aria-checked={viewport === 'desktop'} className={viewport === 'desktop' ? 'on' : ''} onClick={() => setViewport('desktop')} title="Computador" aria-label="Computador"><Laptop size={14} /></button>
            <button role="radio" aria-checked={viewport === 'tablet'} className={viewport === 'tablet' ? 'on' : ''} onClick={() => setViewport('tablet')} title="Tablet" aria-label="Tablet"><Tablet size={14} /></button>
            <button role="radio" aria-checked={viewport === 'mobile'} className={viewport === 'mobile' ? 'on' : ''} onClick={() => setViewport('mobile')} title="Celular" aria-label="Celular"><Smartphone size={14} /></button>
          </div>
          <div className="ed-url">
            <span className="ed-host">{location.host}</span>
            <div className="ed-rel">
              <button className="ed-page" onClick={() => setPaginas((o) => !o)} aria-expanded={paginas} aria-haspopup="listbox">
                <strong>{pagina}</strong>
                <span>{caminho}</span>
                <ChevronDown size={13} />
              </button>
              {paginas && (
                <div className="ed-pop ed-pages" role="listbox" aria-label="Páginas">
                  {ws?.files.map((f) => (
                    <button key={f.name} role="option" aria-selected={f.name === file} className={f.name === file ? 'on' : ''} onClick={() => trocarPagina(f.name)}>
                      <strong>{nomeDaPagina(f.name)}</strong>
                      <span>{caminhoDa(f.name)}</span>
                    </button>
                  ))}
                  {!ws?.files.length && <p className="ed-empty">Nenhuma página .html.</p>}
                </div>
              )}
            </div>
          </div>
          <button
            className="ed-icon"
            title="Abrir como visitante numa aba nova"
            aria-label="Abrir numa aba nova"
            disabled={!file}
            onClick={() => {
              // abre já (o Safari bloqueia pop-up aberto depois de um await)
              visitWin.current = window.open('about:blank', '_blank');
              send({ type: 'EXPORT', requestId: 'visit' });
            }}
          >
            <ExternalLink size={15} />
          </button>
          <button className="ed-icon" title="Recarregar a prévia" aria-label="Recarregar a prévia" onClick={reloadFrame}>
            <RefreshCw size={15} />
          </button>
        </div>
        <div className="ed-bar-end" />
      </div>

      <div className="ed-body" style={{ gridTemplateColumns: `${largura}px minmax(0, 1fr)` }}>
        <aside className="ed-left">
          {modo === 'conteudo' ? (
            <Content
              pagina={pagina}
              caminho={caminho}
              sections={fields}
              onText={(id, text) => send({ type: 'SET_TEXT', id, text })}
              onAttr={(id, name, value) => send({ type: 'SET_ATTR', id, name, value })}
              onFocus={(id) => send({ type: 'SCROLL_TO', id })}
              toast={toast}
            />
          ) : info ? (
            <Props
              info={info}
              apply={apply}
              swatches={swatches}
              fonts={fonts}
              ensureFont={(family) => send({ type: 'ENSURE_FONT', family })}
              setAttr={(name, value) => send({ type: 'SET_ATTR', id: info.id, name, value })}
              setCssText={(cssText) => send({ type: 'SET_CSS_TEXT', id: info.id, cssText })}
              onBack={() => send({ type: 'SELECT', id: null })}
              action={(a) => {
                if (a === 'duplicate') send({ type: 'DUPLICATE' });
                if (a === 'delete') send({ type: 'DELETE' });
                if (a === 'up') send({ type: 'MOVE', dir: -1 });
                if (a === 'down') send({ type: 'MOVE', dir: 1 });
                if (a === 'hide') send({ type: 'TOGGLE_HIDDEN', id: info.id });
                if (a === 'ai') send({ type: 'REQUEST_SWAP' });
              }}
            />
          ) : (
            <Sections
              pagina={pagina}
              caminho={caminho}
              tree={tree}
              camadas={camadas}
              setCamadas={setCamadas}
              onSelect={(id) => send({ type: 'SELECT', id })}
              onHover={(id) => send({ type: 'HOVER', id })}
              onHide={(id) => send({ type: 'TOGGLE_HIDDEN', id })}
              onMove={(id, by) => send({ type: 'MOVE_BY', id, by })}
              onInsert={(item) => send({ type: 'INSERT', item })}
            />
          )}
          <div className="ed-resize" onPointerDown={startResize} role="separator" aria-orientation="vertical" aria-label="Largura do painel" />
        </aside>

        <main className={`ed-stage ${viewport}`}>
          {connectIssue && (
            <div className="ed-banner warn">
              O editor não conseguiu se conectar a esta página.
              <button className="ed-btn ed-btn-sm" onClick={() => (setConnectIssue(false), reloadFrame())}>
                <RefreshCw size={13} /> Tentar de novo
              </button>
            </div>
          )}
          {diskChanged && (
            <div className="ed-banner">
              A página mudou fora do editor.
              <button className="ed-btn ed-btn-sm" onClick={() => (setDiskChanged(false), reloadFrame())}>Recarregar (perde o que não salvou)</button>
              <button className="ed-btn ed-btn-sm" onClick={() => setDiskChanged(false)}>Manter o meu</button>
            </div>
          )}
          {file ? (
            <div className="ed-frame" style={vw ? { width: vw } : undefined}>
              <iframe
                key={`${file}-${frameKey}`}
                ref={iframeRef}
                title={`Prévia de ${pagina}`}
                src={`/preview/${encodeURIComponent(file)}?t=${frameKey}`}
                onLoad={() => setInfo(null)}
              />
            </div>
          ) : (
            <div className="ed-nofile">
              <p>Este workspace ainda não tem página.</p>
            </div>
          )}
        </main>
      </div>

      {ai.draft && <AiModal draft={ai.draft} status={ai.status} file={file} onClose={() => ai.setDraft(null)} onConfig={ai.config} toast={toast} />}
      {ai.review && <AiReviewBar review={ai.review} onPick={ai.pick} onFinish={ai.finish} />}
      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
    </div>
  );
}
