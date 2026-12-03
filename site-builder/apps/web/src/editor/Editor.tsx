'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  Eye,
  Layers as LayersIcon,
  Monitor,
  Palette,
  PencilLine,
  Plus,
  Redo2,
  RotateCcw,
  Smartphone,
  Tablet,
  Undo2,
  UserRound,
} from 'lucide-react';
import { displayName, pathTo, TYPE_LABELS } from '@sb/schema';
import { useEditor, type LeftTab } from './store';
import { clearDocument, loadDocument, saveDocument } from './persist';
import { Canvas } from './Canvas';
import { Layers } from './Layers';
import { AddPanel } from './AddPanel';
import { TokensPanel } from './TokensPanel';
import { Inspector } from './Inspector';
import { handleShortcut } from './shortcuts';
import { IconBtn } from './FloatingBar';

export function Editor({ siteId }: { siteId: string }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading');
  const load = useEditor((s) => s.load);
  const notify = useEditor((s) => s.notify);

  useEffect(() => {
    const r = loadDocument(siteId);
    if (!r) return setStatus('missing');
    load(r.doc);
    setStatus('ready');
    if (r.restored) notify('Rascunho recuperado deste navegador');
  }, [siteId, load, notify]);

  // Salva no navegador meio segundo depois da última mudança.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsub = useEditor.subscribe((s, prev) => {
      if (s.doc === prev.doc || !s.doc) return;
      clearTimeout(timer);
      timer = setTimeout(() => saveDocument(s.doc), 500);
    });
    return () => {
      clearTimeout(timer);
      unsub();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => handleShortcut(e, useEditor.getState);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (status === 'loading') return <div className="editor-empty">Carregando…</div>;
  if (status === 'missing')
    return (
      <div className="editor-empty">
        Site não encontrado. <Link href="/">Voltar</Link>
      </div>
    );
  return <EditorShell />;
}

function EditorShell() {
  const view = useEditor((s) => s.view);
  return (
    <div className={`editor editor--${view}`}>
      <TopBar />
      {view === 'edit' && <LeftPanel />}
      <main className="editor__main">
        <Canvas />
        {view === 'edit' && <Breadcrumb />}
      </main>
      {view === 'edit' && (
        <aside className="editor__right" aria-label="Propriedades">
          <Inspector />
        </aside>
      )}
      <Toast />
    </div>
  );
}

