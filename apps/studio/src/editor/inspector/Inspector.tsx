// Contextual inspector: shows only what makes sense for the selected kind of element.
import { FxPanel } from './FxPanel';
import type { EffectUse } from '../../fx/effects';
import { useState } from 'react';
import {
  AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignHorizontalSpaceAround, AlignStartHorizontal,
  AlignStartVertical, AlignVerticalSpaceAround, ArrowDown, ArrowUp, BookmarkPlus, ClipboardCopy, ClipboardPaste, Copy, EyeOff,
  LayoutTemplate, Lock, LockOpen, Sparkles, Trash2, WandSparkles,
} from 'lucide-react';
import type { AlignHow, ElementInfo, StylePhase } from '../../shared/protocol';
import type { IconPick } from '../IconPicker';
import type { ClipCfg, EdgeCfg, FadeCfg } from '../../shared/shapes';
import { BlendPanel, CutPanel, EdgesPanel, type SetBlend } from './DecorPanels';
import { MotionPanel } from './MotionPanel';
import type { Motion } from '../../fx/motion';
import type { Apply, Swatch } from '../fields';
import { ScrollArea } from '../ScrollArea';
import { AdvancedPanel, IconPanel, ImagePanel, LinkPanel } from './ContentPanels';
import { ChildrenPanel, PositionPanel, SizePanel, SpacingPanel, TransformPanel } from './LayoutPanels';
import { BackgroundPanel, BorderPanel, CornersPanel, EffectsPanel, ShadowPanel, TypographyPanel } from './StylePanels';

type Tab = 'style' | 'layout' | 'motion' | 'fx';

export interface InspectorProps {
  info: ElementInfo;
  apply: Apply;
  swatches: Swatch[];
  fonts: string[];
  ensureFont: (f: string) => void;
  setAttr: (name: string, value: string | null) => void;
  setCssText: (css: string) => void;
  setClip: (clip: ClipCfg | null, fade: FadeCfg | null, phase: StylePhase, scope?: 'all' | 'bg') => void;
  setEdge: (edge: 'top' | 'bottom', cfg: EdgeCfg | null, phase: StylePhase) => void;
  setBlend: SetBlend;
  setMotion: (m: Motion | null) => void;
  setEffects: (e: EffectUse[]) => void;
  playMotion: () => void;
  action: (
    a: 'duplicate' | 'delete' | 'up' | 'down' | 'hide' | 'copyStyle' | 'pasteStyle' | 'ai' | 'swapSection' | 'saveGallery' | 'lock' | 'copyFx' | 'pasteFx' | 'saveStyle'
  ) => void;
  align: (how: AlignHow) => void;
  replaceIcon: (p: IconPick) => void;
  triggerPanel?: React.ReactNode;
  selectId: (id: string) => void;
}

const KIND_HINT: Record<string, string> = {
  body: 'Fundo e texto padrão da página inteira.',
  section: 'Faixa da página. Clique de novo dentro para chegar nos cards e textos.',
  container: 'Bloco/card: mexa no visual sem tocar no texto. Clique de novo dentro para editar o que está nele.',
  text: 'Clique duas vezes no texto para escrever.',
  button: 'Clique duas vezes para mudar o texto do botão.',
  image: 'Troque a foto, recorte e arredonde.',
  icon: 'Mude cor, tamanho e traço.',
  media: 'Vídeo ou incorporação.',
};

