// Propriedades do elemento selecionado, no painel da esquerda (como o Site Editor do deco).
// Só o básico de um construtor visual: conteúdo, layout, espaço, tamanho, texto, fundo, borda e efeitos.
import { ArrowDown, ArrowLeft, ArrowUp, Copy, EyeOff, Sparkles, Trash2 } from 'lucide-react';
import type { ElementInfo } from '../shared/protocol';
import type { Apply, Swatch } from './fields';
import { ScrollArea } from './ScrollArea';
import { AdvancedPanel, IconPanel, ImagePanel, LinkPanel } from './inspector/ContentPanels';
import { ChildrenPanel, PositionPanel, SizePanel, SpacingPanel } from './inspector/LayoutPanels';
import { BackgroundPanel, BorderPanel, CornersPanel, EffectsPanel, ShadowPanel, TypographyPanel } from './inspector/StylePanels';

export type PropAction = 'duplicate' | 'delete' | 'up' | 'down' | 'hide' | 'ai';

export function Props({
  info, apply, swatches, fonts, ensureFont, setAttr, setCssText, action, onBack,
}: {
  info: ElementInfo;
  apply: Apply;
  swatches: Swatch[];
  fonts: string[];
  ensureFont: (f: string) => void;
  setAttr: (name: string, value: string | null) => void;
  setCssText: (css: string) => void;
  action: (a: PropAction) => void;
  onBack: () => void;
}) {
  const k = info.kind;
  const panel = { info, apply, swatches };
  const isBox = k === 'section' || k === 'container' || k === 'button' || k === 'body' || k === 'media';
  const hasText = k === 'text' || k === 'button' || k === 'body';
  const nome = info.multi ? `${info.multi.count} elementos` : info.label.split(' · ')[0];
  const detalhe = info.multi ? '' : info.label.split(' · ').slice(1).join(' · ');

  return (
    <div className="ed-props">
      <div className="ed-panel-head">
        <button className="ed-icon" title="Voltar para as seções (Esc)" aria-label="Voltar para as seções" onClick={onBack}>
          <ArrowLeft size={15} />
        </button>
        <div className="ed-panel-title">
          <strong>{nome}</strong>
          <span>{detalhe || `<${info.tag}>`}</span>
        </div>
        {k !== 'body' && (
          <button className="ed-icon" title="Pedir para a IA mudar este elemento" aria-label="Pedir para a IA" onClick={() => action('ai')}>
            <Sparkles size={15} />
          </button>
        )}
      </div>
      {k !== 'body' && (
        <div className="ed-actions" role="toolbar" aria-label="Ações do elemento">
          {!info.multi && <button title="Subir" aria-label="Subir" onClick={() => action('up')}><ArrowUp size={14} /></button>}
          {!info.multi && <button title="Descer" aria-label="Descer" onClick={() => action('down')}><ArrowDown size={14} /></button>}
          <button title="Duplicar (⌘D)" aria-label="Duplicar" onClick={() => action('duplicate')}><Copy size={14} /></button>
          {!info.multi && <button title="Ocultar" aria-label="Ocultar" onClick={() => action('hide')}><EyeOff size={14} /></button>}
          <span className="ed-actions-gap" />
          <button title="Apagar (Delete)" aria-label="Apagar" className="danger" onClick={() => action('delete')}><Trash2 size={14} /></button>
        </div>
      )}
      <ScrollArea className="ed-props-scroll" key={info.id}>
        {k === 'image' && <ImagePanel info={info} apply={apply} setAttr={setAttr} />}
        {(info.tag === 'a' || k === 'button') && info.href !== undefined && <LinkPanel info={info} setAttr={setAttr} />}
        {k === 'icon' && <IconPanel info={info} apply={apply} setAttr={setAttr} swatches={swatches} />}
        {(k === 'section' || k === 'container' || k === 'body' || k === 'button') && <ChildrenPanel {...panel} />}
        <SpacingPanel {...panel} />
        {k !== 'body' && <SizePanel {...panel} />}
        {k !== 'body' && <PositionPanel {...panel} />}
        {hasText && <TypographyPanel {...panel} fonts={fonts} ensureFont={ensureFont} />}
        {(isBox || k === 'image' || k === 'text') && <BackgroundPanel {...panel} title={k === 'body' ? 'Fundo da página' : 'Fundo'} />}
        {k !== 'body' && <BorderPanel {...panel} />}
        {k !== 'body' && <CornersPanel {...panel} />}
        {k !== 'body' && k !== 'text' && <ShadowPanel {...panel} />}
        <EffectsPanel {...panel} />
        <AdvancedPanel info={info} setAttr={setAttr} setCssText={setCssText} />
      </ScrollArea>
    </div>
  );
}
