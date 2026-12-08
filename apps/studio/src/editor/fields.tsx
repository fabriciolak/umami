// Inspector field primitives. Every field supports live preview (while dragging/typing)
// and a single commit (one undo step).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Link2, Link2Off } from 'lucide-react';
import type { StylePhase } from '../shared/protocol';

export type Apply = (styles: Record<string, string>, phase: StylePhase) => void;

// ── Color utils ──
export function parseColor(c: string): { hex: string; alpha: number } {
  if (!c || c === 'transparent') return { hex: '#000000', alpha: 0 };
  if (c.startsWith('#')) {
    let h = c.slice(1);
    if (h.length === 3) h = h.split('').map((x) => x + x).join('');
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { hex: '#' + h.slice(0, 6).toLowerCase(), alpha: a };
  }
  const m = c.match(/[\d.]+/g);
  if (!m || m.length < 3) return { hex: '#000000', alpha: 1 };
  const hex = '#' + m.slice(0, 3).map((n) => Math.round(+n).toString(16).padStart(2, '0')).join('');
  return { hex, alpha: m.length >= 4 ? +m[3] : 1 };
}

export function toCss(hex: string, alpha: number): string {
  if (alpha >= 1) return hex;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.round(alpha * 100) / 100})`;
}

export const num = (v: string | undefined) => {
  const n = parseFloat(v || '');
  return Number.isFinite(n) ? n : 0;
};

// ── Layout primitives ──
const SECTION_KEY = 'es-sections';
function readOpenSections(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(SECTION_KEY) || '{}');
  } catch {
    return {};
  }
}

/** Collapsible inspector section. Closed unless the user opened it before (remembered). */
export function Section({ title, children, right }: { title: string; children: ReactNode; defaultOpen?: boolean; right?: ReactNode }) {
  const [open, setOpenState] = useState(() => readOpenSections()[title] !== false);
  const setOpen = (fn: (o: boolean) => boolean) =>
    setOpenState((o) => {
      const next = fn(o);
      try {
        localStorage.setItem(SECTION_KEY, JSON.stringify({ ...readOpenSections(), [title]: next }));
      } catch {}
      return next;
    });
  return (
    <section className="ins-section">
      <header>
        <button className="ins-section-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <ChevronDown size={13} style={{ transform: open ? 'none' : 'rotate(-90deg)' }} />
          {title}
        </button>
        {right}
      </header>
      {open && <div className="ins-section-body">{children}</div>}
    </section>
  );
}

export function Row({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="row" title={hint}>
      <span className="row-label">{label}</span>
      <div className="row-control">{children}</div>
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: ReactNode; title?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={o.value} className={o.value === value ? 'on' : ''} title={o.title} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Select({ value, options, onChange }: { value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <select className="select" value={value} onChange={(e) => onChange(e.target.value)}>
      {!options.some((o) => o.value === value) && <option value={value}>{value || '—'}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

// ── Scrub number: drag the label, arrows, or type (accepts units) ──
export function ScrubNumber({
  label,
  value,
  unit = 'px',
  min = -Infinity,
  max = Infinity,
  step = 1,
  onPreview,
  onCommit,
  title,
  placeholder,
}: {
  label?: ReactNode;
  value: number | null; // null = auto/empty
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  onPreview: (v: number) => void;
  onCommit: (v: number | null, raw?: string) => void;
  title?: string;
  placeholder?: string;
}) {
  const fmt = (v: number | null) => (v === null ? '' : String(Math.round(v * 100) / 100));
  const [text, setText] = useState(fmt(value));
  const focused = useRef(false);
  useEffect(() => {
    if (!focused.current) setText(fmt(value));
  }, [value]);
  const clamp = (v: number) => Math.min(max, Math.max(min, v));

  const onLabelDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const start = e.clientX;
    const base = value ?? 0;
    let last = base;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    document.body.classList.add('scrubbing');
    const move = (ev: PointerEvent) => {
      const mult = ev.shiftKey ? 10 : ev.altKey ? 0.1 : 1;
      const raw = base + ((ev.clientX - start) / 2) * step * mult;
      const prec = step * (ev.altKey ? 0.1 : 1);
      last = clamp(Math.round(Math.round(raw / prec) * prec * 100) / 100);
      setText(fmt(last));
      onPreview(last);
    };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      document.body.classList.remove('scrubbing');
      if (last !== base) onCommit(last);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  };

  const commitText = () => {
    const t = text.trim();
    if (!t) return onCommit(null, '');
    if (/^-?[\d.]+$/.test(t)) return onCommit(clamp(parseFloat(t)));
    onCommit(parseFloat(t) || 0, t); // e.g. "50%", "auto", "2rem"
  };

  return (
    <label className="scrub" title={title}>
      {label !== undefined && (
        <span className="scrub-label" onPointerDown={onLabelDown}>
          {label}
        </span>
      )}
      <input
        value={text}
        placeholder={placeholder ?? 'auto'}
        onFocus={(e) => {
          focused.current = true;
          e.currentTarget.select();
        }}
        onBlur={() => {
          focused.current = false;
          commitText();
        }}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const d = (e.key === 'ArrowUp' ? 1 : -1) * step * (e.shiftKey ? 10 : 1);
            const v = clamp((value ?? 0) + d);
            setText(fmt(v));
            onCommit(v);
          }
        }}
      />
      {unit && <span className="scrub-unit">{unit}</span>}
    </label>
  );
}

// ── Slider with value ──
export function Slider({
  value,
  min,
  max,
  step = 1,
  unit = '',
  onPreview,
  onCommit,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onPreview: (v: number) => void;
  onCommit: (v: number) => void;
}) {
  const [v, setV] = useState(value);
  const dragging = useRef(false);
  useEffect(() => {
    if (!dragging.current) setV(value);
  }, [value]);
  return (
    <div className="slider">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        onPointerDown={() => (dragging.current = true)}
        onChange={(e) => {
          const n = +e.target.value;
          setV(n);
          onPreview(n);
        }}
        onPointerUp={() => {
          dragging.current = false;
          onCommit(v);
        }}
        onKeyUp={() => onCommit(v)}
      />
      <span className="slider-val">
        {Math.round(v * 100) / 100}
        {unit}
      </span>
    </div>
  );
}

// ── Color with alpha + page palette ──
export interface Swatch {
  name: string;
  value: string;
}

export function ColorField({
  value,
  onPreview,
  onCommit,
  swatches = [],
  allowNone = true,
}: {
  value: string;
  onPreview: (css: string) => void;
  onCommit: (css: string) => void;
  swatches?: Swatch[];
  allowNone?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { hex, alpha } = parseColor(value);
  const [h, setH] = useState(hex);
  const [a, setA] = useState(alpha);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setH(hex);
    setA(alpha);
  }, [hex, alpha]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [open]);
  const isVar = value.startsWith('var(');

  return (
    <div className="color" ref={ref}>
      <button className="color-swatch" onClick={() => setOpen((o) => !o)} title="Escolher cor">
        <span className="checker" />
        <span style={{ background: value || 'transparent' }} />
      </button>
      <input
        className="color-hex"
        value={isVar ? value.replace(/^var\((--[\w-]+).*$/, '$1') : alpha === 0 ? 'nenhuma' : h}
        onChange={(e) => setH(e.target.value)}
        onBlur={(e) => {
          const t = e.target.value.trim();
          if (/^#?[0-9a-f]{3,8}$/i.test(t)) onCommit(toCss(t.startsWith('#') ? t : '#' + t, a || 1));
          else if (t.startsWith('--')) onCommit(`var(${t})`);
        }}
        onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
      />
      <span className="color-alpha">{Math.round(alpha * 100)}%</span>
      {open && (
        <div className="popover color-pop">
          <input
            type="color"
            value={h}
            onChange={(e) => {
              setH(e.target.value);
              onPreview(toCss(e.target.value, a || 1));
            }}
            onBlur={() => onCommit(toCss(h, a || 1))}
          />
          <div className="color-pop-row">
            <span>Opacidade</span>
            <Slider
              value={Math.round(a * 100)}
              min={0}
              max={100}
              unit="%"
              onPreview={(v) => {
                setA(v / 100);
                onPreview(toCss(h, v / 100));
              }}
              onCommit={(v) => onCommit(toCss(h, v / 100))}
            />
          </div>
          {swatches.length > 0 && (
            <>
              <span className="color-pop-title">Cores da página</span>
              <div className="color-pop-swatches">
                {swatches.map((s) => (
                  <button
                    key={s.name}
                    title={`${s.name} · ${s.value}`}
                    style={{ background: s.value }}
                    onClick={() => {
                      onCommit(s.name.startsWith('--') ? `var(${s.name})` : s.value);
                      setOpen(false);
                    }}
                  />
                ))}
              </div>
            </>
          )}
          <div className="color-pop-actions">
            {allowNone && (
              <button className="btn-ghost" onClick={() => (onCommit('transparent'), setOpen(false))}>
                Sem cor
              </button>
            )}
            <button className="btn-ghost" onClick={() => setOpen(false)}>
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── 4-sided spacing with link toggle ──
export function BoxSides({
  label,
  values,
  onPreview,
  onCommit,
}: {
  label: string;
  values: [number, number, number, number]; // top right bottom left
  onPreview: (v: [number, number, number, number]) => void;
  onCommit: (v: [number, number, number, number]) => void;
}) {
  const [linked, setLinked] = useState(values.every((v) => v === values[0]));
  const names = ['↑', '→', '↓', '←'];
  const set = (i: number, n: number, phase: 'p' | 'c') => {
    const next = [...values] as [number, number, number, number];
    if (linked) next.fill(n);
    else next[i] = n;
    phase === 'p' ? onPreview(next) : onCommit(next);
  };
  return (
    <div className="sides">
      <div className="sides-head">
        <span className="row-label">{label}</span>
        <button className="icon-btn" title={linked ? 'Lados ligados' : 'Lados separados'} onClick={() => setLinked((l) => !l)}>
          {linked ? <Link2 size={13} /> : <Link2Off size={13} />}
        </button>
      </div>
      {linked ? (
        <ScrubNumber label="⟷" value={values[0]} onPreview={(n) => set(0, n, 'p')} onCommit={(n) => set(0, n ?? 0, 'c')} />
      ) : (
        <div className="sides-grid">
          {values.map((v, i) => (
            <ScrubNumber key={i} label={names[i]} value={v} onPreview={(n) => set(i, n, 'p')} onCommit={(n) => set(i, n ?? 0, 'c')} />
          ))}
        </div>
      )}
    </div>
  );
}