export function Inspector(p: InspectorProps) {
  const { info } = p;
  const [tab, setTab] = useState<Tab>('style');
  const k = info.kind;
  const panel = { info, apply: p.apply, swatches: p.swatches };
  const isBoxy = k === 'section' || k === 'container' || k === 'button' || k === 'body' || k === 'media';
  const hasText = k === 'text' || k === 'button' || k === 'body';

  return (
    <div className="inspector">
      <div className="ins-crumbs">
        {info.path.slice(-4).map((c, i, arr) => (
          <button key={c.id} className={i === arr.length - 1 ? 'cur' : ''} onClick={() => p.selectId(c.id)} title={c.label}>
            {c.label.split(' · ')[0]}
          </button>
        ))}
      </div>
      <div className="ins-head">
        <div>
          <div className="ins-title">{info.multi ? `${info.multi.count} elementos` : info.label}</div>
          {!info.multi && <div className="ins-hint">{KIND_HINT[k]}</div>}
        </div>
        {k !== 'body' && (
          <button className="ins-ai" title="Pedir para a IA: só para o que o editor não faz sozinho" onClick={() => p.action('ai')}>
            <Sparkles size={13} /> IA
          </button>
        )}
      </div>
      {info.multi && (
        <div className="ins-multi">
          <div className="ins-multi-t">
            <strong>{info.multi.count} selecionados.</strong> O que você mudar aqui (estilo, efeito, movimento) vale para todos.
          </div>
          <div className="ins-multi-row" aria-label="Alinhar">
            <button title="Alinhar à esquerda" onClick={() => p.align('left')}><AlignStartVertical size={14} /></button>
            <button title="Centralizar na horizontal" onClick={() => p.align('hcenter')}><AlignCenterVertical size={14} /></button>
            <button title="Alinhar à direita" onClick={() => p.align('right')}><AlignEndVertical size={14} /></button>
            <button title="Alinhar em cima" onClick={() => p.align('top')}><AlignStartHorizontal size={14} /></button>
            <button title="Centralizar na vertical" onClick={() => p.align('vcenter')}><AlignCenterHorizontal size={14} /></button>
            <button title="Alinhar embaixo" onClick={() => p.align('bottom')}><AlignEndHorizontal size={14} /></button>
            <button title="Mesmo espaço na horizontal" disabled={info.multi.count < 3} onClick={() => p.align('hspace')}><AlignHorizontalSpaceAround size={14} /></button>
            <button title="Mesmo espaço na vertical" disabled={info.multi.count < 3} onClick={() => p.align('vspace')}><AlignVerticalSpaceAround size={14} /></button>
          </div>
        </div>
      )}
      {k !== 'body' && (
        <div className="ins-actions">
          <button
            title={
              info.lockAll
                ? info.lockedBy
                  ? `Travado junto com “${info.lockedBy}”`
                  : 'Destravar (⌘⇧L)'
                : k === 'section'
                  ? 'Só o fundo está travado. Clique para travar a seção inteira (⌘⇧L)'
                  : 'Travar com tudo o que está dentro (⌘⇧L)'
            }
            className={info.lockAll ? 'is-locked' : ''}
            onClick={() => p.action('lock')}
          >
            {info.lockAll ? <Lock size={14} /> : <LockOpen size={14} />}
          </button>
          {!info.multi && <button title="Subir" onClick={() => p.action('up')}><ArrowUp size={14} /></button>}
          {!info.multi && <button title="Descer" onClick={() => p.action('down')}><ArrowDown size={14} /></button>}
          <button title="Duplicar (⌘D)" onClick={() => p.action('duplicate')}><Copy size={14} /></button>
          <button title="Copiar estilo (⌘⌥C)" onClick={() => p.action('copyStyle')}><ClipboardCopy size={14} /></button>
          <button title="Colar estilo (⌘⌥V)" onClick={() => p.action('pasteStyle')}><ClipboardPaste size={14} /></button>
          <button title="Copiar efeitos + movimento + recorte (⌘⇧C)" onClick={() => p.action('copyFx')}><WandSparkles size={14} /></button>
          <button title="Colar efeitos em todos os selecionados (⌘⇧V)" onClick={() => p.action('pasteFx')} className="fx-paste"><WandSparkles size={14} /><ClipboardPaste size={10} /></button>
          {!info.multi && <button title="Ocultar" onClick={() => p.action('hide')}><EyeOff size={14} /></button>}
          <button title="Apagar (Delete)" className="danger" onClick={() => p.action('delete')}><Trash2 size={14} /></button>
        </div>
      )}
      {k !== 'body' && (
        <div className="ins-section-actions">
          {k === 'section' && !info.multi && (
            <button className="btn btn-sm" onClick={() => p.action('swapSection')} title="Trocar por uma seção pronta (ou clique duas vezes no fundo da seção)">
              <LayoutTemplate size={13} /> Trocar seção
            </button>
          )}
          <button className="btn btn-sm" onClick={() => p.action('saveGallery')} title="Guardar para usar em outras páginas (vai o CSS, as fontes e os efeitos)">
            <BookmarkPlus size={13} /> Salvar na galeria
          </button>
          {!info.multi && (
            <button className="btn btn-sm" onClick={() => p.action('saveStyle')} title="Guardar só o visual + efeitos, para aplicar em outros">
              <WandSparkles size={13} /> Salvar estilo
            </button>
          )}
        </div>
      )}
      <div className="ins-tabs">
        <button className={tab === 'style' ? 'on' : ''} onClick={() => setTab('style')}>Estilo</button>
        <button className={tab === 'layout' ? 'on' : ''} onClick={() => setTab('layout')}>Layout</button>
        {k !== 'body' && (
          <button className={tab === 'motion' ? 'on' : ''} onClick={() => setTab('motion')}>
            Movimento{info.motion ? ' •' : ''}
          </button>
        )}
        <button className={tab === 'fx' ? 'on' : ''} onClick={() => setTab('fx')}>
          Efeitos{info.effects?.length ? ' •' : ''}
        </button>
      </div>
      <ScrollArea className="ins-scroll" key={info.id + tab}>
        {tab === 'style' && (
          <>
            {k === 'image' && <ImagePanel info={info} apply={p.apply} setAttr={p.setAttr} />}
            {k === 'icon' && <IconPanel info={info} apply={p.apply} setAttr={p.setAttr} swatches={p.swatches} onReplace={p.replaceIcon} />}
            {(info.tag === 'a' || k === 'button') && info.href !== undefined && <LinkPanel info={info} setAttr={p.setAttr} />}
            {hasText && <TypographyPanel {...panel} fonts={p.fonts} ensureFont={p.ensureFont} />}
            {(isBoxy || k === 'image' || k === 'text') && <BackgroundPanel {...panel} title={k === 'body' ? 'Fundo da página' : 'Fundo'} />}
            {k === 'section' && <BlendPanel info={info} setBlend={p.setBlend} swatches={p.swatches} />}
            {k === 'section' && <EdgesPanel info={info} setEdge={p.setEdge} swatches={p.swatches} />}
            {k !== 'body' && <CornersPanel {...panel} />}
            {k !== 'body' && <BorderPanel {...panel} />}
            {k !== 'body' && k !== 'text' && <ShadowPanel {...panel} />}
            {k !== 'body' && <CutPanel info={info} setClip={p.setClip} />}
            <EffectsPanel {...panel} />
          </>
        )}
        {tab === 'fx' && k !== 'body' && p.triggerPanel}
        {tab === 'fx' && <FxPanel info={info} setEffects={p.setEffects} play={p.playMotion} swatches={p.swatches} apply={p.apply} />}
        {tab === 'motion' && k !== 'body' && <MotionPanel info={info} setMotion={p.setMotion} play={p.playMotion} />}
        {tab === 'layout' && (
          <>
            {k !== 'body' && <SizePanel {...panel} />}
            <SpacingPanel {...panel} />
            {(k === 'section' || k === 'container' || k === 'body' || k === 'button') && <ChildrenPanel {...panel} />}
            {k !== 'body' && <PositionPanel {...panel} />}
            {k !== 'body' && <TransformPanel {...panel} />}
            <AdvancedPanel info={info} setAttr={p.setAttr} setCssText={p.setCssText} />
          </>
        )}
      </ScrollArea>
    </div>
  );
}
