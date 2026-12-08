// "Movimento" tab: enter / hover / loop / scroll motion for the selected element.
import { Play } from 'lucide-react';
import type { ElementInfo } from '../../shared/protocol';
import {
  ENTER_TYPES, HOVER_TYPES, LOOP_TYPES, SCROLL_TYPES, type EnterType, type HoverType, type LoopType, type Motion, type ScrollType,
} from '../../fx/motion';
import { Row, Section, Segmented, Slider } from '../fields';

const DEF: Required<Motion> = {
  enter: { type: 'none', dur: 800, delay: 0, split: 'none', stagger: 40 },
  hover: { type: 'none', amount: 0 },
  loop: { type: 'none', dur: 4, amount: 0, floorShadow: false },
  scroll: { type: 'none', amount: 0 },
};

function Chips<T extends string>({ value, items, onPick }: { value: T; items: { id: T; label: string }[]; onPick: (id: T) => void }) {
  return (
    <div className="motion-chips">
      {items.map((i) => (
        <button key={i.id} className={i.id === value ? 'on' : ''} onClick={() => onPick(i.id)}>
          {i.label}
        </button>
      ))}
    </div>
  );
}

export function MotionPanel({ info, setMotion, play }: { info: ElementInfo; setMotion: (m: Motion | null) => void; play: () => void }) {
  const m: Required<Motion> = {
    enter: { ...DEF.enter, ...info.motion?.enter },
    hover: { ...DEF.hover, ...info.motion?.hover },
    loop: { ...DEF.loop, ...info.motion?.loop },
    scroll: { ...DEF.scroll, ...info.motion?.scroll },
  };
  const isText = info.kind === 'text' || info.kind === 'button';
  const set = (patch: Partial<Motion>) => setMotion({ ...m, ...patch });
  const any = m.enter.type !== 'none' || m.hover.type !== 'none' || m.loop.type !== 'none' || m.scroll.type !== 'none';
  const hoverDef = HOVER_TYPES.find((h) => h.id === m.hover.type)!;
  const loopDef = LOOP_TYPES.find((h) => h.id === m.loop.type)!;
  const scrollDef = SCROLL_TYPES.find((h) => h.id === m.scroll.type)!;

  return (
    <>
      <div className="motion-bar">
        <button className="btn btn-sm" disabled={!any} onClick={play} title="Roda o movimento deste elemento por alguns segundos">
          <Play size={13} /> Testar
        </button>
        <span className="hint">Ou aperte <strong>Ver</strong> lá em cima para ver a página inteira como o visitante.</span>
      </div>

      <Section title="Ao aparecer na tela">
        <Chips<EnterType> value={m.enter.type} items={ENTER_TYPES} onPick={(t) => set({ enter: { ...m.enter, type: t } })} />
        {m.enter.type !== 'none' && (
          <>
            <Row label="Duração">
              <Slider value={m.enter.dur} min={150} max={3000} step={50} unit="ms" onPreview={() => {}} onCommit={(n) => set({ enter: { ...m.enter, dur: n } })} />
            </Row>
            <Row label="Esperar">
              <Slider value={m.enter.delay} min={0} max={3000} step={50} unit="ms" onPreview={() => {}} onCommit={(n) => set({ enter: { ...m.enter, delay: n } })} />
            </Row>
            {isText && (
              <Row label="Por partes" hint="Cada palavra ou letra entra uma depois da outra">
                <Segmented
                  value={m.enter.split}
                  onChange={(s) => set({ enter: { ...m.enter, split: s } })}
                  options={[
                    { value: 'none', label: 'Tudo junto' },
                    { value: 'words', label: 'Palavras' },
                    { value: 'letters', label: 'Letras' },
                  ]}
                />
              </Row>
            )}
            {isText && m.enter.split !== 'none' && (
              <Row label="Intervalo">
                <Slider value={m.enter.stagger} min={10} max={300} step={5} unit="ms" onPreview={() => {}} onCommit={(n) => set({ enter: { ...m.enter, stagger: n } })} />
              </Row>
            )}
          </>
        )}
      </Section>

      <Section title="Ao passar o mouse" defaultOpen={m.hover.type !== 'none'}>
        <Chips<HoverType>
          value={m.hover.type}
          items={HOVER_TYPES}
          onPick={(t) => set({ hover: { type: t, amount: HOVER_TYPES.find((h) => h.id === t)!.def } })}
        />
        {m.hover.type !== 'none' && (
          <Row label="Intensidade">
            <Slider value={m.hover.amount} min={1} max={hoverDef.max} unit={hoverDef.unit} onPreview={() => {}} onCommit={(n) => set({ hover: { ...m.hover, amount: n } })} />
          </Row>
        )}
        {m.hover.type === 'tilt-3d' && <p className="hint">Inclina seguindo o mouse, com a sombra andando para o lado oposto.</p>}
      </Section>

      <Section title="Em loop (sozinho)" defaultOpen={m.loop.type !== 'none'}>
        <Chips<LoopType>
          value={m.loop.type}
          items={LOOP_TYPES}
          onPick={(t) => {
            const d = LOOP_TYPES.find((h) => h.id === t)!;
            set({ loop: { type: t, amount: d.def, dur: d.dur || 4, floorShadow: m.loop.floorShadow } });
          }}
        />
        {m.loop.type !== 'none' && (
          <>
            <Row label="Intensidade">
              <Slider value={m.loop.amount} min={1} max={loopDef.max} unit={loopDef.unit} onPreview={() => {}} onCommit={(n) => set({ loop: { ...m.loop, amount: n } })} />
            </Row>
            <Row label="Velocidade" hint="Segundos por volta (menor = mais rápido)">
              <Slider value={m.loop.dur} min={0.5} max={30} step={0.5} unit="s" onPreview={() => {}} onCommit={(n) => set({ loop: { ...m.loop, dur: n } })} />
            </Row>
            {['spin-3d', 'sway-3d', 'float'].includes(m.loop.type) && (
              <Row label="Sombra no chão" hint="Uma sombra embaixo que acompanha o movimento">
                <Segmented
                  value={m.loop.floorShadow ? 'y' : 'n'}
                  onChange={(v) => set({ loop: { ...m.loop, floorShadow: v === 'y' } })}
                  options={[
                    { value: 'n', label: 'Não' },
                    { value: 'y', label: 'Sim' },
                  ]}
                />
              </Row>
            )}
          </>
        )}
      </Section>

      <Section title="Com o scroll" defaultOpen={m.scroll.type !== 'none'}>
        <Chips<ScrollType>
          value={m.scroll.type}
          items={SCROLL_TYPES.filter((s) => !s.textOnly || isText)}
          onPick={(t) => set({ scroll: { type: t, amount: SCROLL_TYPES.find((h) => h.id === t)!.def } })}
        />
        {m.scroll.type !== 'none' && (
          <Row label="Intensidade">
            <Slider value={m.scroll.amount} min={1} max={scrollDef.max} unit={scrollDef.unit} onPreview={() => {}} onCommit={(n) => set({ scroll: { ...m.scroll, amount: n } })} />
          </Row>
        )}
        {m.scroll.type === 'curve-out' && <p className="hint">As letras sobem em arco e somem enquanto a pessoa desce a página.</p>}
        {m.scroll.type === 'follow' && <p className="hint">O elemento desce junto com o scroll, como se acompanhasse a leitura.</p>}
      </Section>
    </>
  );
}
