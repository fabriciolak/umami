// Phase 2 panels: cuts & masks (any element) and edge transitions (sections).
import { useState } from 'react';
import type { ElementInfo, StylePhase } from '../../shared/protocol';
import {
  CLIP_PRESETS, clipCss, EDGE_PATHS, EDGE_SHAPES, type BlendCfg, type ClipCfg, type EdgeCfg, type EdgeShape, type FadeCfg,
} from '../../shared/shapes';
import { ColorField, Row, ScrubNumber, Section, Segmented, Slider, type Swatch } from '../fields';

type SetClip = (clip: ClipCfg | null, fade: FadeCfg | null, phase: StylePhase, scope?: 'all' | 'bg') => void;
export type SetBlend = (cfg: BlendCfg | null, phase: StylePhase) => void;
type SetEdge = (edge: 'top' | 'bottom', cfg: EdgeCfg | null, phase: StylePhase) => void;

function ClipThumb({ id }: { id: ClipCfg['id'] }) {
  const p = CLIP_PRESETS.find((x) => x.id === id)!;
  const c = clipCss({ id, amount: id === 'hole' ? 9 : Math.max(4, Math.round(p.def * (p.unit === 'px' ? 0.3 : 1))) });
  return (
    <span
      className="clip-thumb"
      style={{
        clipPath: c.clip || undefined,
        WebkitMask: c.mask || undefined,
        mask: c.mask || undefined,
        opacity: id === 'none' ? 0.35 : 1,
      }}
    />
  );
}

export function CutPanel({ info, setClip }: { info: ElementInfo; setClip: SetClip }) {
  const clip = info.decor?.clip || { id: 'none', amount: 0 };
  const fade = info.decor?.fade || { dir: 'none', amount: 30 };
  const preset = CLIP_PRESETS.find((p) => p.id === clip.id) || CLIP_PRESETS[0];
  const maskCut = !!clipCss(clip as ClipCfg).mask;
  const isOn = clip.id !== 'none' || fade.dir !== 'none';
  const scope = info.decor?.scope || 'all';
  const canSplit = info.kind === 'container' || info.kind === 'section' || info.kind === 'button';
  return (
    <Section title="Recorte e máscara" defaultOpen={isOn}>
      {canSplit && (
        <Row label="Aplicar em" hint="Só o fundo: corta a forma do card sem cortar textos e ícones de dentro">
          <Segmented
            value={scope}
            onChange={(sc) => setClip(clip.id === 'none' ? null : (clip as ClipCfg), fade.dir === 'none' ? null : (fade as FadeCfg), 'commit', sc)}
            options={[
              { value: 'all', label: info.kind === 'section' ? 'Seção inteira' : 'Card inteiro' },
              { value: 'bg', label: 'Só o fundo' },
            ]}
          />
        </Row>
      )}
      <div className="clip-grid">
        {CLIP_PRESETS.map((p) => (
          <button
            key={p.id}
            className={p.id === clip.id ? 'on' : ''}
            title={p.label}
            onClick={() => setClip(p.id === 'none' ? null : { id: p.id, amount: p.def, x: 50, y: 50 }, fade.dir === 'none' ? null : (fade as FadeCfg), 'commit')}
          >
            <ClipThumb id={p.id} />
            <span>{p.label}</span>
          </button>
        ))}
      </div>
      {clip.id !== 'none' && preset.max > 0 && (
        <Row label="Intensidade">
          <Slider
            value={clip.amount}
            min={0}
            max={preset.max}
            unit={preset.unit}
            onPreview={(n) => setClip({ ...(clip as ClipCfg), amount: n }, null, 'preview')}
            onCommit={(n) => setClip({ ...(clip as ClipCfg), amount: n }, null, 'commit')}
          />
        </Row>
      )}
      {clip.id === 'hole' && (
        <div className="sides-grid">
          <ScrubNumber label="X" unit="%" value={clip.x ?? 50} min={0} max={100} onPreview={(n) => setClip({ ...(clip as ClipCfg), x: n }, null, 'preview')} onCommit={(n) => setClip({ ...(clip as ClipCfg), x: n ?? 50 }, null, 'commit')} />
          <ScrubNumber label="Y" unit="%" value={clip.y ?? 50} min={0} max={100} onPreview={(n) => setClip({ ...(clip as ClipCfg), y: n }, null, 'preview')} onCommit={(n) => setClip({ ...(clip as ClipCfg), y: n ?? 50 }, null, 'commit')} />
        </div>
      )}
      <Row label="Esmaecer" hint="A borda some suavemente">
        <Segmented<FadeCfg['dir']>
          value={maskCut ? 'none' : fade.dir}
          onChange={(d) => setClip(clip.id === 'none' ? null : (clip as ClipCfg), d === 'none' ? null : { dir: d, amount: fade.amount || 30 }, 'commit')}
          options={[
            { value: 'none', label: '—', title: 'Sem esmaecer' },
            { value: 'bottom', label: '↓', title: 'Embaixo' },
            { value: 'top', label: '↑', title: 'Em cima' },
            { value: 'left', label: '←', title: 'Esquerda' },
            { value: 'right', label: '→', title: 'Direita' },
            { value: 'edges', label: '◌', title: 'Todas as bordas' },
          ]}
        />
      </Row>
      {maskCut && <p className="hint">Esse recorte já usa a máscara, então o esmaecer fica desligado com ele.</p>}
      {!maskCut && fade.dir !== 'none' && (
        <Row label="Quanto">
          <Slider
            value={fade.amount}
            min={5}
            max={100}
            unit="%"
            onPreview={(n) => setClip(clip.id === 'none' ? null : (clip as ClipCfg), { ...(fade as FadeCfg), amount: n }, 'preview')}
            onCommit={(n) => setClip(clip.id === 'none' ? null : (clip as ClipCfg), { ...(fade as FadeCfg), amount: n }, 'commit')}
          />
        </Row>
      )}
      {clip.id !== 'none' && !maskCut && info.computed['box-shadow'] !== 'none' && (
        <p className="hint">O recorte também corta a sombra deste elemento.</p>
      )}
    </Section>
  );
}

