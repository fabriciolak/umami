// Visual style panels. They only touch visual CSS of the selected element — never its
// text, children or icons.
import { useState } from 'react';
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Image as ImageIcon, Italic, Underline, Upload } from 'lucide-react';
import type { ElementInfo } from '../../shared/protocol';
import { ColorField, num, parseColor, Row, ScrubNumber, Section, Segmented, Select, Slider, toCss, type Apply, type Swatch } from '../fields';
import { uploadImage } from '../server';

export interface PanelProps {
  info: ElementInfo;
  apply: Apply;
  swatches: Swatch[];
}

export const v = (info: ElementInfo, p: string) => info.inline[p] ?? info.computed[p] ?? '';

// Split CSS layers at top-level commas ("a(b, c), d" → ["a(b, c)", "d"])
export function splitLayers(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

// ── Background ──
type BgMode = 'none' | 'color' | 'gradient' | 'image';

function parseGradient(s: string) {
  const m = s.match(/^(linear|radial)-gradient\((.*)\)$/);
  const out = { type: 'linear' as 'linear' | 'radial', angle: 180, c1: '#ffffff', p1: 0, c2: '#000000', p2: 100 };
  if (!m) return out;
  out.type = m[1] as 'linear' | 'radial';
  const parts = splitLayers(m[2]);
  let i = 0;
  const a = parts[0]?.match(/^(-?[\d.]+)deg$/);
  if (a) {
    out.angle = +a[1];
    i = 1;
  } else if (/^to |circle|ellipse|closest|farthest/.test(parts[0] || '')) i = 1;
  const stop = (t?: string) => {
    if (!t) return null;
    const mm = t.match(/^(.*?)(?:\s+(-?[\d.]+)%)?$/);
    return mm ? { c: mm[1].trim(), p: mm[2] !== undefined ? +mm[2] : null } : null;
  };
  const s1 = stop(parts[i]);
  const s2 = stop(parts[parts.length - 1]);
  if (s1) {
    out.c1 = s1.c;
    out.p1 = s1.p ?? 0;
  }
  if (s2 && parts.length - 1 > i) {
    out.c2 = s2.c;
    out.p2 = s2.p ?? 100;
  }
  return out;
}

function gradientCss(g: ReturnType<typeof parseGradient>) {
  return g.type === 'linear'
    ? `linear-gradient(${g.angle}deg, ${g.c1} ${g.p1}%, ${g.c2} ${g.p2}%)`
    : `radial-gradient(circle, ${g.c1} ${g.p1}%, ${g.c2} ${g.p2}%)`;
}

const OVERLAY_RE = /^linear-gradient\((rgba?\([^)]*\)|#[0-9a-f]{3,8}),\s*\1\)$/i;

function parseImageBg(bgImage: string) {
  const layers = splitLayers(bgImage);
  let overlay: string | null = null;
  let url = '';
  for (const l of layers) {
    const o = l.match(OVERLAY_RE);
    if (o) overlay = o[1];
    else if (l.startsWith('url(')) url = l;
  }
  return { overlay, url, raw: url.replace(/^url\(["']?/, '').replace(/["']?\)$/, '') };
}

function normPos(s: string): string {
  const map = (t: string, axis: 'x' | 'y') =>
    t === '0%' ? (axis === 'x' ? 'left' : 'top') : t === '100%' ? (axis === 'x' ? 'right' : 'bottom') : t === '50%' ? 'center' : t;
  const [x = 'center', y = 'center'] = s.split(/\s+/);
  return `${map(x, 'x')} ${map(y, 'y')}`;
}

const POS9 = ['left top', 'center top', 'right top', 'left center', 'center center', 'right center', 'left bottom', 'center bottom', 'right bottom'];

export function BackgroundPanel({ info, apply, swatches, title = 'Fundo' }: PanelProps & { title?: string }) {
  const bgImg = v(info, 'background-image');
  const bgColor = v(info, 'background-color');
  const detected: BgMode =
    bgImg.includes('url(') ? 'image' : bgImg.includes('gradient') ? 'gradient' : parseColor(bgColor).alpha > 0 ? 'color' : 'none';
  const [mode, setMode] = useState<BgMode>(detected);
  const [urlText, setUrlText] = useState('');
  const [replaceComplex, setReplaceComplex] = useState(false);
  const [rawBg, setRawBg] = useState(bgImg);
  const gm = bgImg.match(/gradient\((.*)\)$/);
  const complexGradient =
    bgImg.includes('gradient') && !bgImg.includes('url(') && (splitLayers(bgImg).length > 1 || (gm ? splitLayers(gm[1]).length > 3 : false));
  const g = parseGradient(bgImg.includes('gradient') && !bgImg.includes('url(') ? bgImg : '');
  if (!bgImg.includes('gradient')) {
    g.c1 = parseColor(bgColor).alpha > 0 ? bgColor : '#ffffff';
    g.c2 = swatches[0]?.value || '#111111';
  }
  const img = parseImageBg(bgImg);
  const ov = img.overlay ? parseColor(img.overlay) : { hex: '#000000', alpha: 0 };

  const setG = (patch: Partial<typeof g>, phase: 'preview' | 'commit') =>
    apply({ 'background-image': gradientCss({ ...g, ...patch }) }, phase);

  const setImg = (url: string, overlayCss: string | null, phase: 'preview' | 'commit' = 'commit') => {
    const layers = [];
    if (overlayCss && parseColor(overlayCss).alpha > 0) layers.push(`linear-gradient(${overlayCss}, ${overlayCss})`);
    if (url) layers.push(url);
    apply(
      {
        'background-image': layers.join(', ') || 'none',
        ...(phase === 'commit' && !info.inline['background-size'] && info.computed['background-size'] === 'auto'
          ? { 'background-size': 'cover', 'background-position': 'center center', 'background-repeat': 'no-repeat' }
          : {}),
      },
      phase
    );
  };

  const pick = (m: BgMode) => {
    setMode(m);
    if (m === 'none') apply({ 'background-image': 'none', 'background-color': 'transparent' }, 'commit');
    if (m === 'color') apply({ 'background-image': 'none', 'background-color': parseColor(bgColor).alpha > 0 ? bgColor : '#ffffff' }, 'commit');
    if (m === 'gradient') setG({}, 'commit');
  };

  const onUpload = async (file: File) => {
    const src = await uploadImage(file);
    if (src) setImg(`url("${src}")`, img.overlay);
  };

  return (
    <Section title={title}>
      <Segmented<BgMode>
        value={mode}
        onChange={pick}
        options={[
          { value: 'none', label: 'Nenhum' },
          { value: 'color', label: 'Cor' },
          { value: 'gradient', label: 'Gradiente' },
          { value: 'image', label: 'Foto' },
        ]}
      />
      {mode === 'color' && (
        <Row label="Cor">
          <ColorField
            value={bgColor}
            swatches={swatches}
            onPreview={(c) => apply({ 'background-color': c }, 'preview')}
            onCommit={(c) => apply({ 'background-color': c }, 'commit')}
          />
        </Row>
      )}
      {mode === 'gradient' && complexGradient && !replaceComplex && (
        <>
          <p className="hint">Este fundo é um gradiente elaborado da própria página. Ajuste o código abaixo ou troque por um gradiente simples.</p>
          <textarea
            className="textarea mono"
            style={{ minHeight: 70, fontSize: 11 }}
            spellCheck={false}
            value={rawBg}
            onChange={(e) => setRawBg(e.target.value)}
            onBlur={() => rawBg !== bgImg && apply({ 'background-image': rawBg }, 'commit')}
          />
          <button className="btn btn-sm" onClick={() => setReplaceComplex(true)}>Trocar por gradiente simples</button>
        </>
      )}
      {mode === 'gradient' && (!complexGradient || replaceComplex) && (
        <>
          <Row label="Tipo">
            <Segmented
              value={g.type}
              onChange={(t) => setG({ type: t }, 'commit')}
              options={[
                { value: 'linear', label: 'Linear' },
                { value: 'radial', label: 'Radial' },
              ]}
            />
          </Row>
          {g.type === 'linear' && (
            <Row label="Ângulo">
              <ScrubNumber value={g.angle} unit="°" onPreview={(n) => setG({ angle: n }, 'preview')} onCommit={(n) => setG({ angle: n ?? 180 }, 'commit')} />
            </Row>
          )}
          <Row label="Cor 1">
            <div className="row-pair">
              <ColorField value={g.c1} swatches={swatches} onPreview={(c) => setG({ c1: c }, 'preview')} onCommit={(c) => setG({ c1: c }, 'commit')} />
              <ScrubNumber value={g.p1} unit="%" min={0} max={100} onPreview={(n) => setG({ p1: n }, 'preview')} onCommit={(n) => setG({ p1: n ?? 0 }, 'commit')} />
            </div>
          </Row>
          <Row label="Cor 2">
            <div className="row-pair">
              <ColorField value={g.c2} swatches={swatches} onPreview={(c) => setG({ c2: c }, 'preview')} onCommit={(c) => setG({ c2: c }, 'commit')} />
              <ScrubNumber value={g.p2} unit="%" min={0} max={100} onPreview={(n) => setG({ p2: n }, 'preview')} onCommit={(n) => setG({ p2: n ?? 100 }, 'commit')} />
            </div>
          </Row>
        </>
      )}
      {mode === 'image' && (
        <>
          <div className="bg-thumb" style={{ backgroundImage: img.url ? `url("/preview/${img.raw.replace(/^\/preview\//, '')}")` : 'none' }}>
            {!img.url && <ImageIcon size={18} />}
          </div>
          <div className="row-pair">
            <label className="btn btn-sm file-btn">
              <Upload size={13} /> Enviar foto
              <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
            </label>
            <input
              className="input"
              placeholder="ou cole um link…"
              value={urlText}
              onChange={(e) => setUrlText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && urlText.trim()) {
                  setImg(`url("${urlText.trim()}")`, img.overlay);
                  setUrlText('');
                }
              }}
            />
          </div>
          <Row label="Ajuste">
            <Segmented
              value={v(info, 'background-size').split(' ')[0] === 'contain' ? 'contain' : v(info, 'background-size').startsWith('cover') ? 'cover' : 'auto'}
              onChange={(s) => apply({ 'background-size': s }, 'commit')}
              options={[
                { value: 'cover', label: 'Preencher' },
                { value: 'contain', label: 'Caber' },
                { value: 'auto', label: 'Original' },
              ]}
            />
          </Row>
          <Row label="Posição">
            <div className="pos9">
              {POS9.map((p) => (
                <button
                  key={p}
                  className={normPos(v(info, 'background-position')) === p ? 'on' : ''}
                  title={p}
                  onClick={() => apply({ 'background-position': p }, 'commit')}
                />
              ))}
            </div>
          </Row>
          <Row label="Escurecer" hint="Uma camada de cor por cima da foto">
            <div className="row-pair">
              <ColorField
                value={img.overlay || 'rgba(0,0,0,0)'}
                allowNone
                swatches={swatches}
                onPreview={(c) => setImg(img.url, c, 'preview')}
                onCommit={(c) => setImg(img.url, c)}
              />
            </div>
          </Row>
          <Row label="Opacidade">
            <Slider
              value={Math.round(ov.alpha * 100)}
              min={0}
              max={100}
              unit="%"
              onPreview={(n) => setImg(img.url, toCss(ov.hex, n / 100), 'preview')}
              onCommit={(n) => setImg(img.url, toCss(ov.hex, n / 100))}
            />
          </Row>
          <Row label="Fixa ao rolar" hint="Efeito parallax simples">
            <Segmented
              value={v(info, 'background-attachment') === 'fixed' ? 'fixed' : 'scroll'}
              onChange={(a) => apply({ 'background-attachment': a === 'fixed' ? 'fixed' : '' }, 'commit')}
              options={[
                { value: 'scroll', label: 'Não' },
                { value: 'fixed', label: 'Sim' },
              ]}
            />
          </Row>
        </>
      )}
    </Section>
  );
}

// ── Border ──
export function BorderPanel({ info, apply, swatches }: PanelProps) {
  const width = num(v(info, 'border-top-width'));
  const style = v(info, 'border-top-style') || 'none';
  return (
    <Section title="Borda" defaultOpen={width > 0}>
      <Row label="Espessura">
        <ScrubNumber
          value={width}
          min={0}
          onPreview={(n) => apply({ 'border-width': `${n}px`, ...(style === 'none' ? { 'border-style': 'solid' } : {}) }, 'preview')}
          onCommit={(n) => apply({ 'border-width': `${n ?? 0}px`, ...(style === 'none' ? { 'border-style': 'solid' } : {}) }, 'commit')}
        />
      </Row>
      <Row label="Estilo">
        <Select
          value={style}
          onChange={(s) => apply({ 'border-style': s }, 'commit')}
          options={[
            { value: 'none', label: 'Nenhuma' },
            { value: 'solid', label: 'Contínua' },
            { value: 'dashed', label: 'Tracejada' },
            { value: 'dotted', label: 'Pontilhada' },
            { value: 'double', label: 'Dupla' },
          ]}
        />
      </Row>
      <Row label="Cor">
        <ColorField
          value={v(info, 'border-top-color')}
          swatches={swatches}
          onPreview={(c) => apply({ 'border-color': c }, 'preview')}
          onCommit={(c) => apply({ 'border-color': c }, 'commit')}
        />
      </Row>
    </Section>
  );
}

// ── Corners ──
const CORNERS = ['border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius'];
export function CornersPanel({ info, apply }: PanelProps) {
  const vals = CORNERS.map((c) => num(v(info, c)));
  const [split, setSplit] = useState(!vals.every((x) => x === vals[0]));
  return (
    <Section
      title="Cantos"
      right={
        <button className="link-btn" onClick={() => setSplit((s) => !s)}>
          {split ? 'Todos iguais' : 'Cada canto'}
        </button>
      }
    >
      {!split ? (
        <Row label="Arredondar">
          <div className="row-pair">
            <Slider value={Math.min(vals[0], 120)} min={0} max={120} unit="px" onPreview={(n) => apply({ 'border-radius': `${n}px` }, 'preview')} onCommit={(n) => apply({ 'border-radius': `${n}px` }, 'commit')} />
            <button className="btn btn-sm" title="Pílula / círculo" onClick={() => apply({ 'border-radius': '999px' }, 'commit')}>
              ◯
            </button>
          </div>
        </Row>
      ) : (
        <div className="sides-grid">
          {CORNERS.map((c, i) => (
            <ScrubNumber
              key={c}
              label={['↖', '↗', '↘', '↙'][i]}
              value={vals[i]}
              min={0}
              onPreview={(n) => apply({ [c]: `${n}px` }, 'preview')}
              onCommit={(n) => apply({ [c]: `${n ?? 0}px` }, 'commit')}
            />
          ))}
        </div>
      )}
    </Section>
  );
}

// ── Shadow ──
const SHADOW_PRESETS: { name: string; css: string }[] = [
  { name: 'Nenhuma', css: 'none' },
  { name: 'Leve', css: '0 1px 2px rgba(15,23,42,.06), 0 1px 3px rgba(15,23,42,.08)' },
  { name: 'Suave', css: '0 2px 4px rgba(15,23,42,.04), 0 12px 24px -8px rgba(15,23,42,.14)' },
  { name: 'Média', css: '0 4px 8px rgba(15,23,42,.06), 0 24px 48px -16px rgba(15,23,42,.22)' },
  { name: 'Flutuando', css: '0 30px 60px -20px rgba(15,23,42,.35), 0 18px 36px -18px rgba(15,23,42,.3)' },
  { name: 'Dura', css: '6px 6px 0 rgba(15,23,42,1)' },
  { name: 'Interna', css: 'inset 0 2px 6px rgba(15,23,42,.18)' },
];

function parseShadow(s: string) {
  const first = splitLayers(s)[0] || '';
  const inset = /\binset\b/.test(first);
  const color = first.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/i)?.[0] || 'rgba(0,0,0,0.2)';
  const nums = first.replace(color, '').replace('inset', '').trim().split(/\s+/).map(num);
  return { x: nums[0] || 0, y: nums[1] || 0, blur: nums[2] || 0, spread: nums[3] || 0, color, inset };
}

export function ShadowPanel({ info, apply, swatches }: PanelProps) {
  const cur = v(info, 'box-shadow');
  const sh = parseShadow(cur === 'none' ? '0 10px 30px 0 rgba(0,0,0,0.15)' : cur);
  const set = (patch: Partial<typeof sh>, phase: 'preview' | 'commit') => {
    const n = { ...sh, ...patch };
    apply({ 'box-shadow': `${n.inset ? 'inset ' : ''}${n.x}px ${n.y}px ${n.blur}px ${n.spread}px ${n.color}` }, phase);
  };
  return (
    <Section title="Sombra" defaultOpen={cur !== 'none'}>
      <div className="chips">
        {SHADOW_PRESETS.map((p) => (
          <button key={p.name} className={cur === p.css ? 'on' : ''} onClick={() => apply({ 'box-shadow': p.css }, 'commit')}>
            <span className="chip-demo" style={{ boxShadow: p.css === 'none' ? undefined : p.css }} />
            {p.name}
          </button>
        ))}
      </div>
      {cur !== 'none' && (
        <>
          <div className="sides-grid">
            <ScrubNumber label="X" value={sh.x} onPreview={(n) => set({ x: n }, 'preview')} onCommit={(n) => set({ x: n ?? 0 }, 'commit')} />
            <ScrubNumber label="Y" value={sh.y} onPreview={(n) => set({ y: n }, 'preview')} onCommit={(n) => set({ y: n ?? 0 }, 'commit')} />
            <ScrubNumber label="Blur" value={sh.blur} min={0} onPreview={(n) => set({ blur: n }, 'preview')} onCommit={(n) => set({ blur: n ?? 0 }, 'commit')} />
            <ScrubNumber label="Tam." value={sh.spread} onPreview={(n) => set({ spread: n }, 'preview')} onCommit={(n) => set({ spread: n ?? 0 }, 'commit')} />
          </div>
          <Row label="Cor">
            <ColorField value={sh.color} swatches={swatches} allowNone={false} onPreview={(c) => set({ color: c }, 'preview')} onCommit={(c) => set({ color: c }, 'commit')} />
          </Row>
          <Row label="Interna">
            <Segmented
              value={sh.inset ? 'y' : 'n'}
              onChange={(x) => set({ inset: x === 'y' }, 'commit')}
              options={[
                { value: 'n', label: 'Não' },
                { value: 'y', label: 'Sim' },
              ]}
            />
          </Row>
        </>
      )}
    </Section>
  );
}

// ── Opacity, blend, filters ──
const FILTERS: { fn: string; label: string; unit: string; min: number; max: number; def: number }[] = [
  { fn: 'blur', label: 'Desfoque', unit: 'px', min: 0, max: 30, def: 0 },
  { fn: 'brightness', label: 'Brilho', unit: '%', min: 0, max: 200, def: 100 },
  { fn: 'contrast', label: 'Contraste', unit: '%', min: 0, max: 200, def: 100 },
  { fn: 'saturate', label: 'Saturação', unit: '%', min: 0, max: 300, def: 100 },
  { fn: 'grayscale', label: 'Preto e branco', unit: '%', min: 0, max: 100, def: 0 },
  { fn: 'hue-rotate', label: 'Girar cor', unit: 'deg', min: 0, max: 360, def: 0 },
];

function parseFilter(s: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const m of (s || '').matchAll(/([a-z-]+)\(([^)]*)\)/g)) {
    let n = parseFloat(m[2]);
    if (!m[2].includes('%') && ['brightness', 'contrast', 'saturate', 'grayscale'].includes(m[1])) n *= 100;
    out[m[1]] = n;
  }
  return out;
}

export function EffectsPanel({ info, apply }: PanelProps) {
  const f = parseFilter(v(info, 'filter') === 'none' ? '' : v(info, 'filter'));
  const backdrop = parseFilter(v(info, 'backdrop-filter') === 'none' ? '' : v(info, 'backdrop-filter'));
  const css = (map: Record<string, number>) =>
    FILTERS.filter((x) => map[x.fn] !== undefined && map[x.fn] !== x.def)
      .map((x) => `${x.fn}(${map[x.fn]}${x.unit})`)
      .join(' ') || 'none';
  return (
    <Section title="Opacidade, mistura e filtros" defaultOpen={false}>
      <Row label="Opacidade">
        <Slider
          value={Math.round(num(v(info, 'opacity') || '1') * 100)}
          min={0}
          max={100}
          unit="%"
          onPreview={(n) => apply({ opacity: String(n / 100) }, 'preview')}
          onCommit={(n) => apply({ opacity: n === 100 ? '' : String(n / 100) }, 'commit')}
        />
      </Row>
      <Row label="Mistura" hint="Como o elemento se mistura com o que está atrás">
        <Select
          value={v(info, 'mix-blend-mode') || 'normal'}
          onChange={(m) => apply({ 'mix-blend-mode': m === 'normal' ? '' : m }, 'commit')}
          options={['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge', 'difference', 'exclusion', 'soft-light', 'luminosity'].map(
            (x) => ({ value: x, label: x })
          )}
        />
      </Row>
      {FILTERS.map((x) => (
        <Row key={x.fn} label={x.label}>
          <Slider
            value={f[x.fn] ?? x.def}
            min={x.min}
            max={x.max}
            unit={x.unit === 'deg' ? '°' : x.unit}
            onPreview={(n) => apply({ filter: css({ ...f, [x.fn]: n }) }, 'preview')}
            onCommit={(n) => apply({ filter: css({ ...f, [x.fn]: n }) }, 'commit')}
          />
        </Row>
      ))}
      <Row label="Vidro (fundo)" hint="Desfoca o que está atrás do elemento">
        <Slider
          value={backdrop.blur ?? 0}
          min={0}
          max={40}
          unit="px"
          onPreview={(n) => apply({ 'backdrop-filter': n ? `blur(${n}px)` : '' }, 'preview')}
          onCommit={(n) => apply({ 'backdrop-filter': n ? `blur(${n}px)` : '' }, 'commit')}
        />
      </Row>
    </Section>
  );
}

// ── Typography ──
const BASE_FONTS = [
  'Inter', 'Plus Jakarta Sans', 'DM Sans', 'Manrope', 'Outfit', 'Sora', 'Space Grotesk', 'Poppins', 'Montserrat',
  'Figtree', 'Geist', 'Instrument Sans', 'Archivo', 'Bricolage Grotesque', 'Playfair Display', 'Fraunces',
  'Instrument Serif', 'DM Serif Display', 'Cormorant Garamond', 'Lora', 'Libre Baskerville', 'JetBrains Mono', 'IBM Plex Mono',
];

export function TypographyPanel({ info, apply, swatches, fonts, ensureFont }: PanelProps & { fonts: string[]; ensureFont: (f: string) => void }) {
  const family = v(info, 'font-family').split(',')[0].replace(/["']/g, '').trim();
  const list = [...new Set([...fonts, ...BASE_FONTS])];
  const align = v(info, 'text-align');
  const transform = v(info, 'text-transform');
  return (
    <Section title="Texto">
      <Row label="Fonte">
        <Select
          value={family}
          onChange={(f) => {
            ensureFont(f);
            apply({ 'font-family': `"${f}", ${/serif|garamond|baskerville|fraunces|lora|playfair/i.test(f) ? 'serif' : /mono/i.test(f) ? 'monospace' : 'sans-serif'}` }, 'commit');
          }}
          options={list.map((f) => ({ value: f, label: fonts.includes(f) ? `${f} · da página` : f }))}
        />
      </Row>
      <div className="sides-grid">
        <ScrubNumber label="Tam." value={num(v(info, 'font-size'))} min={4} onPreview={(n) => apply({ 'font-size': `${n}px` }, 'preview')} onCommit={(n, raw) => apply({ 'font-size': raw || `${n}px` }, 'commit')} />
        <ScrubNumber
          label="Linha"
          unit=""
          step={0.05}
          value={(() => {
            const lh = v(info, 'line-height');
            if (lh === 'normal') return 1.2;
            return lh.endsWith('px') ? Math.round((num(lh) / num(v(info, 'font-size'))) * 100) / 100 : num(lh);
          })()}
          min={0.5}
          onPreview={(n) => apply({ 'line-height': String(n) }, 'preview')}
          onCommit={(n) => apply({ 'line-height': n === null ? '' : String(n) }, 'commit')}
        />
        <ScrubNumber
          label="Espaço"
          step={0.1}
          value={v(info, 'letter-spacing') === 'normal' ? 0 : num(v(info, 'letter-spacing'))}
          onPreview={(n) => apply({ 'letter-spacing': `${n}px` }, 'preview')}
          onCommit={(n) => apply({ 'letter-spacing': n ? `${n}px` : '' }, 'commit')}
        />
        <Select
          value={v(info, 'font-weight')}
          onChange={(w) => apply({ 'font-weight': w }, 'commit')}
          options={[
            ['300', 'Fina'], ['400', 'Normal'], ['500', 'Média'], ['600', 'Semi'], ['700', 'Negrito'], ['800', 'Extra'], ['900', 'Black'],
          ].map(([value, label]) => ({ value, label: `${value} · ${label}` }))}
        />
      </div>
      <Row label="Cor">
        <ColorField value={v(info, 'color')} swatches={swatches} allowNone={false} onPreview={(c) => apply({ color: c }, 'preview')} onCommit={(c) => apply({ color: c }, 'commit')} />
      </Row>
      <Row label="Alinhar">
        <Segmented
          value={['left', 'start'].includes(align) ? 'left' : align}
          onChange={(a) => apply({ 'text-align': a }, 'commit')}
          options={[
            { value: 'left', label: <AlignLeft size={14} />, title: 'Esquerda' },
            { value: 'center', label: <AlignCenter size={14} />, title: 'Centro' },
            { value: 'right', label: <AlignRight size={14} />, title: 'Direita' },
            { value: 'justify', label: <AlignJustify size={14} />, title: 'Justificado' },
          ]}
        />
      </Row>
      <Row label="Estilo">
        <div className="row-pair">
          <Segmented
            value={transform === 'uppercase' ? 'uppercase' : transform === 'lowercase' ? 'lowercase' : 'none'}
            onChange={(t) => apply({ 'text-transform': t === 'none' ? '' : t }, 'commit')}
            options={[
              { value: 'none', label: 'Aa', title: 'Normal' },
              { value: 'uppercase', label: 'AA', title: 'MAIÚSCULAS' },
              { value: 'lowercase', label: 'aa', title: 'minúsculas' },
            ]}
          />
          <button
            className={`icon-btn ${v(info, 'font-style') === 'italic' ? 'on' : ''}`}
            title="Itálico"
            onClick={() => apply({ 'font-style': v(info, 'font-style') === 'italic' ? '' : 'italic' }, 'commit')}
          >
            <Italic size={14} />
          </button>
          <button
            className={`icon-btn ${v(info, 'text-decoration-line').includes('underline') ? 'on' : ''}`}
            title="Sublinhado"
            onClick={() => apply({ 'text-decoration-line': v(info, 'text-decoration-line').includes('underline') ? '' : 'underline' }, 'commit')}
          >
            <Underline size={14} />
          </button>
        </div>
      </Row>
    </Section>
  );
}
