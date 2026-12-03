'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SiteRenderer } from '@sb/renderer';
import { compileSite, googleFontsUrl, VIEWPORT_WIDTH } from '@sb/style';
import { commands, deepestSelection, nextSelection } from '@sb/ops';
import type { NodeId } from '@sb/schema';
import { selectableFilter, useEditor } from './store';
import { FloatingBar } from './FloatingBar';
import { handleShortcut } from './shortcuts';

const FRAME_HTML = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style id="site-css"></style><style id="editor-css"></style></head><body><div id="root"></div></body></html>`;

/** CSS que só existe dentro do editor: contêineres vazios visíveis, cursor neutro. */
const EDITOR_CSS = `
.sb-empty { min-height: 72px; outline: 1px dashed rgba(90, 90, 110, .35); outline-offset: -1px; }
body.sb-editing a, body.sb-editing .sb-btn { cursor: default; }
[contenteditable="true"] { outline: none; cursor: text !important; caret-color: currentColor; }
`;

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const nodeFromEvent = (e: Event): NodeId | null => {
  const el = (e.target as Element | null)?.closest?.('[data-node-id]');
  return el?.getAttribute('data-node-id') ?? null;
};

export function Canvas() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setArea({ width: e!.contentRect.width, height: e!.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [tick, setTick] = useState(0);
  const remeasure = useCallback(() => setTick((t) => t + 1), []);

  const doc = useEditor((s) => s.doc);
  const pageId = useEditor((s) => s.pageId);
  const viewport = useEditor((s) => s.viewport);
  const view = useEditor((s) => s.view);
  const selected = useEditor((s) => s.selected);
  const hovered = useEditor((s) => s.hovered);
  const editingText = useEditor((s) => s.editingText);

  // ── Monta o iframe e liga os eventos de seleção
  const onLoad = useCallback(() => {
    const frame = iframeRef.current;
    const fdoc = frame?.contentDocument;
    const win = frame?.contentWindow;
    if (!fdoc || !win) return;
    fdoc.getElementById('editor-css')!.textContent = EDITOR_CSS;
    setRoot(fdoc.getElementById('root'));

    const st = useEditor.getState;

    fdoc.addEventListener('mousemove', (e) => {
      const s = st();
      if (s.view !== 'edit' || s.editingText) return;
      const leaf = nodeFromEvent(e);
      s.hover(leaf ? nextSelection(s.doc, s.selected, leaf, selectableFilter(s)) : null);
    });
    fdoc.addEventListener('mouseleave', () => st().hover(null));

    fdoc.addEventListener(
      'click',
      (e) => {
        const s = st();
        const link = (e.target as Element).closest('a');
        if (s.view === 'preview') {
          // Na prévia, âncoras rolam a página; links externos não saem do editor.
          if (link && !link.getAttribute('href')?.startsWith('#')) e.preventDefault();
          return;
        }
        if (s.editingText && (e.target as Element).closest('[contenteditable="true"]')) return;
        e.preventDefault();
        const leaf = nodeFromEvent(e);
        if (!leaf) return s.select(null);
        s.select(nextSelection(s.doc, s.selected, leaf, selectableFilter(s)));
      },
      true,
    );

    fdoc.addEventListener('dblclick', (e) => {
      const s = st();
      if (s.view !== 'edit') return;
      const leaf = nodeFromEvent(e);
      if (!leaf) return;
      const target = deepestSelection(s.doc, leaf, selectableFilter(s));
      if (!target) return;
      s.select(target);
      const node = s.doc.nodes[target];
      const editableText =
        node && (node.type === 'text' || node.type === 'button') && (s.editMode === 'advanced' || node.slots?.some((sl) => sl.path === (node.type === 'text' ? 'props.content' : 'props.label')));
      if (editableText && !node.locked) s.setEditingText(target);
    });

    fdoc.addEventListener('keydown', (e) => handleShortcut(e, st));
    win.addEventListener('scroll', remeasure, { passive: true });
    new ResizeObserver(remeasure).observe(fdoc.body);
  }, [remeasure]);

  // ── CSS do site e fontes seguem o documento
  useEffect(() => {
    const fdoc = iframeRef.current?.contentDocument;
    const el = fdoc?.getElementById('site-css');
    if (!fdoc || !el || !doc) return;
    el.textContent = compileSite(doc);
    const href = googleFontsUrl(doc.tokens);
    let link = fdoc.getElementById('site-fonts') as HTMLLinkElement | null;
    if (href) {
      if (!link) {
        link = fdoc.createElement('link');
        link.id = 'site-fonts';
        link.rel = 'stylesheet';
        fdoc.head.appendChild(link);
      }
      if (link.href !== href) link.href = href;
    } else link?.remove();
    remeasure();
  }, [doc, root, remeasure]);

  useEffect(() => {
    iframeRef.current?.contentDocument?.body.classList.toggle('sb-editing', view === 'edit');
  }, [view, root]);

  // ── Edição de texto direto no canvas
  useEffect(() => {
    const fdoc = iframeRef.current?.contentDocument;
    if (!editingText || !fdoc) return;
    const el = fdoc.querySelector<HTMLElement>(`[data-node-id="${editingText}"]`);
    const node = useEditor.getState().doc.nodes[editingText];
    if (!el || !node || (node.type !== 'text' && node.type !== 'button')) return;
    const original = node.type === 'text' ? node.props.content : node.props.label;
    const key = node.type === 'text' ? 'content' : 'label';
    let cancelled = false;

    el.setAttribute('contenteditable', 'true');
    el.focus();
    const range = fdoc.createRange();
    range.selectNodeContents(el);
    const sel = fdoc.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);

    const finish = () => {
      el.removeAttribute('contenteditable');
      const value = (el.innerText ?? '').replace(/\n{3,}/g, '\n\n').trimEnd();
      // Devolve o DOM ao estado que o React conhece antes de aplicar a mudança.
      el.textContent = original;
      const s = useEditor.getState();
      if (!cancelled && value !== original) s.dispatch(commands.setProp(editingText, key, value, 'Editar texto'));
      s.setEditingText(null);
    };
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === 'Escape') {
        cancelled = true;
        el.blur();
      } else if (e.key === 'Enter' && (!e.shiftKey || node.type === 'button')) {
        e.preventDefault();
        el.blur();
      }
    };
    el.addEventListener('blur', finish, { once: true });
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('keydown', onKey);
      el.removeEventListener('blur', finish);
      if (el.isContentEditable) {
        el.removeAttribute('contenteditable');
        el.textContent = original;
      }
    };
  }, [editingText]);

  // ── Rola até o nó selecionado quando ele vem das camadas e está fora da tela
  useEffect(() => {
    const el = iframeRef.current?.contentDocument?.querySelector(`[data-node-id="${selected}"]`);
    const win = iframeRef.current?.contentWindow;
    if (!el || !win) return;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > win.innerHeight) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [selected]);

  const measure = (id: NodeId | null): Rect | null => {
    if (!id) return null;
    const el = iframeRef.current?.contentDocument?.querySelector(`[data-node-id="${id}"]`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { top: r.top, left: r.left, width: r.width, height: r.height };
  };

  // Medidas dependem do layout do iframe, que muda depois do render.
  const [rects, setRects] = useState<{ sel: Rect | null; hov: Rect | null }>({ sel: null, hov: null });
  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => setRects({ sel: measure(selected), hov: hovered !== selected ? measure(hovered) : null }));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, hovered, tick, doc, viewport, view, area]);

  if (!doc) return null;

  // O site é desenhado na largura real do aparelho e reduzido para caber.
  // Assim as media queries batem com o aparelho, não com o espaço livre na tela.
  const target = VIEWPORT_WIDTH[viewport];
  const scale = area.width ? Math.min(1, area.width / target) : 1;
  const frameHeight = area.height ? area.height / scale : 800;
  const sc = (r: Rect): Rect => ({ top: r.top * scale, left: r.left * scale, width: r.width * scale, height: r.height * scale });

  return (
    <div className="canvas-area" ref={areaRef}>
      <div className="canvas-frame" style={{ width: target * scale, height: frameHeight * scale }}>
        <div className="canvas-scaler" style={{ width: target, height: frameHeight, transform: `scale(${scale})` }}>
          <iframe ref={iframeRef} title="Prévia do site" srcDoc={FRAME_HTML} onLoad={onLoad} />
        </div>
        {root && createPortal(<SiteRenderer doc={doc} pageId={pageId} mode="editor" />, root)}
        {view === 'edit' && (
          <div className="overlay" aria-hidden="true">
            {rects.hov && <div className="outline outline--hover" style={box(sc(rects.hov))} />}
            {rects.sel && (
              <>
                <div className={`outline outline--selected${editingText ? ' outline--editing' : ''}`} style={box(sc(rects.sel))} />
                {!editingText && <FloatingBar rect={sc(rects.sel)} />}
              </>
            )}
          </div>
        )}
        {scale < 1 && <span className="canvas-zoom">{Math.round(scale * 100)}%</span>}
      </div>
    </div>
  );
}

const box = (r: Rect) => ({ top: r.top, left: r.left, width: r.width, height: r.height });
