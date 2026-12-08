// Section library: browse ready-made sections in the page's own look, preview them in place,
// flip through with ‹ ›, approve or cancel. Plus "Minha galeria" (sections you saved).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Eye, LayoutTemplate, Trash2, X } from 'lucide-react';
import type { BlockCat } from '../shared/blocks';
import { BLOCK_CATS, BLOCKS, blockHtml, type BlockFill, type BlockLook } from '../shared/blocks';

export interface LibLook {
  look: BlockLook;
  resolved: BlockLook;
  fill: BlockFill;
  fontLinks: string[];
  sectionSelected: boolean;
  sectionCat: BlockCat | null;
  sectionName: string;
  pageCss: string;
}

import type { GalleryItem } from './MyGallery';

/** One previewable option: the markup to put in the page and how to render its thumbnail. */
export interface LibOption {
  key: string;
  name: string;
  html: string; // dressed with the page's variables (goes into the page)
  thumbHtml: string; // dressed with resolved values (for the sandboxed thumbnail)
  thumbHead: string;
}

type Shelf = BlockCat | 'all' | 'gallery';

const VW = 1280;
const VH = 860;

function Thumb({ opt }: { opt: LibOption }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [scale, setScale] = useState(0.25);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setScale(el.clientWidth / VW);
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setVisible(true), { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const doc = `<!doctype html><html><head><meta charset="utf-8">${opt.thumbHead}<style>html,body{margin:0;overflow:hidden}</style></head><body>${opt.thumbHtml}</body></html>`;
  return (
    <div className="lib-thumb" ref={ref} style={{ height: VH * scale }}>
      {visible && <iframe title={opt.name} srcDoc={doc} sandbox="" tabIndex={-1} style={{ width: VW, height: VH, transform: `scale(${scale})` }} />}
    </div>
  );
}

export function buildOptions(shelf: Shelf, look: LibLook, gallery: GalleryItem[]): LibOption[] {
  const fonts = look.fontLinks.map((h) => `<link rel="stylesheet" href="${h}">`).join('');
  if (shelf === 'gallery') {
    return gallery
      .filter((g) => (g.kind || 'section') === 'section' && g.html)
      .map((g) => ({
        key: g.id,
        name: g.name,
        html: g.html!,
        thumbHtml: g.html!,
        // new items carry their own scoped CSS; old ones need this page's CSS to look right
        thumbHead: g.html!.includes('data-esg=') ? '' : look.pageCss,
      }));
  }
  const defs = shelf === 'all' ? BLOCKS : BLOCKS.filter((b) => b.cat === shelf);
  return defs.map((def) => ({
    key: def.id,
    name: def.name,
    html: blockHtml(def, look.look, look.fill),
    thumbHtml: `<div style="background:${look.resolved.bg}">${blockHtml(def, look.resolved, { ...look.fill, hasNav: false })}</div>`,
    thumbHead: fonts,
  }));
}

export function Library({
  look, mode, gallery, onPreview, onDeleteGallery, onClose,
}: {
  look: LibLook | null;
  mode: 'after' | 'replace';
  gallery: GalleryItem[];
  onPreview: (options: LibOption[], index: number) => void;
  onDeleteGallery: (id: string) => void;
  onClose: () => void;
}) {
  const [shelf, setShelf] = useState<Shelf>('all');
  const picked = useRef(false);
  useEffect(() => {
    // open on the shelf that matches the selected section (if we could tell what it is)
    if (look && !picked.current) {
      picked.current = true;
      if (mode === 'replace' && look.sectionCat) setShelf(look.sectionCat);
    }
  }, [look, mode]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const options = useMemo(() => (look ? buildOptions(shelf, look, gallery) : []), [shelf, look, gallery]);

  const shelves: { id: Shelf; label: string; n: number }[] = [
    { id: 'all', label: 'Todas', n: BLOCKS.length },
    ...BLOCK_CATS.map((c) => ({ id: c.id as Shelf, label: c.label, n: BLOCKS.filter((b) => b.cat === c.id).length })),
    { id: 'gallery', label: 'Minha galeria', n: gallery.filter((g) => (g.kind || 'section') === 'section').length },
  ];

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="lib" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-label="Biblioteca de seções">
        <aside className="lib-cats">
          <div className="lib-title">Seções prontas</div>
          {shelves.map((c) => (
            <button key={c.id} className={`${c.id === shelf ? 'on' : ''} ${c.id === 'gallery' ? 'lib-gallery-tab' : ''}`} onClick={() => setShelf(c.id)}>
              {c.label}
              <span>{c.n}</span>
            </button>
          ))}
          <p className="hint lib-credit">Modelos baseados nas plantas de seção do taste-skill (MIT).</p>
        </aside>
        <div className="lib-main">
          <div className="lib-head">
            <p className="hint">
              {mode === 'replace' && look?.sectionName ? (
                <>
                  Trocando <strong>{look.sectionName}</strong>. Clique em <strong>Visualizar</strong> para ver na página; aprova só se gostar.
                </>
              ) : (
                <>Já vêm com as cores, fontes e cantos da sua página. Clique em <strong>Visualizar</strong> para ver na página.</>
              )}
            </p>
            <button className="icon-btn" onClick={onClose} title="Fechar (Esc)"><X size={16} /></button>
          </div>
          {!look ? (
            <p className="empty">Lendo o visual da página…</p>
          ) : shelf === 'gallery' && !options.length ? (
            <div className="lib-empty">
              <LayoutTemplate size={22} />
              <p><strong>Sua galeria está vazia.</strong></p>
              <p className="hint">Selecione uma seção da página e use <strong>Salvar na galeria</strong> no inspetor. Ela aparece aqui para usar em outras páginas.</p>
            </div>
          ) : (
            <div className="lib-grid">
              {options.map((opt, i) => (
                <div key={opt.key} className="lib-card">
                  <button className="lib-pick" onClick={() => onPreview(options, i)} title="Visualizar na página">
                    <Thumb opt={opt} />
                    <span className="lib-view"><Eye size={14} /> Visualizar</span>
                  </button>
                  <div className="lib-card-foot">
                    <span>{opt.name}</span>
                    {shelf === 'gallery' && (
                      <button className="icon-btn" title="Tirar da galeria" onClick={() => onDeleteGallery(opt.key)}>
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Floating bar while a section is being previewed in the page. */
export function PreviewBar({
  options, index, onMove, onApprove, onCancel, onBack,
}: {
  options: LibOption[];
  index: number;
  onMove: (dir: -1 | 1) => void;
  onApprove: () => void;
  onCancel: () => void;
  onBack: () => void;
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft') onMove(-1);
      else if (e.key === 'ArrowRight') onMove(1);
      else if (e.key === 'Enter') onApprove();
      else if (e.key === 'Escape') onCancel();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [onMove, onApprove, onCancel]);
  return (
    <div className="pv-bar" role="dialog" aria-label="Visualizando seção">
      <button className="icon-btn" onClick={() => onMove(-1)} disabled={options.length < 2} title="Anterior (←)"><ChevronLeft size={18} /></button>
      <div className="pv-name">
        <strong>{options[index]?.name}</strong>
        <span>{index + 1} de {options.length}</span>
      </div>
      <button className="icon-btn" onClick={() => onMove(1)} disabled={options.length < 2} title="Próxima (→)"><ChevronRight size={18} /></button>
      <span className="pv-sep" />
      <button className="btn btn-sm" onClick={onBack} title="Voltar para a biblioteca"><LayoutTemplate size={13} /> Biblioteca</button>
      <button className="btn btn-sm" onClick={onCancel} title="Desistir (Esc)"><X size={13} /> Cancelar</button>
      <button className="btn btn-sm btn-primary" onClick={onApprove} title="Fica esta (Enter)"><Check size={13} /> Aprovar</button>
    </div>
  );
}