function EdgeThumb({ shape }: { shape: EdgeShape }) {
  if (shape === 'fade') return <span className="edge-thumb fade" />;
  return (
    <svg className="edge-thumb" viewBox="0 0 1200 120" preserveAspectRatio="none">
      <path d={EDGE_PATHS[shape]} />
    </svg>
  );
}

function EdgeEditor({ edge, cfg, neighbor, swatches, setEdge }: { edge: 'top' | 'bottom'; cfg: EdgeCfg | null; neighbor: string; swatches: Swatch[]; setEdge: SetEdge }) {
  const [open, setOpen] = useState(!!cfg);
  const def: EdgeCfg = { shape: 'fade', height: 160, color: null, strength: 100, flip: false };
  const cur = cfg || def;
  const set = (patch: Partial<EdgeCfg>, phase: StylePhase) => setEdge(edge, { ...cur, ...patch }, phase);
  return (
    <div className="edge-editor">
      <div className="edge-head">
        <span className="row-label">{edge === 'top' ? 'Em cima (com a seção anterior)' : 'Embaixo (com a próxima seção)'}</span>
        {cfg ? (
          <button className="link-btn" onClick={() => (setEdge(edge, null, 'commit'), setOpen(false))}>tirar</button>
        ) : (
          <button className="link-btn" onClick={() => (setOpen(true), setEdge(edge, def, 'commit'))}>+ adicionar</button>
        )}
      </div>
      {open && cfg && (
        <>
          <div className="edge-grid">
            {EDGE_SHAPES.map((s) => (
              <button key={s.id} className={s.id === cur.shape ? 'on' : ''} title={s.label} onClick={() => set({ shape: s.id, height: s.id === 'fade' ? Math.max(cur.height, 120) : Math.min(cur.height, 120) }, 'commit')}>
                <EdgeThumb shape={s.id} />
                <span>{s.label}</span>
              </button>
            ))}
          </div>
          <Row label="Altura">
            <Slider value={cur.height} min={8} max={600} unit="px" onPreview={(n) => set({ height: n }, 'preview')} onCommit={(n) => set({ height: n }, 'commit')} />
          </Row>
          <Row label="Força">
            <Slider value={cur.strength} min={0} max={100} unit="%" onPreview={(n) => set({ strength: n }, 'preview')} onCommit={(n) => set({ strength: n }, 'commit')} />
          </Row>
          <Row label="Cor" hint="Automática = a cor da seção vizinha">
            <div className="row-pair">
              <Segmented
                value={cur.color ? 'custom' : 'auto'}
                onChange={(m) => set({ color: m === 'auto' ? null : neighbor }, 'commit')}
                options={[
                  { value: 'auto', label: 'Auto' },
                  { value: 'custom', label: 'Escolher' },
                ]}
              />
            </div>
          </Row>
          {cur.color && (
            <Row label="">
              <ColorField value={cur.color} swatches={swatches} allowNone={false} onPreview={(c) => set({ color: c }, 'preview')} onCommit={(c) => set({ color: c }, 'commit')} />
            </Row>
          )}
          {cur.shape !== 'fade' && (
            <Row label="Espelhar">
              <Segmented
                value={cur.flip ? 'y' : 'n'}
                onChange={(v) => set({ flip: v === 'y' }, 'commit')}
                options={[
                  { value: 'n', label: 'Não' },
                  { value: 'y', label: 'Sim' },
                ]}
              />
            </Row>
          )}
        </>
      )}
    </div>
  );
}

