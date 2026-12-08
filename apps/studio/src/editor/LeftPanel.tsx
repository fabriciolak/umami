// Left panel: Camadas (layer tree), Adicionar (elements), Site (global colors & fonts).
import { useEffect, useState } from 'react';
import { IconPicker } from './IconPicker';
import {
  Box, ChevronRight, Circle, Eye, EyeOff, Lock, Heading, Image as ImageIcon, LayoutTemplate, Layers, Minus, MousePointerClick, MoveVertical,
  Palette, Plus, RectangleHorizontal, Square, Star, Type,
} from 'lucide-react';
import type { ElementKind, InsertKind, PageToken, TreeNode } from '../shared/protocol';
import { ColorField, Select, type Swatch } from './fields';
import { ScrollArea } from './ScrollArea';
import { DECOR_SHAPES, type DecorShape } from '../shared/shapes';
import { ThemePicker } from './Themes';
import type { ThemeApply } from '../shared/protocol';

export type LeftTab = 'layers' | 'add' | 'site';

const KIND_ICON: Record<ElementKind, typeof Box> = {
  body: Layers, section: RectangleHorizontal, container: Square, text: Type, button: MousePointerClick, image: ImageIcon, icon: Star, media: Box,
};

function LayerRow({
  node, depth, selectedId, openIds, toggle, onSelect, onHover, onHide, onSwap, ext,
}: {
  node: TreeNode; depth: number; selectedId: string | null; openIds: Set<string>;
  toggle: (id: string) => void; onSelect: (id: string, add?: boolean) => void; onHover: (id: string | null) => void; onHide: (id: string) => void;
  onSwap: (id: string) => void;
  ext: { multi: Set<string>; onLock: (id: string) => void };
}) {
  const Icon = KIND_ICON[node.kind];
  const open = openIds.has(node.id);
  return (
    <>
      <div
        className={`layer ${selectedId === node.id || ext.multi.has(node.id) ? 'on' : ''} ${node.hidden ? 'is-hidden' : ''}`}
        style={{ paddingLeft: 6 + depth * 12 }}
        onClick={(e) => onSelect(node.id, e.shiftKey || e.metaKey || e.ctrlKey)}
        onMouseEnter={() => onHover(node.id)}
        onMouseLeave={() => onHover(null)}
        ref={(el) => {
          if (el && selectedId === node.id) el.scrollIntoView({ block: 'nearest' });
        }}
      >
        <button
          className="layer-caret"
          style={{ visibility: node.children.length ? 'visible' : 'hidden', transform: open ? 'rotate(90deg)' : 'none' }}
          onClick={(e) => {
            e.stopPropagation();
            toggle(node.id);
          }}
        >
          <ChevronRight size={12} />
        </button>
        <Icon size={13} className="layer-icon" />
        <span className="layer-label">{node.label}</span>
        {node.kind === 'section' && (
          <button
            className="layer-eye layer-swap"
            title="Trocar por uma seção pronta"
            onClick={(e) => {
              e.stopPropagation();
              onSwap(node.id);
            }}
          >
            <LayoutTemplate size={12} />
          </button>
        )}
        {node.kind !== 'body' && (
          <button
            className={`layer-eye layer-lock ${node.locked ? 'is-on' : ''}`}
            title={node.locked ? 'Travado (clique para soltar)' : 'Travar no lugar'}
            onClick={(e) => {
              e.stopPropagation();
              ext.onLock(node.id);
            }}
          >
            <Lock size={11} />
          </button>
        )}
        {node.kind !== 'body' && (
          <button
            className="layer-eye"
            title={node.hidden ? 'Mostrar' : 'Ocultar'}
            onClick={(e) => {
              e.stopPropagation();
              onHide(node.id);
            }}
          >
            {node.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
          </button>
        )}
      </div>
      {open && node.children.map((c) => <LayerRow key={c.id} node={c} depth={depth + 1} selectedId={selectedId} openIds={openIds} toggle={toggle} onSelect={onSelect} onHover={onHover} onHide={onHide} onSwap={onSwap} ext={ext} />)}
    </>
  );
}

function findPath(node: TreeNode, id: string, acc: string[] = []): string[] | null {
  if (node.id === id) return acc;
  for (const c of node.children) {
    const r = findPath(c, id, [...acc, node.id]);
    if (r) return r;
  }
  return null;
}

const ADD_ITEMS: { item: InsertKind; label: string; icon: typeof Box }[] = [
  { item: { kind: 'section' }, label: 'Seção', icon: RectangleHorizontal },
  { item: { kind: 'container' }, label: 'Card', icon: Square },
  { item: { kind: 'heading' }, label: 'Título', icon: Heading },
  { item: { kind: 'text' }, label: 'Texto', icon: Type },
  { item: { kind: 'button' }, label: 'Botão', icon: MousePointerClick },
  { item: { kind: 'image' }, label: 'Imagem', icon: ImageIcon },
  { item: { kind: 'shape-rect' }, label: 'Retângulo', icon: Box },
  { item: { kind: 'shape-circle' }, label: 'Círculo', icon: Circle },
  { item: { kind: 'spacer' }, label: 'Espaço', icon: MoveVertical },
  { item: { kind: 'divider' }, label: 'Divisor', icon: Minus },
];


export function LeftPanel({
  tab, setTab, tree, selectedId, tokens, swatches, onSelect, onHover, onHide, onLock, multiIds, onInsert, onToken, ensureFont, onInsertShape, onOpenLibrary, onSwapSection, onTheme, galleryPanel, sitePanel,
}: {
  tab: LeftTab; setTab: (t: LeftTab) => void; tree: TreeNode | null; selectedId: string | null; tokens: PageToken[]; swatches: Swatch[];
  onSelect: (id: string, add?: boolean) => void; onHover: (id: string | null) => void; onHide: (id: string) => void; onInsert: (i: InsertKind) => void;
  onLock: (id: string) => void; multiIds: string[] | null;
  onToken: (name: string, value: string, phase: 'preview' | 'commit') => void; ensureFont: (f: string) => void;
  onInsertShape: (s: DecorShape) => void;
  onOpenLibrary: () => void;
  onSwapSection: (id: string) => void;
  onTheme: (m: ThemeApply) => void;
  galleryPanel?: React.ReactNode;
  sitePanel?: React.ReactNode;
}) {
  // only the root, the path to the selection and what you opened by hand stay open
  const [manual, setManual] = useState<Set<string>>(new Set());
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const auto = new Set<string>();
  if (tree) {
    auto.add(tree.id);
    if (selectedId) findPath(tree, selectedId)?.forEach((id) => auto.add(id));
  }
  const openIds = new Set([...auto, ...manual].filter((id) => !closed.has(id) || manual.has(id)));
  useEffect(() => setClosed(new Set()), [selectedId]);
  const toggle = (id: string) => {
    if (openIds.has(id)) {
      setManual((s) => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
      setClosed((s) => new Set(s).add(id));
    } else {
      setManual((s) => new Set(s).add(id));
      setClosed((s) => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
    }
  };

  const colors = tokens.filter((t) => t.kind === 'color');
  const fonts = tokens.filter((t) => t.kind === 'font');

  return (
    <aside className="left">
      <div className="tabs">
        <button className={tab === 'layers' ? 'on' : ''} onClick={() => setTab('layers')}><Layers size={14} /> Camadas</button>
        <button className={tab === 'add' ? 'on' : ''} onClick={() => setTab('add')}><Plus size={14} /> Adicionar</button>
        <button className={tab === 'site' ? 'on' : ''} onClick={() => setTab('site')}><Palette size={14} /> Site</button>
      </div>
      <ScrollArea className="left-body">
        {tab === 'layers' &&
          (tree ? (
            <div className="layers">
              <LayerRow node={tree} depth={0} selectedId={selectedId} openIds={openIds} toggle={toggle} onSelect={onSelect} onHover={onHover} onHide={onHide} onSwap={onSwapSection} ext={{ multi: new Set(multiIds || []), onLock }} />
            </div>
          ) : (
            <p className="empty">Carregando a página…</p>
          ))}
        {tab === 'add' && (
          <>
            <button className="lib-open" onClick={onOpenLibrary}>
              <strong>Seções prontas</strong>
              <span>Hero, recursos, preços, perguntas, rodapé… já com a cara da sua página</span>
            </button>
            <p className="hint">Entra dentro do bloco selecionado (ou logo depois dele) e já vem com as cores, cantos e botões da sua página.</p>
            {galleryPanel}
            <div className="add-grid">
              {ADD_ITEMS.map((a) => (
                <button key={a.label} onClick={() => onInsert(a.item)}>
                  <a.icon size={18} />
                  {a.label}
                </button>
              ))}
            </div>
            <div className="panel-title">Formas decorativas</div>
            <p className="hint">Entram atrás do conteúdo da seção ou do card selecionado. Arraste, estique e gire como qualquer elemento.</p>
            <div className="shape-grid">
              {DECOR_SHAPES.map((s) => (
                <button key={s.id} onClick={() => onInsertShape(s.id)} title={s.label}>
                  <span className={`shape-demo sd-${s.id}`} />
                  {s.label}
                </button>
              ))}
            </div>
            <div className="panel-title">Ícones</div>
            <IconPicker hint="Clique para colocar na página. Para trocar um ícone que já está lá, selecione ele e use Trocar ícone." onPick={(p) => onInsert({ kind: 'icon', icon: p.inner, viewBox: p.viewBox, mode: p.mode })} />
          </>
        )}
        {tab === 'site' && (
          <>
            <ThemePicker send={onTheme} />
            {sitePanel}
            <div className="panel-title">Cores da página</div>
            <p className="hint">Ajuste fino: as variáveis de cor e fonte que a página já tem. Mudou aqui, muda na página inteira.</p>
            {colors.length === 0 && <p className="empty">A página não usa variáveis de cor no :root.</p>}
            {colors.map((t) => (
              <div className="token-row" key={t.name}>
                <span className="mono token-name" title={t.name}>{t.name.replace(/^--/, '')}</span>
                <ColorField value={t.value} swatches={swatches} allowNone={false} onPreview={(c) => onToken(t.name, c, 'preview')} onCommit={(c) => onToken(t.name, c, 'commit')} />
              </div>
            ))}
            <div className="panel-title">Fontes da página</div>
            {fonts.length === 0 && <p className="empty">Sem variáveis de fonte no :root.</p>}
            {fonts.map((t) => {
              const first = t.value.split(',')[0].replace(/["']/g, '').trim();
              return (
                <div className="token-row" key={t.name}>
                  <span className="mono token-name">{t.name.replace(/^--/, '')}</span>
                  <Select
                    value={first}
                    onChange={(f) => {
                      ensureFont(f);
                      onToken(t.name, `"${f}", ${t.value.split(',').slice(1).join(',').trim() || 'sans-serif'}`, 'commit');
                    }}
                    options={['Inter', 'Plus Jakarta Sans', 'DM Sans', 'Manrope', 'Outfit', 'Sora', 'Space Grotesk', 'Poppins', 'Montserrat', 'Figtree', 'Instrument Sans', 'Bricolage Grotesque', 'Playfair Display', 'Fraunces', 'Instrument Serif', 'DM Serif Display', 'Lora', 'JetBrains Mono'].map((f) => ({ value: f, label: f }))}
                  />
                </div>
              );
            })}
          </>
        )}
      </ScrollArea>
    </aside>
  );
}
