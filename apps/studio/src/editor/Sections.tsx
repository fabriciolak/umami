// Painel da esquerda quando nada está selecionado: a página, as seções dela e "Adicionar seção".
// Também tem a árvore de camadas e o menu de elementos básicos (estrutura, texto, mídia, formulário).
import { useEffect, useRef, useState } from 'react';
import {
  Box, ChevronRight, Columns2, Columns3, Eye, EyeOff, FormInput, GripVertical, Grid3x3, Heading, Image as ImageIcon, Layers, LayoutPanelTop,
  Link2, List, ListChecks, Minus, MousePointerClick, MoveVertical, PanelTop, Plus, Quote, Rows3, Square, SquareDashed, StretchHorizontal,
  TextCursorInput, Type, Video, X,
} from 'lucide-react';
import type { ElementKind, InsertKind, TreeNode } from '../shared/protocol';
import { ScrollArea } from './ScrollArea';

type Ic = typeof Box;
const KIND_ICON: Record<ElementKind, Ic> = {
  body: Layers, section: PanelTop, container: Square, text: Type, button: MousePointerClick, image: ImageIcon, icon: Box, media: Video,
};

/** As seções de primeiro nível: filhos do body, entrando no <main> e em wrappers que só juntam seções. */
export function sectionsOf(tree: TreeNode | null): TreeNode[] {
  if (!tree) return [];
  const out: TreeNode[] = [];
  for (const c of tree.children) {
    const secoes = c.children.filter((k) => k.kind === 'section').length;
    // um <main> ou wrapper que só junta seções: mostra as seções de dentro
    const soJunta = secoes > 1 && (c.kind !== 'section' || secoes === c.children.length);
    if (soJunta) out.push(...c.children);
    else out.push(c);
  }
  return out;
}

export const rotulo = (n: { label: string }) => n.label.replace(/^Seção pronta · /, '').replace(/^Seção · /, '') || 'Seção';

// ── Menus de inserir ──
export const SECOES: { item: InsertKind; nome: string; desc: string; icon: Ic }[] = [
  { item: { kind: 'section' }, nome: 'Seção com título', desc: 'Título e texto centralizados num container', icon: LayoutPanelTop },
  { item: { kind: 'section-cols2' }, nome: 'Duas colunas', desc: 'Lado a lado, empilha no celular', icon: Columns2 },
  { item: { kind: 'section-cols3' }, nome: 'Três colunas', desc: 'Grade de três itens', icon: Columns3 },
  { item: { kind: 'section-empty' }, nome: 'Seção vazia', desc: 'Só o espaço, você monta dentro', icon: SquareDashed },
];

export const ELEMENTOS: { grupo: string; itens: { item: InsertKind; nome: string; icon: Ic }[] }[] = [
  {
    grupo: 'Estrutura',
    itens: [
      { item: { kind: 'box' }, nome: 'Bloco', icon: Square },
      { item: { kind: 'stack' }, nome: 'Pilha', icon: Rows3 },
      { item: { kind: 'row' }, nome: 'Linha', icon: StretchHorizontal },
      { item: { kind: 'grid' }, nome: 'Grade', icon: Grid3x3 },
      { item: { kind: 'container' }, nome: 'Card', icon: PanelTop },
      { item: { kind: 'spacer' }, nome: 'Espaço', icon: MoveVertical },
      { item: { kind: 'divider' }, nome: 'Divisor', icon: Minus },
    ],
  },
  {
    grupo: 'Texto',
    itens: [
      { item: { kind: 'heading' }, nome: 'Título', icon: Heading },
      { item: { kind: 'text' }, nome: 'Parágrafo', icon: Type },
      { item: { kind: 'link' }, nome: 'Link', icon: Link2 },
      { item: { kind: 'button' }, nome: 'Botão', icon: MousePointerClick },
      { item: { kind: 'list' }, nome: 'Lista', icon: List },
      { item: { kind: 'quote' }, nome: 'Citação', icon: Quote },
    ],
  },
  {
    grupo: 'Mídia',
    itens: [
      { item: { kind: 'image' }, nome: 'Imagem', icon: ImageIcon },
      { item: { kind: 'video' }, nome: 'Vídeo', icon: Video },
    ],
  },
  {
    grupo: 'Formulário',
    itens: [
      { item: { kind: 'form' }, nome: 'Formulário', icon: FormInput },
      { item: { kind: 'input' }, nome: 'Campo', icon: TextCursorInput },
      { item: { kind: 'textarea' }, nome: 'Texto longo', icon: Type },
      { item: { kind: 'checkbox' }, nome: 'Caixa de marcar', icon: ListChecks },
      { item: { kind: 'select' }, nome: 'Lista de opções', icon: ChevronRight },
    ],
  },
];

