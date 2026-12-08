// Painel da direita, com três abas: Configurações, Design e Dados da página.
// Design mostra os estilos do elemento selecionado (texto primeiro quando é texto, como no Figma);
// Configurações tem link, imagem e atributos; Dados da página tem título, descrição e idioma.
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Box, Copy, EyeOff, Image as ImageIcon, Layers, MousePointerClick, PanelTop, Sparkles, Square, Trash2, Type, Video } from 'lucide-react';
import type { ElementInfo, ElementKind } from '../shared/protocol';
import type { Apply, Swatch } from './fields';
import { ScrollArea } from './ScrollArea';
import { AdvancedPanel, IconPanel, ImagePanel, LinkPanel } from './inspector/ContentPanels';
import { ChildrenPanel, PositionPanel, SizePanel, SpacingPanel } from './inspector/LayoutPanels';
import { BackgroundPanel, BorderPanel, CornersPanel, EffectsPanel, ShadowPanel, TypographyPanel } from './inspector/StylePanels';

export type PropAction = 'duplicate' | 'delete' | 'up' | 'down' | 'hide' | 'ai';
export type Aba = 'config' | 'design' | 'pagina' | 'ia';
export interface PageMeta { title: string; description: string; lang: string }

export const ICONE: Record<ElementKind, typeof Box> = {
  body: Layers, section: PanelTop, container: Square, text: Type, button: MousePointerClick, image: ImageIcon, icon: Box, media: Video,
};

export interface ElProps {
  info: ElementInfo;
  apply: Apply;
  swatches: Swatch[];
  fonts: string[];
  ensureFont: (f: string) => void;
  setAttr: (name: string, value: string | null) => void;
  setCssText: (css: string) => void;
  action: (a: PropAction) => void;
  onSelect: (id: string | null) => void;
}

function Cabecalho({ info, action, onSelect }: Pick<ElProps, 'info' | 'action' | 'onSelect'>) {
  const Icon = ICONE[info.kind];
  const nome = info.multi ? `${info.multi.count} elementos` : info.label.split(' · ')[0];
  const detalhe = info.multi ? '' : info.label.split(' · ').slice(1).join(' · ');
  const trilha = info.path.slice(0, -1).slice(-3);
  return (
    <>
      {trilha.length > 0 && !info.multi && (
        <nav className="pl-crumbs" aria-label="Elementos em volta">
          {trilha.map((p, i) => (
            <span key={p.id}>
              {i > 0 && '› '}
              <button onClick={() => onSelect(p.id)}>{p.label.split(' · ')[0]}</button>
            </span>
          ))}
        </nav>
      )}
      <div className="pl-el">
        <span className="pl-el-ic"><Icon size={14} /></span>
        <div className="pl-el-txt">
          <strong>{nome}</strong>
          <span>{detalhe || `<${info.tag}>`}</span>
        </div>
        {info.kind !== 'body' && (
          <button className="pl-ico" title="Pedir para a IA mudar este elemento" aria-label="Pedir para a IA" onClick={() => action('ai')}>
            <Sparkles size={15} />
          </button>
        )}
      </div>
      {info.kind !== 'body' && (
        <div className="pl-actions" role="toolbar" aria-label="Ações do elemento">
          {!info.multi && <button className="pl-ico" title="Subir" aria-label="Subir" onClick={() => action('up')}><ArrowUp size={15} /></button>}
          {!info.multi && <button className="pl-ico" title="Descer" aria-label="Descer" onClick={() => action('down')}><ArrowDown size={15} /></button>}
          <button className="pl-ico" title="Duplicar (⌘D)" aria-label="Duplicar" onClick={() => action('duplicate')}><Copy size={15} /></button>
          {!info.multi && <button className="pl-ico" title="Ocultar" aria-label="Ocultar" onClick={() => action('hide')}><EyeOff size={15} /></button>}
          <span className="gap" />
          <button className="pl-ico danger" title="Apagar (Delete)" aria-label="Apagar" onClick={() => action('delete')}><Trash2 size={15} /></button>
        </div>
      )}
    </>
  );
}

function Design({ info, apply, swatches, fonts, ensureFont }: ElProps) {
  const k = info.kind;
  const panel = { info, apply, swatches };
  const isBox = k === 'section' || k === 'container' || k === 'button' || k === 'body' || k === 'media';
  const hasText = k === 'text' || k === 'button' || k === 'body';
  const texto = hasText && <TypographyPanel {...panel} fonts={fonts} ensureFont={ensureFont} />;
  return (
    <>
      {k === 'text' && texto}
      {k !== 'body' && <SizePanel {...panel} />}
      {(k === 'section' || k === 'container' || k === 'body' || k === 'button') && <ChildrenPanel {...panel} />}
      <SpacingPanel {...panel} />
      {k !== 'body' && <PositionPanel {...panel} />}
      {k !== 'text' && texto}
      {(isBox || k === 'image' || k === 'text') && <BackgroundPanel {...panel} title={k === 'body' ? 'Fundo da página' : 'Fundo'} />}
      {k !== 'body' && <BorderPanel {...panel} />}
      {k !== 'body' && <CornersPanel {...panel} />}
      {k !== 'body' && k !== 'text' && <ShadowPanel {...panel} />}
      <EffectsPanel {...panel} />
    </>
  );
}