export function EdgesPanel({ info, setEdge, swatches }: { info: ElementInfo; setEdge: SetEdge; swatches: Swatch[] }) {
  const d = info.decor;
  if (!d) return null;
  return (
    <Section title="Transição entre seções" defaultOpen={!!(d.edges.top || d.edges.bottom)}>
      <p className="hint">Funde esta seção com a vizinha: degradê suave ou uma forma (onda, curva, diagonal…).</p>
      <EdgeEditor edge="top" cfg={d.edges.top} neighbor={d.neighbor.top} swatches={swatches} setEdge={setEdge} />
      <EdgeEditor edge="bottom" cfg={d.edges.bottom} neighbor={d.neighbor.bottom} swatches={swatches} setEdge={setEdge} />
    </Section>
  );
}

/** Degradê entre seções: esta (ou as selecionadas) vira um degradê contínuo com a de baixo. */
export function BlendPanel({ info, setBlend, swatches }: { info: ElementInfo; setBlend: SetBlend; swatches: Swatch[] }) {
  const d = info.decor;
  if (!d) return null;
  const cfg = d.blend || null;
  const def: BlendCfg = { amount: 45, color: null, glow: 0 };
  const cur = cfg || def;
  const set = (patch: Partial<BlendCfg>, phase: StylePhase) => setBlend({ ...cur, ...patch }, phase);
  const many = (info.multi?.count || 1) > 1;
  return (
    <Section title="Degradê entre seções" defaultOpen={!!cfg || many}>
      <p className="hint">
        {many
          ? 'As seções selecionadas viram um degradê só, sem a linha da emenda.'
          : 'Esta seção e a de baixo viram um degradê só, sem a linha da emenda. Dica: selecione duas seções com ⇧.'}
      </p>
      {!cfg ? (
        <button className="btn btn-sm blend-add" disabled={!d.canBlend} onClick={() => setBlend(def, 'commit')}>
          <span className="blend-swatch" style={{ background: `linear-gradient(to bottom, ${d.neighbor.top}, ${d.neighbor.bottom})` }} />
          {d.canBlend ? 'Ligar o degradê' : 'Não tem seção embaixo'}
        </button>
      ) : (
        <>
          <Row label="Intensidade" hint="Quanto de cada seção vira degradê">
            <Slider value={cur.amount} min={5} max={100} unit="%" onPreview={(n) => set({ amount: n }, 'preview')} onCommit={(n) => set({ amount: n }, 'commit')} />
          </Row>
          <Row label="Brilho" hint="Uma luz na emenda, estilo aurora">
            <Slider value={cur.glow} min={0} max={100} unit="%" onPreview={(n) => set({ glow: n }, 'preview')} onCommit={(n) => set({ glow: n }, 'commit')} />
          </Row>
          <Row label="Cor do meio" hint="Auto = a mistura das duas seções">
            <Segmented
              value={cur.color ? 'custom' : 'auto'}
              onChange={(m) => set({ color: m === 'auto' ? null : swatches[0]?.value || '#7c3aed' }, 'commit')}
              options={[
                { value: 'auto', label: 'Auto' },
                { value: 'custom', label: 'Escolher' },
              ]}
            />
          </Row>
          {cur.color && (
            <Row label="">
              <ColorField value={cur.color} swatches={swatches} allowNone={false} onPreview={(c) => set({ color: c }, 'preview')} onCommit={(c) => set({ color: c }, 'commit')} />
            </Row>
          )}
          <button className="link-btn" onClick={() => setBlend(null, 'commit')}>tirar o degradê</button>
        </>
      )}
    </Section>
  );
}