function useFecharFora(aberto: boolean, fechar: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const down = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && fechar();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && fechar();
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('keydown', key);
    };
  }, [aberto, fechar]);
  return ref;
}

export function MenuElementos({ onInsert, fechar }: { onInsert: (i: InsertKind) => void; fechar: () => void }) {
  const ref = useFecharFora(true, fechar);
  return (
    <div className="ed-pop ed-add" ref={ref} role="dialog" aria-label="Adicionar elemento">
      <div className="ed-pop-head">
        <strong>Adicionar elemento</strong>
        <button className="ed-icon" aria-label="Fechar" onClick={fechar}><X size={14} /></button>
      </div>
      <p className="ed-pop-hint">Entra dentro do que está selecionado, ou logo depois dele.</p>
      {ELEMENTOS.map((g) => (
        <div key={g.grupo} className="ed-add-group">
          <div className="ed-label">{g.grupo}</div>
          <div className="ed-add-grid">
            {g.itens.map((it) => (
              <button key={it.nome} onClick={() => (onInsert(it.item), fechar())}>
                <it.icon size={17} />
                <span>{it.nome}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function MenuSecoes({ onInsert, fechar }: { onInsert: (i: InsertKind) => void; fechar: () => void }) {
  const ref = useFecharFora(true, fechar);
  return (
    <div className="ed-pop ed-secmenu" ref={ref} role="menu" aria-label="Adicionar seção">
      {SECOES.map((s) => (
        <button key={s.nome} role="menuitem" onClick={() => (onInsert(s.item), fechar())}>
          <s.icon size={16} />
          <span>
            <strong>{s.nome}</strong>
            <small>{s.desc}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

// ── Camadas ──
function Camada({ node, depth, sel, abertos, alternar, onSelect, onHover, onHide }: {
  node: TreeNode; depth: number; sel: string | null; abertos: Set<string>; alternar: (id: string) => void;
  onSelect: (id: string) => void; onHover: (id: string | null) => void; onHide: (id: string) => void;
}) {
  const Icon = KIND_ICON[node.kind];
  const aberto = abertos.has(node.id);
  return (
    <>
      <div
        className={`ed-layer ${sel === node.id ? 'on' : ''} ${node.hidden ? 'is-hidden' : ''}`}
        style={{ paddingLeft: 4 + depth * 12 }}
        onClick={() => onSelect(node.id)}
        onMouseEnter={() => onHover(node.id)}
        onMouseLeave={() => onHover(null)}
      >
        <button
          className="ed-caret"
          aria-label={aberto ? 'Fechar' : 'Abrir'}
          style={{ visibility: node.children.length ? 'visible' : 'hidden', transform: aberto ? 'rotate(90deg)' : 'none' }}
          onClick={(e) => (e.stopPropagation(), alternar(node.id))}
        >
          <ChevronRight size={12} />
        </button>
        <Icon size={13} className="ed-row-icon" />
        <span className="ed-row-label">{node.kind === 'section' ? rotulo(node) : node.label}</span>
        {node.kind !== 'body' && (
          <button className="ed-row-act" title={node.hidden ? 'Mostrar' : 'Ocultar'} aria-label={node.hidden ? 'Mostrar' : 'Ocultar'} onClick={(e) => (e.stopPropagation(), onHide(node.id))}>
            {node.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
          </button>
        )}
      </div>
      {aberto && node.children.map((c) => <Camada key={c.id} node={c} depth={depth + 1} sel={sel} abertos={abertos} alternar={alternar} onSelect={onSelect} onHover={onHover} onHide={onHide} />)}
    </>
  );
}

// ── Painel ──
export function Sections({
  pagina, caminho, tree, onSelect, onHover, onHide, onMove, onInsert, camadas, setCamadas,
}: {
  pagina: string;
  caminho: string;
  tree: TreeNode | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onHide: (id: string) => void;
  onMove: (id: string, by: number) => void;
  onInsert: (i: InsertKind) => void;
  camadas: boolean;
  setCamadas: (v: boolean) => void;
}) {
  const [menuSecao, setMenuSecao] = useState(false);
  const [menuEl, setMenuEl] = useState(false);
  const [arrasto, setArrasto] = useState<{ de: number; para: number } | null>(null);
  const [abertos, setAbertos] = useState<Set<string>>(new Set());
  const secoes = sectionsOf(tree);

  return (
    <div className="ed-sections">
      <div className="ed-panel-head">
        <div className="ed-panel-title">
          <strong>{pagina}</strong>
          <span>{caminho}</span>
        </div>
        <button className={`ed-icon ${camadas ? 'on' : ''}`} title="Camadas: a árvore completa da página" aria-label="Camadas" aria-pressed={camadas} onClick={() => setCamadas(!camadas)}>
          <Layers size={15} />
        </button>
        <div className="ed-rel">
          <button className={`ed-icon ${menuEl ? 'on' : ''}`} title="Adicionar elemento" aria-label="Adicionar elemento" onClick={() => setMenuEl((o) => !o)}>
            <Plus size={16} />
          </button>
          {menuEl && <MenuElementos onInsert={onInsert} fechar={() => setMenuEl(false)} />}
        </div>
      </div>

      <ScrollArea className="ed-sections-body">
        {!tree && <p className="ed-empty">Carregando a página…</p>}
        {tree && camadas && (
          <div className="ed-layers">
            <Camada
              node={tree}
              depth={0}
              sel={null}
              abertos={new Set([tree.id, ...abertos])}
              alternar={(id) => setAbertos((s) => {
                const n = new Set(s);
                n.has(id) ? n.delete(id) : n.add(id);
                return n;
              })}
              onSelect={onSelect}
              onHover={onHover}
              onHide={onHide}
            />
          </div>
        )}
        {tree && !camadas && (
          <>
            {secoes.length === 0 && <p className="ed-empty">A página ainda não tem seções.</p>}
            <ul className="ed-seclist" onDragOver={(e) => e.preventDefault()}>
              {secoes.map((s, i) => {
                const Icon = KIND_ICON[s.kind];
                const alvo = arrasto && arrasto.para === i && arrasto.de !== i;
                return (
                  <li
                    key={s.id}
                    className={`ed-sec ${s.hidden ? 'is-hidden' : ''} ${arrasto?.de === i ? 'dragging' : ''} ${alvo ? (arrasto!.de < i ? 'drop-after' : 'drop-before') : ''}`}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', s.id);
                      setArrasto({ de: i, para: i });
                    }}
                    onDragEnter={() => setArrasto((a) => (a ? { ...a, para: i } : a))}
                    onDragEnd={() => setArrasto(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (arrasto && arrasto.de !== i) onMove(secoes[arrasto.de].id, i - arrasto.de);
                      setArrasto(null);
                    }}
                    onClick={() => onSelect(s.id)}
                    onMouseEnter={() => onHover(s.id)}
                    onMouseLeave={() => onHover(null)}
                  >
                    <GripVertical size={14} className="ed-grip" aria-hidden />
                    <Icon size={15} className="ed-row-icon" />
                    <span className="ed-row-label">{rotulo(s)}</span>
                    <button
                      className="ed-row-act"
                      title={s.hidden ? 'Mostrar' : 'Ocultar'}
                      aria-label={s.hidden ? `Mostrar ${rotulo(s)}` : `Ocultar ${rotulo(s)}`}
                      onClick={(e) => (e.stopPropagation(), onHide(s.id))}
                    >
                      {s.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="ed-rel">
              <button className="ed-addsec" onClick={() => setMenuSecao((o) => !o)} aria-expanded={menuSecao}>
                <Plus size={15} /> Adicionar seção
              </button>
              {menuSecao && <MenuSecoes onInsert={onInsert} fechar={() => setMenuSecao(false)} />}
            </div>
          </>
        )}
      </ScrollArea>
    </div>
  );
}