function Configuracoes({ info, apply, swatches, setAttr, setCssText }: ElProps) {
  const k = info.kind;
  const temLink = (info.tag === 'a' || k === 'button') && info.href !== undefined;
  return (
    <>
      {k === 'image' && <ImagePanel info={info} apply={apply} setAttr={setAttr} />}
      {temLink && <LinkPanel info={info} setAttr={setAttr} />}
      {k === 'icon' && <IconPanel info={info} apply={apply} setAttr={setAttr} swatches={swatches} />}
      {k !== 'image' && !temLink && k !== 'icon' && (
        <p className="pl-hint" style={{ paddingTop: 12 }}>
          {k === 'text' ? 'Para mudar o texto, clique duas vezes nele na página.' : 'Este elemento não tem link nem imagem para configurar.'}
        </p>
      )}
      <AdvancedPanel info={info} setAttr={setAttr} setCssText={setCssText} />
    </>
  );
}

/** Campo que só manda a mudança quando perde o foco (ou com Enter, se for de uma linha). */
function CampoMeta({ label, value, onCommit, long, max, placeholder }: {
  label: string; value: string; onCommit: (v: string) => void; long?: boolean; max?: number; placeholder?: string;
}) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const commit = () => v !== value && onCommit(v);
  const props = {
    className: 'pl-input',
    value: v,
    placeholder,
    'aria-label': label,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV(e.target.value),
    onBlur: commit,
  };
  return (
    <label className="pl-field stack">
      <span>{label}</span>
      {long ? <textarea {...props} rows={3} /> : <input {...props} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />}
      {max && <span className={`pl-count ${v.length > max ? 'warn' : ''}`}>{v.length} / {max}</span>}
    </label>
  );
}

function DadosDaPagina({ meta, pagina, caminho, arquivo, setMeta }: {
  meta: PageMeta | null; pagina: string; caminho: string; arquivo: string; setMeta: (f: keyof PageMeta, v: string) => void;
}) {
  if (!meta) return <p className="pl-empty">Carregando os dados da página…</p>;
  const langs = ['pt-BR', 'pt', 'en', 'es', ''];
  return (
    <>
      <div className="pl-sec">
        <div className="pl-sec-title">Página</div>
        <div className="pl-field"><span>Nome</span><span>{pagina}</span></div>
        <div className="pl-field"><span>Endereço</span><span className="pl-ro">{caminho}</span></div>
        <div className="pl-field"><span>Arquivo</span><span className="pl-ro">{arquivo}</span></div>
      </div>
      <div className="pl-sec">
        <div className="pl-sec-title">Busca e compartilhamento</div>
        <CampoMeta label="Título" value={meta.title} max={60} placeholder="Nome da página · Nome do negócio" onCommit={(v) => setMeta('title', v)} />
        <CampoMeta label="Descrição" value={meta.description} max={160} long placeholder="Uma ou duas frases sobre a página" onCommit={(v) => setMeta('description', v)} />
        <div className="pl-serp" aria-label="Prévia no buscador">
          <span className="u">{location.host}{caminho === '/' ? '' : caminho}</span>
          <span className="t">{meta.title || pagina}</span>
          <span className="d">{meta.description || 'Sem descrição. O buscador vai escolher um trecho da página.'}</span>
        </div>
      </div>
      <div className="pl-sec">
        <label className="pl-field">
          <span>Idioma</span>
          <select className="pl-input" value={meta.lang} onChange={(e) => setMeta('lang', e.target.value)}>
            {!langs.includes(meta.lang) && <option value={meta.lang}>{meta.lang}</option>}
            <option value="pt-BR">Português (Brasil)</option>
            <option value="pt">Português</option>
            <option value="en">Inglês</option>
            <option value="es">Espanhol</option>
            <option value="">Não definido</option>
          </select>
        </label>
      </div>
    </>
  );
}

export function RightPanel(props: Partial<ElProps> & {
  aba: Aba;
  setAba: (a: Aba) => void;
  meta: PageMeta | null;
  pagina: string;
  caminho: string;
  arquivo: string;
  setMeta: (f: keyof PageMeta, v: string) => void;
  chat: React.ReactNode;
}) {
  const { aba, setAba, info } = props;
  const el = info ? (props as ElProps) : null;
  const abas: [Aba, string][] = [['config', 'Configurações'], ['design', 'Design'], ['pagina', 'Dados da página'], ['ia', 'IA']];
  return (
    <aside className="pl-right" aria-label="Propriedades">
      <div className="pl-tabs" role="tablist">
        {abas.map(([id, nome]) => (
          <button key={id} role="tab" aria-selected={aba === id} onClick={() => setAba(id)}>{nome}</button>
        ))}
      </div>
      {aba === 'ia' ? (
        props.chat
      ) : aba === 'pagina' ? (
        <ScrollArea className="pl-pscroll">
          <DadosDaPagina meta={props.meta} pagina={props.pagina} caminho={props.caminho} arquivo={props.arquivo} setMeta={props.setMeta} />
        </ScrollArea>
      ) : el ? (
        <>
          <Cabecalho info={el.info} action={el.action} onSelect={el.onSelect} />
          <ScrollArea className="pl-pscroll ins-scroll" key={`${el.info.id}-${aba}`}>
            {aba === 'design' ? <Design {...el} /> : <Configuracoes {...el} />}
          </ScrollArea>
        </>
      ) : (
        <p className="pl-empty">Selecione um elemento na página para ver as opções dele. Para mudar um texto, clique duas vezes nele.</p>
      )}
    </aside>
  );
}
