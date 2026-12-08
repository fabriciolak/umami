// Editor do site, no formato de um construtor visual (referência: Plasmic):
// barra do topo com projeto, branch, página, "vendo como", zoom, prévia, código, compartilhar e publicar ·
// trilho de ícones à esquerda (inserir, camadas, páginas, tokens, conteúdo) com um painel de 250px ·
// palco com a página num quadro e o seletor de aparelho em cima · painel da direita com
// Configurações, Design e Dados da página.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, Check, ChevronDown, Code2, Copy, Download, Eye, ExternalLink, FileText, GitBranch, Layers, LayoutGrid, MessageSquare,
  Monitor, Palette, PenLine, Play, Plus, Redo2, RefreshCw, Settings, Share2, Smartphone, Tablet, Undo2, X,
} from 'lucide-react';
import { CANVAS_SOURCE, EDITOR_SOURCE, type ElementInfo, type FieldSection, type FromCanvas, type PageToken, type ToCanvas, type TreeNode } from '../shared/protocol';
import { AiModal, AiReviewBar, useAi } from './ai';
import type { Apply, Swatch } from './fields';
import { RightPanel, type Aba, type PageMeta } from './Props';
import { Sections } from './Sections';
import { Content } from './Content';
import { InsertPanel, PagesPanel, TokensPanel } from './LeftPanels';
import { AiChat, useChat } from './AiChat';
import { diag, getWorkspace, post, saveFile, type WorkspaceInfo } from './server';
import './tokens.css';

type Viewport = 'desktop' | 'tablet' | 'mobile';
type Papel = 'agencia' | 'cliente';
type Painel = 'inserir' | 'camadas' | 'paginas' | 'tokens' | 'conteudo';
type Zoom = number | 'fit';
const APARELHO: Record<Viewport, { w: number; nome: string; icon: typeof Monitor }> = {
  desktop: { w: 1280, nome: 'Computador', icon: Monitor },
  tablet: { w: 820, nome: 'Tablet', icon: Tablet },
  mobile: { w: 390, nome: 'Celular', icon: Smartphone },
};

/** Vindo de um workspace: o menu do projeto volta para ele ou abre outro. */
export interface EditorProps {
  workspace?: {
    nome: string;
    onVoltar: () => void;
    onWorkspaces?: () => void;
    onConfig?: () => void;
    outros?: { id: string; nome: string }[];
    onAbrir?: (id: string) => void;
  };
}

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

/** Menu que abre embaixo de um botão e fecha com clique fora ou Esc. */
function Menu({ label, title, className = 'pl-ghost', right, children, botao }: {
  label: string; title: string; className?: string; right?: boolean; botao: React.ReactNode; children: (fechar: () => void) => React.ReactNode;
}) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const down = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setAberto(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key);
    };
  }, [aberto]);
  return (
    <div className="pl-rel" ref={ref}>
      <button className={className} title={title} aria-label={label} aria-haspopup="menu" aria-expanded={aberto} onClick={() => setAberto((a) => !a)}>
        {botao}
      </button>
      {aberto && (
        <div className={`pl-menu ${right ? 'right' : ''}`} role="menu" aria-label={label}>
          {children(() => setAberto(false))}
        </div>
      )}
    </div>
  );
}

const Sub = ({ children }: { children: string }) => <small style={{ display: 'block', color: 'var(--pl-text-3)' }}>{children}</small>;

