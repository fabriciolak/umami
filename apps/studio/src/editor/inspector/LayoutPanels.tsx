// Size, spacing, children layout, position and transform.
import { RotateCcw } from 'lucide-react';
import { BoxSides, num, Row, ScrubNumber, Section, Segmented, Select } from '../fields';
import { v, type PanelProps } from './StylePanels';

const sizeVal = (s: string) => (s === 'auto' || s === 'none' || !s ? null : num(s));
const unitOf = (s: string) => (s.endsWith('%') ? '%' : s.endsWith('vh') ? 'vh' : s.endsWith('vw') ? 'vw' : 'px');

export function SizePanel({ info, apply }: PanelProps) {
  const wInline = info.inline['width'];
  const hInline = info.inline['height'];
  const W = num(info.computed['--box-width']);
  const H = num(info.computed['--box-height']);
  const sz = (prop: string, inline: string | undefined, fallback: number) => (
    <ScrubNumber
      label={prop === 'width' ? 'L' : 'A'}
      title={prop === 'width' ? 'Largura (digite 50%, auto…)' : 'Altura (digite auto, 100vh…)'}
      value={inline ? sizeVal(inline) : fallback}
      unit={inline ? unitOf(inline) : 'px'}
      min={0}
      onPreview={(n) => apply({ [prop]: `${n}${inline ? unitOf(inline) : 'px'}`, ...(prop === 'height' ? { 'min-height': '0px' } : { 'max-width': 'none' }) }, 'preview')}
      onCommit={(n, raw) => {
        if (n === null || raw === 'auto') return apply({ [prop]: '', ...(prop === 'height' ? { 'min-height': '' } : { 'max-width': '' }) }, 'commit');
        apply({ [prop]: raw || `${n}${inline ? unitOf(inline) : 'px'}`, ...(prop === 'height' ? { 'min-height': '0px' } : { 'max-width': 'none' }) }, 'commit');
      }}
    />
  );
  return (
    <Section title="Tamanho">
      <div className="sides-grid">
        {sz('width', wInline, W)}
        {sz('height', hInline, H)}
      </div>
      <div className="quick-row">
        <button className="btn btn-xs" onClick={() => apply({ width: '100%', 'max-width': 'none' }, 'commit')}>Largura toda</button>
        <button className="btn btn-xs" onClick={() => apply({ width: '', height: '', 'min-height': '', 'max-width': '' }, 'commit')}>Automático</button>
        {(info.kind === 'section' || info.kind === 'body') && (
          <button className="btn btn-xs" onClick={() => apply({ 'min-height': '100vh' }, 'commit')}>Tela cheia</button>
        )}
      </div>
      {info.kind !== 'text' && (
        <Row label="Proporção">
          <Select
            value={v(info, 'aspect-ratio') === 'auto' ? 'auto' : v(info, 'aspect-ratio').replace(/\s/g, '')}
            onChange={(r) => apply({ 'aspect-ratio': r === 'auto' ? '' : r, ...(r !== 'auto' ? { height: 'auto' } : {}) }, 'commit')}
            options={[
              { value: 'auto', label: 'Livre' },
              { value: '1/1', label: '1:1 quadrado' },
              { value: '4/3', label: '4:3' },
              { value: '3/4', label: '3:4 retrato' },
              { value: '16/9', label: '16:9 vídeo' },
              { value: '9/16', label: '9:16 story' },
            ]}
          />
        </Row>
      )}
    </Section>
  );
}

const sides = (info: PanelProps['info'], p: string): [number, number, number, number] => [
  num(v(info, `${p}-top`)), num(v(info, `${p}-right`)), num(v(info, `${p}-bottom`)), num(v(info, `${p}-left`)),
];
const sidesCss = (p: string, s: number[]) => ({
  [`${p}-top`]: `${s[0]}px`, [`${p}-right`]: `${s[1]}px`, [`${p}-bottom`]: `${s[2]}px`, [`${p}-left`]: `${s[3]}px`,
});

export function SpacingPanel({ info, apply }: PanelProps) {
  return (
    <Section title="Espaçamento">
      <BoxSides label="Dentro (padding)" values={sides(info, 'padding')} onPreview={(s) => apply(sidesCss('padding', s), 'preview')} onCommit={(s) => apply(sidesCss('padding', s), 'commit')} />
      {info.kind !== 'body' && (
        <BoxSides label="Fora (margem)" values={sides(info, 'margin')} onPreview={(s) => apply(sidesCss('margin', s), 'preview')} onCommit={(s) => apply(sidesCss('margin', s), 'commit')} />
      )}
    </Section>
  );
}