function TopBar() {
  const s = useEditor();
  const [exporting, setExporting] = useState(false);

  const exportHtml = async () => {
    setExporting(true);
    try {
      // Carregado sob demanda: react-dom/server só entra quando alguém exporta.
      const { renderPageToHtml } = await import('@sb/renderer/static');
      const blob = new Blob([renderPageToHtml(s.doc)], { type: 'text/html;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${s.doc.siteId}.html`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) {
      s.notify(`Falha ao exportar: ${(e as Error).message}`, 'error');
    } finally {
      setExporting(false);
    }
  };

  const restore = () => {
    if (!confirm('Descartar as mudanças deste navegador e voltar ao exemplo original?')) return;
    clearDocument(s.doc.siteId);
    const r = loadDocument(s.doc.siteId);
    if (r) s.load(r.doc);
  };

  return (
    <header className="topbar">
      <div className="topbar__left">
        <Link href="/" className="icon-btn" title="Todos os sites" aria-label="Todos os sites">
          <ArrowLeft size={16} />
        </Link>
        <strong className="topbar__name">{s.doc.name}</strong>
      </div>

      <div className="topbar__center">
        <div className="segmented segmented--icons" role="radiogroup" aria-label="Modo">
          <button type="button" className={s.view === 'edit' ? 'is-active' : ''} onClick={() => s.setView('edit')} title="Editar">
            <PencilLine size={14} /> Editar
          </button>
          <button type="button" className={s.view === 'preview' ? 'is-active' : ''} onClick={() => s.setView('preview')} title="Ver como visitante">
            <Eye size={14} /> Ver
          </button>
        </div>
        <div className="segmented segmented--icons" role="radiogroup" aria-label="Tamanho de tela">
          {(
            [
              ['base', Monitor, 'Desktop'],
              ['tablet', Tablet, 'Tablet'],
              ['mobile', Smartphone, 'Celular'],
            ] as const
          ).map(([v, Icon, label]) => (
            <button key={v} type="button" className={s.viewport === v ? 'is-active' : ''} onClick={() => s.setViewport(v)} title={label} aria-label={label}>
              <Icon size={14} />
            </button>
          ))}
        </div>
        <label className={`switch${s.editMode === 'simple' ? ' is-on' : ''}`} title="Modo simples: só os campos editáveis, estrutura travada">
          <input type="checkbox" checked={s.editMode === 'simple'} onChange={(e) => s.setEditMode(e.target.checked ? 'simple' : 'advanced')} />
          <UserRound size={14} /> Modo cliente
        </label>
      </div>

      <div className="topbar__right">
        <IconBtn title="Desfazer (Ctrl/Cmd Z)" disabled={!s.history.past.length} onClick={s.undo}>
          <Undo2 size={16} />
        </IconBtn>
        <IconBtn title="Refazer (Ctrl/Cmd Shift Z)" disabled={!s.history.future.length} onClick={s.redo}>
          <Redo2 size={16} />
        </IconBtn>
        <IconBtn title="Voltar ao exemplo original" onClick={restore}>
          <RotateCcw size={16} />
        </IconBtn>
        <button type="button" className="btn btn--primary" onClick={exportHtml} disabled={exporting}>
          <Download size={14} /> {exporting ? 'Exportando…' : 'Exportar HTML'}
        </button>
      </div>
    </header>
  );
}

const LEFT_TABS: { id: LeftTab; label: string; Icon: typeof LayersIcon }[] = [
  { id: 'layers', label: 'Camadas', Icon: LayersIcon },
  { id: 'add', label: 'Adicionar', Icon: Plus },
  { id: 'tokens', label: 'Tokens', Icon: Palette },
];

function LeftPanel() {
  const tab = useEditor((s) => s.leftTab);
  const setTab = useEditor((s) => s.setLeftTab);
  const simple = useEditor((s) => s.editMode === 'simple');
  const visible = simple ? LEFT_TABS.filter((t) => t.id === 'layers') : LEFT_TABS;
  const current = simple ? 'layers' : tab;

  return (
    <aside className="editor__left" aria-label="Painel lateral">
      <div className="tabs tabs--left" role="tablist">
        {visible.map(({ id, label, Icon }) => (
          <button key={id} type="button" role="tab" aria-selected={current === id} className={current === id ? 'is-active' : ''} onClick={() => setTab(id)}>
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>
      <div className="editor__left-body">
        {current === 'layers' && <Layers />}
        {current === 'add' && <AddPanel />}
        {current === 'tokens' && <TokensPanel />}
      </div>
    </aside>
  );
}

function Breadcrumb() {
  const doc = useEditor((s) => s.doc);
  const selected = useEditor((s) => s.selected);
  const select = useEditor((s) => s.select);
  const hover = useEditor((s) => s.hover);
  if (!selected || !doc.nodes[selected]) return <nav className="breadcrumb muted">Nada selecionado</nav>;
  const path = pathTo(doc, selected);
  return (
    <nav className="breadcrumb" aria-label="Caminho da seleção">
      {path.map((id, i) => {
        const node = doc.nodes[id]!;
        const label = node.type === 'page' ? 'Página' : `${TYPE_LABELS[node.type]}${node.name || node.type === 'text' ? ` · ${displayName(node)}` : ''}`;
        return (
          <span key={id} className="breadcrumb__item">
            {i > 0 && <span className="breadcrumb__sep">›</span>}
            <button type="button" onClick={() => select(node.type === 'page' ? null : id)} onMouseEnter={() => hover(node.type === 'page' ? null : id)} onMouseLeave={() => hover(null)} className={id === selected ? 'is-current' : ''}>
              {label}
            </button>
          </span>
        );
      })}
    </nav>
  );
}

function Toast() {
  const toast = useEditor((s) => s.toast);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!toast) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), toast.kind === 'error' ? 4500 : 2200);
    return () => clearTimeout(t);
  }, [toast]);
  if (!toast || !visible) return null;
  return (
    <div className={`toast toast--${toast.kind}`} role={toast.kind === 'error' ? 'alert' : 'status'}>
      {toast.text}
    </div>
  );
}