export default function Editor({ workspace }: EditorProps = {}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const readyRef = useRef(false);
  const queue = useRef<ToCanvas[]>([]);
  const pendingScroll = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [ws, setWs] = useState<WorkspaceInfo | null>(null);
  const [file, setFile] = useState<string>(() => new URLSearchParams(location.search).get('file') || '');
  const [frameKey, setFrameKey] = useState(0);
  const [papel, setPapel] = useState<Papel>('agencia');
  const [previa, setPrevia] = useState(false);
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [zoom, setZoom] = useState<Zoom>('fit');
  const [palco, setPalco] = useState({ w: 0, h: 0 });
  const [painel, setPainel] = useState<Painel | null>(() => {
    const p = lsGet('pl-painel');
    return p === '' ? null : (p as Painel) || 'camadas';
  });
  const [direita, setDireita] = useState(true);
  const [aba, setAba] = useState<Aba>('pagina');
  const [info, setInfo] = useState<ElementInfo | null>(null);
  const [tree, setTree] = useState<TreeNode | null>(null);
  const [fields, setFields] = useState<FieldSection[] | null>(null);
  const [tokens, setTokens] = useState<PageToken[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [hist, setHist] = useState({ canUndo: false, canRedo: false, dirty: false });
  const [toastMsg, setToastMsg] = useState('');
  const [diskChanged, setDiskChanged] = useState(false);
  const [connectIssue, setConnectIssue] = useState(false);
  const [camadas, setCamadas] = useState(() => lsGet('ed-camadas') === '1');
  const toastTimer = useRef<number>(0);
  const visitWin = useRef<Window | null>(null);
  const readyAt = useRef(0);

  useEffect(() => lsSet('ed-camadas', camadas ? '1' : '0'), [camadas]);
  useEffect(() => lsSet('pl-painel', painel || ''), [painel]);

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

  // tamanho do palco, para o zoom "Ajustar à tela"
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPalco({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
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

  const chat = useChat(file);
  const ai = useAi(send, file, toast, chat.onEvento);
  /** pedido do chat esperando o canvas devolver o elemento (SWAP_REQUEST) */
  const chatPend = useRef<{ texto: string; msg: string } | null>(null);
  const salvoResolve = useRef<(() => void) | null>(null);
  const aiRef = useRef(ai);
  aiRef.current = ai;
  const chatRef = useRef(chat);
  chatRef.current = chat;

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
    setMeta(null);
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
  const canvasMode: 'edit' | 'preview' = papel === 'agencia' && !previa ? 'edit' : 'preview';
  const modeRef = useRef(canvasMode);
  modeRef.current = canvasMode;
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

  const save = useCallback(() => {
    if (file) send({ type: 'EXPORT', requestId: 'save' });
  }, [file, send]);
  const saveRef = useRef(save);
  saveRef.current = save;

  // ── Mensagens do canvas ──
  useEffect(() => {
    const exportar = async (requestId: string, html: string) => {
      if (requestId === 'visit' || requestId === 'share') {
        try {
          const r = await post<{ url: string }>('/api/visit', { file, html });
          if (requestId === 'share') {
            await navigator.clipboard.writeText(location.origin + r.url).catch(() => {});
            toast('Link da prévia copiado. Ele abre enquanto o estúdio estiver rodando.');
          } else if (visitWin.current && !visitWin.current.closed) visitWin.current.location.href = r.url;
          else window.open(r.url, '_blank');
        } catch (err) {
          toast(`Não deu para abrir: ${(err as Error).message}`);
        }
        return;
      }
      if (requestId === 'copy') {
        await navigator.clipboard.writeText(html).then(() => toast('HTML da página copiado'), () => toast('O navegador não deixou copiar'));
        return;
      }
      if (requestId === 'download') {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
        a.download = file || 'pagina.html';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        return;
      }
      try {
        await saveFile(file, html);
        setDiskChanged(false);
        salvoResolve.current?.();
        salvoResolve.current = null;
        toast(requestId === 'publish' ? 'Publicado: o site já mostra esta versão' : 'Salvo');
      } catch (err) {
        toast(`Erro ao salvar: ${(err as Error).message}`);
      }
    };
    const onMsg = (e: MessageEvent) => {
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
          direct({ type: 'SET_MODE', mode: modeRef.current });
          if (pendingScroll.current !== null) {
            direct({ type: 'SET_SCROLL', y: pendingScroll.current });
            pendingScroll.current = null;
          }
          direct({ type: 'GET_FIELDS' });
          direct({ type: 'GET_META' });
          queue.current.splice(0).forEach(direct);
          break;
        }
        case 'SELECTED':
          setInfo(m.info);
          if (m.info) setAba((a) => (a === 'pagina' ? 'design' : a));
          else setAba((a) => (a === 'ia' ? 'ia' : 'pagina'));
          break;
        case 'TREE':
          setTree(m.tree);
          direct({ type: 'GET_FIELDS' });
          break;
        case 'FIELDS':
          setFields(m.sections);
          break;
        case 'META':
          setMeta({ title: m.title, description: m.description, lang: m.lang });
          break;
        case 'TOKENS':
          setTokens(m.tokens);
          break;
        case 'HISTORY':
          setHist({ canUndo: m.canUndo, canRedo: m.canRedo, dirty: m.dirty });
          direct({ type: 'GET_META' });
          break;
        case 'SCROLL':
          pendingScroll.current = m.y;
          break;
        case 'TOAST':
          toast(m.message);
          break;
        case 'KEY':
          if (m.key === 's') saveRef.current();
          break;
        case 'SWAP_REQUEST': {
          const pend = chatPend.current;
          chatPend.current = null;
          if (!pend) {
            aiRef.current.setDraft(m.payload);
            break;
          }
          aiRef.current
            .pedir({ kind: 'swap', instruction: pend.texto, variants: 2, ...m.payload })
            .then((r) => chatRef.current.patch(pend.msg, { job: r.id }))
            .catch((err) => chatRef.current.patch(pend.msg, { estado: 'erro', texto: `Não deu para enviar: ${(err as Error).message}` }));
          break;
        }
        case 'AI_SWAP_RESULT':
          aiRef.current.onApplyResult(m.id, m.ok, m.reason);
          break;
        case 'EXPORT_RESULT':
          exportar(m.requestId, m.html);
          break;
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [file, toast]);

  useEffect(() => {
    send({ type: 'SET_MODE', mode: canvasMode });
    if (canvasMode === 'preview') send({ type: 'SELECT', id: null });
  }, [canvasMode, send]);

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
      if (e.key === 'Escape' && previa) {
        setPrevia(false);
        return;
      }
      if (typing || modeRef.current !== 'edit') return;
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
  }, [info, save, send, previa]);

  // avisa antes de fechar com mudança não salva
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (histRef.current.dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, []);

  const apply: Apply = useCallback((styles, phase) => info && send({ type: 'SET_STYLE', id: info.id, styles, phase }), [info, send]);
  const swatches: Swatch[] = useMemo(() => tokens.filter((t) => t.kind === 'color').map((t) => ({ name: t.name, value: t.value })), [tokens]);
  const fonts = useMemo(
    () => [...new Set(tokens.filter((t) => t.kind === 'font').map((t) => t.value.split(',')[0].replace(/["']/g, '').trim()))],
    [tokens]
  );

  const pagina = nomeDaPagina(file);
  const caminho = caminhoDa(file);
  const arquivos = ws?.files.map((f) => f.name) || [];
  const trocarPagina = (f: string) => {
    if (f === file) return;
    if (hist.dirty && !window.confirm('Você tem mudanças não salvas nesta página. Trocar mesmo assim?')) return;
    setFile(f);
  };
  const abrirFora = () => {
    // abre já (o Safari bloqueia pop-up aberto depois de um await)
    visitWin.current = window.open('about:blank', '_blank');
    send({ type: 'EXPORT', requestId: 'visit' });
  };

  // ── Chat da IA ──
  const salvarEEsperar = () =>
    new Promise<void>((resolve) => {
      salvoResolve.current = resolve;
      send({ type: 'EXPORT', requestId: 'save' });
      setTimeout(resolve, 4000);
    });
  const enviarChat = async (texto: string) => {
    const el = info && info.kind !== 'body' && !info.multi ? info : null;
    const alvo = el ? el.label.split(' · ')[0] : 'Página inteira';
    chat.add({ de: 'voce', texto, alvo });
    const msg = chat.add({ de: 'ia', texto: el ? `Trabalhando em ${alvo}…` : 'Trabalhando na página…', estado: 'esperando', nome: alvo });
    if (el) {
      // o canvas devolve o elemento com o contexto mínimo (SWAP_REQUEST) e o pedido segue de lá
      chatPend.current = { texto, msg };
      send({ type: 'REQUEST_SWAP' });
      return;
    }
    try {
      if (hist.dirty) await salvarEEsperar();
      const r = await ai.pedir({ kind: 'brief', taskType: 'adjust', customPrompt: texto });
      chat.patch(msg, { job: r.id });
    } catch (err) {
      chat.patch(msg, { estado: 'erro', texto: `Não deu para enviar: ${(err as Error).message}` });
    }
  };

  // ── Zoom e aparelho ──
  const cliente = papel === 'cliente';
  const ap = APARELHO[viewport];
  const larguraQuadro = previa && viewport === 'desktop' ? Math.max(320, palco.w) : ap.w;
  const ajuste = palco.w ? Math.min(1, (palco.w - (previa ? 0 : 64)) / larguraQuadro) : 1;
  const escala = previa ? Math.min(1, ajuste) : zoom === 'fit' ? ajuste : zoom;
  const alturaQuadro = Math.max(360, (palco.h - (previa ? 0 : 24 + 32 + 28)) / escala);
  const pct = Math.round(escala * 100);

  const painelVisivel: Painel | null = cliente ? (painel === 'paginas' ? 'paginas' : 'conteudo') : painel;
  const mostraEsq = !previa && painelVisivel !== null;
  const mostraDir = !previa && !cliente && direita;
  const alternar = (p: Painel) => setPainel((a) => (a === p ? null : p));
  const titulos: Record<Painel, string> = { inserir: 'Inserir', camadas: 'Camadas', paginas: 'Páginas', tokens: 'Tokens', conteudo: 'Conteúdo' };
  const rail: { id: Painel; nome: string; icon: typeof Layers; so?: Papel }[] = [
    { id: 'camadas', nome: 'Camadas', icon: Layers, so: 'agencia' },
    { id: 'paginas', nome: 'Páginas', icon: FileText },
    { id: 'tokens', nome: 'Tokens: cores e fontes da página', icon: Palette, so: 'agencia' },
    { id: 'conteudo', nome: 'Conteúdo: textos, links e imagens', icon: PenLine },
  ];
  const corpo = ['pl-body', previa && 'preview', !previa && !mostraEsq && 'no-left', !previa && !mostraDir && 'no-right'].filter(Boolean).join(' ');

  return (
    <div className="pl">
      <header className="pl-top">
        <div className="pl-top-l">
          <button className="pl-logo" onClick={workspace?.onVoltar} title="Voltar para o workspace" aria-label="Voltar para o workspace">
            <img src="/logo.svg" alt="" />
          </button>
          <Menu label="Projeto" title="Projeto" botao={<><span className="name">{workspace?.nome || 'Site'}</span><ChevronDown size={13} /></>}>
            {(fechar) => (
              <>
                {workspace && <button className="pl-mi" role="menuitem" onClick={() => (fechar(), workspace.onVoltar())}><ArrowLeft size={14} /><span className="grow">Visão geral do workspace</span></button>}
                {workspace?.onConfig && <button className="pl-mi" role="menuitem" onClick={() => (fechar(), workspace.onConfig!())}><Settings size={14} /><span className="grow">Configurações do workspace</span></button>}
                {workspace?.onWorkspaces && <button className="pl-mi" role="menuitem" onClick={() => (fechar(), workspace.onWorkspaces!())}><LayoutGrid size={14} /><span className="grow">Todos os workspaces</span></button>}
                {!!workspace?.outros?.length && (
                  <>
                    <div className="pl-menu-sep" />
                    <div className="pl-menu-label">Abrir outro</div>
                    {workspace.outros.slice(0, 8).map((o) => (
                      <button key={o.id} className="pl-mi" role="menuitem" onClick={() => (fechar(), workspace.onAbrir?.(o.id))}>
                        <span className="grow">{o.nome}</span>
                      </button>
                    ))}
                  </>
                )}
              </>
            )}
          </Menu>
          <Menu label="Branch" title="Branch" botao={<><GitBranch size={14} /><span className="sub">principal</span><ChevronDown size={13} /></>}>
            {() => (
              <>
                <button className="pl-mi on" role="menuitemradio" aria-checked="true"><GitBranch size={14} /><span className="grow">principal</span><Check size={14} /></button>
                <p className="pl-menu-note">Branches ainda não existem. Toda mudança vai direto para a versão principal do site.</p>
              </>
            )}
          </Menu>
          <span className="pl-vsep" />
          <Menu label="Página" title="Trocar de página" botao={<><FileText size={14} /><span className="name">{pagina}</span><span className="sub hide-md">{caminho}</span><ChevronDown size={13} /></>}>
            {(fechar) => (
              <>
                {arquivos.map((f) => (
                  <button key={f} className={`pl-mi ${f === file ? 'on' : ''}`} role="menuitemradio" aria-checked={f === file} onClick={() => (fechar(), trocarPagina(f))}>
                    <FileText size={14} />
                    <span className="grow">{nomeDaPagina(f)}</span>
                    <span className="sub">{caminhoDa(f)}</span>
                  </button>
                ))}
                {!arquivos.length && <p className="pl-menu-note">Nenhuma página .html.</p>}
              </>
            )}
          </Menu>
          <span className={`pl-chip ${hist.dirty ? 'dirty' : ''}`} title={hist.dirty ? 'Há mudanças que ainda não foram salvas (⌘S)' : 'Tudo salvo'}>
            {hist.dirty ? 'Não salvo' : 'Salvo'}
          </span>
          {ai.status.running > 0 && <span className="pl-chip ai">IA trabalhando ({ai.status.running})</span>}
        </div>

        <div className="pl-top-r">
          {!cliente && (
            <>
              <button className="pl-ico" disabled={!hist.canUndo} onClick={() => send({ type: 'UNDO' })} title="Desfazer (⌘Z)" aria-label="Desfazer"><Undo2 size={15} /></button>
              <button className="pl-ico" disabled={!hist.canRedo} onClick={() => send({ type: 'REDO' })} title="Refazer (⇧⌘Z)" aria-label="Refazer"><Redo2 size={15} /></button>
              <span className="pl-vsep" />
            </>
          )}
          <Menu label="Vendo como" title="Vendo como" right botao={<><span className="sub hide-md">Vendo como</span><span className="name">{cliente ? 'Cliente' : 'Agência'}</span><ChevronDown size={13} /></>}>
            {(fechar) => (
              <>
                <button className={`pl-mi ${!cliente ? 'on' : ''}`} role="menuitemradio" aria-checked={!cliente} onClick={() => (fechar(), setPapel('agencia'))}>
                  <span className="grow">Agência<Sub>Editor completo: layout, estilos e IA</Sub></span>
                  {!cliente && <Check size={14} />}
                </button>
                <button className={`pl-mi ${cliente ? 'on' : ''}`} role="menuitemradio" aria-checked={cliente} onClick={() => (fechar(), setPapel('cliente'))}>
                  <span className="grow">Cliente<Sub>Só textos, links e imagens</Sub></span>
                  {cliente && <Check size={14} />}
                </button>
              </>
            )}
          </Menu>
          <Menu label="Zoom" title="Zoom" right botao={<><span className="name">{pct}%</span><ChevronDown size={13} /></>}>
            {(fechar) => (
              <>
                {[0.5, 0.75, 1, 1.25].map((z) => (
                  <button key={z} className={`pl-mi ${zoom === z ? 'on' : ''}`} role="menuitemradio" aria-checked={zoom === z} onClick={() => (fechar(), setZoom(z))}>
                    <span className="grow">{z * 100}%</span>
                  </button>
                ))}
                <div className="pl-menu-sep" />
                <button className={`pl-mi ${zoom === 'fit' ? 'on' : ''}`} role="menuitemradio" aria-checked={zoom === 'fit'} onClick={() => (fechar(), setZoom('fit'))}>
                  <span className="grow">Ajustar à tela</span>
                </button>
              </>
            )}
          </Menu>
          <Menu label="Ver" title="Ver" right botao={<><span className="name">Ver</span><ChevronDown size={13} /></>}>
            {(fechar) => (
              <>
                <button className="pl-mi" role="menuitemcheckbox" aria-checked={painel !== null} onClick={() => (fechar(), setPainel((p) => (p ? null : 'camadas')))}>
                  <span className="grow">Painel da esquerda</span>{painel !== null && <Check size={14} />}
                </button>
                <button className="pl-mi" role="menuitemcheckbox" aria-checked={direita} onClick={() => (fechar(), setDireita((d) => !d))}>
                  <span className="grow">Painel da direita</span>{direita && <Check size={14} />}
                </button>
                <button className="pl-mi" role="menuitemcheckbox" aria-checked={camadas} onClick={() => (fechar(), setPainel('camadas'), setCamadas((c) => !c))}>
                  <span className="grow">Árvore completa nas camadas</span>{camadas && <Check size={14} />}
                </button>
                <div className="pl-menu-sep" />
                <button className="pl-mi" role="menuitem" onClick={() => (fechar(), reloadFrame())}><RefreshCw size={14} /><span className="grow">Recarregar a página</span></button>
              </>
            )}
          </Menu>
          <span className="pl-vsep" />
          <button className={`pl-ico ${previa ? 'on' : ''}`} onClick={() => setPrevia((p) => !p)} title="Prévia: ver a página como o visitante (Esc sai)" aria-label="Prévia" aria-pressed={previa}><Play size={15} /></button>
          <button className="pl-ico" onClick={abrirFora} disabled={!file} title="Abrir numa aba nova" aria-label="Abrir numa aba nova"><ExternalLink size={15} /></button>
          <Menu label="Comentários" title="Comentários" className="pl-ico" right botao={<MessageSquare size={15} />}>
            {() => <p className="pl-menu-note">Comentários ainda não existem. Por enquanto, o cliente manda pedidos de alteração pela área dele.</p>}
          </Menu>
          <span className="pl-vsep" />
          {!cliente && (
            <Menu label="Código" title="Código da página" right botao={<><Code2 size={14} /><span className="name hide-md">Código</span></>}>
              {(fechar) => (
                <>
                  <button className="pl-mi" role="menuitem" onClick={() => (fechar(), send({ type: 'EXPORT', requestId: 'copy' }))}><Copy size={14} /><span className="grow">Copiar o HTML</span></button>
                  <button className="pl-mi" role="menuitem" onClick={() => (fechar(), send({ type: 'EXPORT', requestId: 'download' }))}><Download size={14} /><span className="grow">Baixar {file || 'a página'}</span></button>
                </>
              )}
            </Menu>
          )}
          <Menu label="Compartilhar" title="Compartilhar" right className="pl-btn" botao={<><Share2 size={14} /><span className="hide-md">Compartilhar</span></>}>
            {(fechar) => (
              <>
                <button className="pl-mi" role="menuitem" onClick={() => (fechar(), send({ type: 'EXPORT', requestId: 'share' }))}><Copy size={14} /><span className="grow">Copiar link da prévia</span></button>
                <p className="pl-menu-note">O link mostra a página como está agora, mesmo sem salvar. Ele só abre enquanto o estúdio estiver rodando.</p>
              </>
            )}
          </Menu>
          <Menu label="Publicar" title="Publicar" right className="pl-pri" botao="Publicar">
            {(fechar) => (
              <>
                <button className="pl-mi" role="menuitem" disabled={!file} onClick={() => (fechar(), send({ type: 'EXPORT', requestId: 'publish' }))}>
                  <Check size={14} /><span className="grow">Salvar e publicar esta página</span><span className="kbd">⌘S</span>
                </button>
                <p className="pl-menu-note">Publicar grava a página no workspace, que é o que o site serve. Domínio próprio ainda não está pronto.</p>
              </>
            )}
          </Menu>
        </div>
      </header>

      <div className={corpo}>
        {!previa && (
          <nav className="pl-rail" aria-label="Ferramentas">
            {!cliente && (
              <button className={`pl-add ${painelVisivel === 'inserir' ? 'on' : ''}`} onClick={() => alternar('inserir')} title="Inserir seção ou elemento" aria-label="Inserir" aria-pressed={painelVisivel === 'inserir'}>
                {painelVisivel === 'inserir' ? <X size={16} /> : <Plus size={18} />}
              </button>
            )}
            {rail.filter((r) => !r.so || r.so === papel).map((r) => (
              <button key={r.id} className={`pl-ico ${painelVisivel === r.id ? 'on' : ''}`} onClick={() => alternar(r.id)} title={r.nome} aria-label={r.nome} aria-pressed={painelVisivel === r.id}>
                <r.icon size={17} />
              </button>
            ))}
            <span className="grow" />
            {workspace?.onConfig && (
              <button className="pl-ico" onClick={workspace.onConfig} title="Configurações do workspace" aria-label="Configurações do workspace"><Settings size={17} /></button>
            )}
            {workspace && (
              <button className="pl-ico" onClick={workspace.onVoltar} title="Voltar para o workspace" aria-label="Voltar para o workspace"><ArrowLeft size={17} /></button>
            )}
          </nav>
        )}

        {mostraEsq && painelVisivel && (
          <aside className="pl-left" aria-label={titulos[painelVisivel]}>
            <div className="pl-phead">
              <strong>{painelVisivel === 'camadas' ? pagina : titulos[painelVisivel]}</strong>
              {painelVisivel === 'camadas' && (
                <button className={`pl-ico ${camadas ? 'on' : ''}`} onClick={() => setCamadas((c) => !c)} title={camadas ? 'Ver só as seções' : 'Ver a árvore completa'} aria-label="Árvore completa" aria-pressed={camadas}>
                  <Layers size={15} />
                </button>
              )}
              {!cliente && (
                <button className="pl-ico" onClick={() => setPainel(null)} title="Fechar painel" aria-label="Fechar painel"><X size={15} /></button>
              )}
            </div>
            {painelVisivel === 'inserir' && <InsertPanel onInsert={(item) => send({ type: 'INSERT', item })} />}
            {painelVisivel === 'camadas' && (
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
            {painelVisivel === 'paginas' && <PagesPanel files={arquivos} atual={file} nome={nomeDaPagina} caminho={caminhoDa} onPick={trocarPagina} />}
            {painelVisivel === 'tokens' && <TokensPanel tokens={tokens} setToken={(name, value, phase) => send({ type: 'SET_TOKEN', name, value, phase })} />}
            {painelVisivel === 'conteudo' && (
              <Content
                pagina={pagina}
                caminho={caminho}
                sections={fields}
                onText={(id, text) => send({ type: 'SET_TEXT', id, text })}
                onAttr={(id, name, value) => send({ type: 'SET_ATTR', id, name, value })}
                onFocus={(id) => send({ type: 'SCROLL_TO', id })}
                toast={toast}
              />
            )}
          </aside>
        )}

        <main className={`pl-stage ${previa ? 'preview' : ''}`}>
          {connectIssue && (
            <div className="pl-banner warn">
              O editor não conseguiu se conectar a esta página.
              <button className="pl-btn" onClick={() => (setConnectIssue(false), reloadFrame())}><RefreshCw size={13} /> Tentar de novo</button>
            </div>
          )}
          {diskChanged && (
            <div className="pl-banner">
              A página mudou fora do editor.
              <button className="pl-btn" onClick={() => (setDiskChanged(false), reloadFrame())}>Recarregar (perde o que não salvou)</button>
              <button className="pl-btn" onClick={() => setDiskChanged(false)}>Manter o meu</button>
            </div>
          )}
          {previa && (
            <button className="pl-btn pl-exit" onClick={() => setPrevia(false)}><Eye size={14} /> Sair da prévia (Esc)</button>
          )}
          <div className="pl-scroll" ref={scrollRef}>
            {file ? (
              <div className="pl-board" style={{ width: larguraQuadro * escala }}>
                <div className="pl-board-head">
                  <span className="nm"><FileText size={13} /> {pagina}</span>
                  <Menu label="Aparelho" title="Aparelho" right botao={<><ap.icon size={13} />{ap.nome} · {ap.w}px<ChevronDown size={12} /></>}>
                    {(fechar) => (
                      <>
                        {(Object.keys(APARELHO) as Viewport[]).map((v) => {
                          const A = APARELHO[v];
                          return (
                            <button key={v} className={`pl-mi ${viewport === v ? 'on' : ''}`} role="menuitemradio" aria-checked={viewport === v} onClick={() => (fechar(), setViewport(v))}>
                              <A.icon size={14} />
                              <span className="grow">{A.nome}</span>
                              <span className="sub">{A.w}px</span>
                            </button>
                          );
                        })}
                      </>
                    )}
                  </Menu>
                </div>
                <div style={{ width: larguraQuadro * escala, height: alturaQuadro * escala }}>
                  <div className="pl-frame" style={{ width: larguraQuadro, height: alturaQuadro, transform: `scale(${escala})`, transformOrigin: '0 0' }}>
                    <iframe
                      key={`${file}-${frameKey}`}
                      ref={iframeRef}
                      title={`Prévia de ${pagina}`}
                      src={`/preview/${encodeURIComponent(file)}?t=${frameKey}`}
                      onLoad={() => setInfo(null)}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="pl-nofile">Este workspace ainda não tem página.</p>
            )}
          </div>
        </main>

        {mostraDir && (
          <RightPanel
            aba={aba}
            setAba={setAba}
            meta={meta}
            pagina={pagina}
            caminho={caminho}
            arquivo={file}
            setMeta={(field, value) => send({ type: 'SET_META', field, value })}
            chat={<AiChat chat={chat} info={info} status={ai.status} onConfig={ai.config} onEnviar={enviarChat} onLimparSel={() => send({ type: 'SELECT', id: null })} />}
            {...(info
              ? {
                  info,
                  apply,
                  swatches,
                  fonts,
                  ensureFont: (family: string) => send({ type: 'ENSURE_FONT', family }),
                  setAttr: (name: string, value: string | null) => send({ type: 'SET_ATTR', id: info.id, name, value }),
                  setCssText: (cssText: string) => send({ type: 'SET_CSS_TEXT', id: info.id, cssText }),
                  onSelect: (id: string | null) => send({ type: 'SELECT', id }),
                  action: (a) => {
                    if (a === 'duplicate') send({ type: 'DUPLICATE' });
                    if (a === 'delete') send({ type: 'DELETE' });
                    if (a === 'up') send({ type: 'MOVE', dir: -1 });
                    if (a === 'down') send({ type: 'MOVE', dir: 1 });
                    if (a === 'hide') send({ type: 'TOGGLE_HIDDEN', id: info.id });
                    if (a === 'ai') send({ type: 'REQUEST_SWAP' });
                  },
                }
              : {})}
          />
        )}
      </div>

      {ai.draft && <AiModal draft={ai.draft} status={ai.status} file={file} onClose={() => ai.setDraft(null)} onConfig={ai.config} toast={toast} />}
      {ai.review && <AiReviewBar review={ai.review} onPick={ai.pick} onFinish={ai.finish} />}
      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
    </div>
  );
}