type Flow = 'block' | 'row' | 'column' | 'grid';

export function ChildrenPanel({ info, apply }: PanelProps) {
  const d = v(info, 'display');
  const dir = v(info, 'flex-direction');
  const flow: Flow = d.includes('grid') ? 'grid' : d.includes('flex') ? (dir.startsWith('column') ? 'column' : 'row') : 'block';
  const cols = (info.inline['grid-template-columns'] || '').match(/repeat\((\d+)/)?.[1];
  const setFlow = (f: Flow) => {
    if (f === 'block') apply({ display: '', 'flex-direction': '', 'grid-template-columns': '', gap: '' }, 'commit');
    if (f === 'row') apply({ display: 'flex', 'flex-direction': 'row', 'flex-wrap': 'wrap', 'grid-template-columns': '' }, 'commit');
    if (f === 'column') apply({ display: 'flex', 'flex-direction': 'column', 'grid-template-columns': '' }, 'commit');
    if (f === 'grid') apply({ display: 'grid', 'grid-template-columns': `repeat(${Math.min(3, Math.max(1, info.childCount))}, minmax(0, 1fr))` }, 'commit');
  };
  return (
    <Section title="Organizar o que está dentro">
      <Segmented<Flow>
        value={flow}
        onChange={setFlow}
        options={[
          { value: 'block', label: 'Normal' },
          { value: 'row', label: 'Lado a lado' },
          { value: 'column', label: 'Empilhado' },
          { value: 'grid', label: 'Grade' },
        ]}
      />
      {flow !== 'block' && (
        <>
          {flow === 'grid' && (
            <Row label="Colunas">
              <ScrubNumber
                value={cols ? +cols : 3}
                unit=""
                min={1}
                max={12}
                onPreview={(n) => apply({ 'grid-template-columns': `repeat(${Math.round(n)}, minmax(0, 1fr))` }, 'preview')}
                onCommit={(n) => apply({ 'grid-template-columns': `repeat(${Math.round(n ?? 3)}, minmax(0, 1fr))` }, 'commit')}
              />
            </Row>
          )}
          <Row label="Espaço entre">
            <ScrubNumber value={num(v(info, 'gap'))} min={0} onPreview={(n) => apply({ gap: `${n}px` }, 'preview')} onCommit={(n) => apply({ gap: `${n ?? 0}px` }, 'commit')} />
          </Row>
          <Row label={flow === 'column' ? 'Vertical' : 'Horizontal'}>
            <Select
              value={v(info, 'justify-content')}
              onChange={(j) => apply({ 'justify-content': j }, 'commit')}
              options={[
                { value: 'flex-start', label: 'Início' },
                { value: 'center', label: 'Centro' },
                { value: 'flex-end', label: 'Fim' },
                { value: 'space-between', label: 'Espalhar' },
                { value: 'space-around', label: 'Espalhar com borda' },
              ]}
            />
          </Row>
          <Row label={flow === 'column' ? 'Horizontal' : 'Vertical'}>
            <Select
              value={v(info, 'align-items')}
              onChange={(a) => apply({ 'align-items': a }, 'commit')}
              options={[
                { value: 'stretch', label: 'Esticar' },
                { value: 'flex-start', label: 'Início' },
                { value: 'center', label: 'Centro' },
                { value: 'flex-end', label: 'Fim' },
                { value: 'baseline', label: 'Linha do texto' },
              ]}
            />
          </Row>
        </>
      )}
    </Section>
  );
}

export function PositionPanel({ info, apply }: PanelProps) {
  const pos = v(info, 'position');
  return (
    <Section title="Posição e camadas" defaultOpen={pos !== 'static'}>
      <Row label="Modo">
        <Select
          value={pos}
          onChange={(p) =>
            apply(
              {
                position: p === 'static' ? '' : p,
                ...(p === 'sticky' && !info.inline.top ? { top: '0px' } : {}),
                ...(p === 'static' ? { top: '', left: '' } : {}),
              },
              'commit'
            )
          }
          options={[
            { value: 'static', label: 'Normal (no fluxo)' },
            { value: 'relative', label: 'Relativo' },
            { value: 'absolute', label: 'Solto dentro do bloco' },
            { value: 'fixed', label: 'Preso na tela' },
            { value: 'sticky', label: 'Gruda ao rolar' },
          ]}
        />
      </Row>
      {pos !== 'static' && pos !== 'relative' && (
        <div className="sides-grid">
          <ScrubNumber label="Topo" value={num(v(info, 'top'))} onPreview={(n) => apply({ top: `${n}px` }, 'preview')} onCommit={(n) => apply({ top: n === null ? '' : `${n}px` }, 'commit')} />
          <ScrubNumber label="Esq." value={num(v(info, 'left'))} onPreview={(n) => apply({ left: `${n}px` }, 'preview')} onCommit={(n) => apply({ left: n === null ? '' : `${n}px` }, 'commit')} />
        </div>
      )}
      <Row label="Camada" hint="Maior = fica por cima">
        <div className="row-pair">
          <ScrubNumber
            value={v(info, 'z-index') === 'auto' ? 0 : num(v(info, 'z-index'))}
            unit=""
            onPreview={(n) => apply({ 'z-index': String(Math.round(n)), ...(pos === 'static' ? { position: 'relative' } : {}) }, 'preview')}
            onCommit={(n) => apply({ 'z-index': n === null ? '' : String(Math.round(n)), ...(pos === 'static' ? { position: 'relative' } : {}) }, 'commit')}
          />
          <button className="btn btn-xs" onClick={() => apply({ 'z-index': '50', ...(pos === 'static' ? { position: 'relative' } : {}) }, 'commit')}>Frente</button>
          <button className="btn btn-xs" onClick={() => apply({ 'z-index': '-1', ...(pos === 'static' ? { position: 'relative' } : {}) }, 'commit')}>Trás</button>
        </div>
      </Row>
      <Row label="Transbordar" hint="Cortar o que passar da borda">
        <Segmented
          value={v(info, 'overflow').startsWith('hidden') || v(info, 'overflow').startsWith('clip') ? 'hidden' : 'visible'}
          onChange={(o) => apply({ overflow: o === 'hidden' ? 'hidden' : '' }, 'commit')}
          options={[
            { value: 'visible', label: 'Mostrar' },
            { value: 'hidden', label: 'Cortar' },
          ]}
        />
      </Row>
    </Section>
  );
}

const readPair = (s: string): [number, number] => {
  if (!s || s === 'none') return [0, 0];
  const p = s.split(/\s+/);
  return [num(p[0]), num(p[1] || '0')];
};

export function TransformPanel({ info, apply }: PanelProps) {
  const [x, y] = readPair(v(info, 'translate'));
  const rot = (() => {
    const r = v(info, 'rotate');
    return !r || r === 'none' ? 0 : num(r);
  })();
  const sc = (() => {
    const s = v(info, 'scale');
    return !s || s === 'none' ? 100 : Math.round(num(s.split(' ')[0]) * 100);
  })();
  const tr = (nx: number, ny: number) => (nx || ny ? `${Math.round(nx)}px ${Math.round(ny)}px` : '');
  const changed = x || y || rot || sc !== 100;
  return (
    <Section
      title="Mover, girar, escala"
      defaultOpen={!!changed}
      right={
        changed ? (
          <button className="link-btn" onClick={() => apply({ translate: '', rotate: '', scale: '' }, 'commit')}>
            <RotateCcw size={11} /> zerar
          </button>
        ) : null
      }
    >
      <div className="sides-grid">
        <ScrubNumber label="X" value={x} onPreview={(n) => apply({ translate: tr(n, y) }, 'preview')} onCommit={(n) => apply({ translate: tr(n ?? 0, y) }, 'commit')} />
        <ScrubNumber label="Y" value={y} onPreview={(n) => apply({ translate: tr(x, n) }, 'preview')} onCommit={(n) => apply({ translate: tr(x, n ?? 0) }, 'commit')} />
        <ScrubNumber label="⟳" unit="°" value={rot} onPreview={(n) => apply({ rotate: n ? `${n}deg` : '' }, 'preview')} onCommit={(n) => apply({ rotate: n ? `${n}deg` : '' }, 'commit')} />
        <ScrubNumber label="⤢" unit="%" value={sc} min={1} onPreview={(n) => apply({ scale: n === 100 ? '' : String(n / 100) }, 'preview')} onCommit={(n) => apply({ scale: !n || n === 100 ? '' : String(n / 100) }, 'commit')} />
      </div>
      <p className="hint">Dica: arraste o elemento na página para mover; bolinha azul em cima gira; bolinha laranja arredonda.</p>
    </Section>
  );
}
