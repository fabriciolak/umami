'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { isTokenRef, type Tokens } from '@sb/schema';

export function toHex(c: string): string {
  const v = c.trim();
  if (/^#[0-9a-f]{6}$/i.test(v)) return v;
  if (/^#[0-9a-f]{3}$/i.test(v)) return `#${[...v.slice(1)].map((x) => x + x).join('')}`;
  return '#000000';
}

/** Linha do painel: rótulo, marcador de sobrescrita e botão de voltar ao desktop. */
export function Field({ label, overridden, onReset, children }: { label: string; overridden?: boolean; onReset?: () => void; children: ReactNode }) {
  return (
    <div className={`field${overridden ? ' is-overridden' : ''}`}>
      <span className="field__label">
        {overridden && <span className="override-dot" title="Diferente do desktop neste tamanho de tela" />}
        {label}
        {overridden && onReset && (
          <button type="button" className="field__reset" title="Voltar ao desktop" onClick={onReset}>
            <RotateCcw size={11} />
          </button>
        )}
      </span>
      <div className="field__control">{children}</div>
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T | undefined;
  options: { value: T; label: ReactNode; title?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="segmented" role="radiogroup">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          title={o.title ?? (typeof o.label === 'string' ? o.label : undefined)}
          className={value === o.value ? 'is-active' : ''}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Select<T extends string>({
  value,
  options,
  onChange,
  placeholder,
}: {
  value: T | undefined;
  options: { value: T; label: string }[];
  onChange: (v: T | undefined) => void;
  placeholder?: string;
}) {
  return (
    <select className="input" value={value ?? ''} onChange={(e) => onChange((e.target.value || undefined) as T | undefined)}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/** Texto que só confirma no blur ou Enter, para não gerar uma operação por tecla. */
export function TextInput({
  value,
  onCommit,
  multiline,
  placeholder,
  validate,
}: {
  value: string;
  onCommit: (v: string) => void;
  multiline?: boolean;
  placeholder?: string;
  validate?: (v: string) => string | null;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const error = validate?.(draft) ?? null;
  const commit = () => {
    if (draft !== value && !error) onCommit(draft);
  };
  const props = {
    className: `input${error ? ' is-invalid' : ''}`,
    value: draft,
    placeholder,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft(e.target.value),
    onBlur: commit,
  };
  return (
    <>
      {multiline ? (
        <textarea {...props} rows={4} />
      ) : (
        <input {...props} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
      )}
      {error && <span className="field__error">{error}</span>}
    </>
  );
}

export function NumberInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
  placeholder,
}: {
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  placeholder?: string;
}) {
  return (
    <span className="num">
      <input
        type="number"
        className="input input--num"
        value={value ?? ''}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === '') return onChange(undefined);
          const n = Number(raw);
          if (Number.isFinite(n)) onChange(Math.min(max ?? n, Math.max(min ?? n, n)));
        }}
      />
      {suffix && <span className="num__suffix">{suffix}</span>}
    </span>
  );
}

type ColorValue = string | { token: string } | undefined;

/** Cor: primeiro os tokens do site, depois "personalizada". */
export function ColorField({ value, tokens, onChange }: { value: ColorValue; tokens: Tokens; onChange: (v: ColorValue) => void }) {
  const tokenKey = isTokenRef(value) ? value.token.replace(/^color\./, '') : null;
  const literal = typeof value === 'string' ? value : null;
  return (
    <div className="color-field">
      <div className="swatches">
        {Object.entries(tokens.color).map(([k, c]) => (
          <button
            key={k}
            type="button"
            className={`swatch${tokenKey === k ? ' is-active' : ''}`}
            style={{ background: c }}
            title={k}
            aria-label={`Token ${k}`}
            onClick={() => onChange({ token: `color.${k}` })}
          />
        ))}
        <label className={`swatch swatch--custom${literal ? ' is-active' : ''}`} title="Cor personalizada" style={literal ? { background: literal } : undefined}>
          <input type="color" value={toHex(literal ?? '#888888')} onChange={(e) => onChange(e.target.value)} />
        </label>
        {value !== undefined && (
          <button type="button" className="swatch swatch--none" title="Remover" aria-label="Remover cor" onClick={() => onChange(undefined)}>
            ×
          </button>
        )}
      </div>
    </div>
  );
}

/** Espaço: token do site ou número. */
export function SpaceField({
  value,
  scale,
  onChange,
  group = 'space',
}: {
  value: number | { token: string } | undefined;
  scale: Record<string, number>;
  onChange: (v: number | { token: string } | undefined) => void;
  group?: 'space' | 'radius';
}) {
  const tokenKey = isTokenRef(value) ? value.token.split('.')[1] : undefined;
  return (
    <span className="space-field">
      <select
        className="input"
        value={tokenKey ?? (typeof value === 'number' ? '__custom' : '')}
        onChange={(e) => {
          const v = e.target.value;
          if (!v) onChange(undefined);
          else if (v === '__custom') onChange(isTokenRef(value) ? scale[tokenKey!] ?? 0 : value ?? 0);
          else onChange({ token: `${group}.${v}` });
        }}
      >
        <option value="">—</option>
        {Object.entries(scale).map(([k, n]) => (
          <option key={k} value={k}>
            {k} · {n}
          </option>
        ))}
        <option value="__custom">personalizado</option>
      </select>
      {typeof value === 'number' && <NumberInput value={value} min={0} max={640} onChange={(n) => onChange(n ?? 0)} suffix="px" />}
    </span>
  );
}
