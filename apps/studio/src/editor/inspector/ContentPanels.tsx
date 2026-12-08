// Content-level panels: image source, link, icon, and the raw "Avançado" escape hatch.
import { useEffect, useState } from 'react';
import { Shapes, Upload } from 'lucide-react';
import { IconPicker, type IconPick } from '../IconPicker';
import type { ElementInfo } from '../../shared/protocol';
import { ColorField, num, Row, ScrubNumber, Section, Segmented, type Apply, type Swatch } from '../fields';
import { uploadImage } from '../server';
import { v } from './StylePanels';

type SetAttr = (name: string, value: string | null) => void;

export function ImagePanel({ info, apply, setAttr }: { info: ElementInfo; apply: Apply; setAttr: SetAttr }) {
  const [url, setUrl] = useState('');
  const [alt, setAlt] = useState(info.attrs.alt || '');
  useEffect(() => setAlt(info.attrs.alt || ''), [info.id, info.attrs.alt]);
  const fit = v(info, 'object-fit') || 'fill';
  return (
    <Section title="Imagem">
      <div className="row-pair">
        <label className="btn btn-sm file-btn">
          <Upload size={13} /> Trocar foto
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setAttr('src', await uploadImage(f));
            }}
          />
        </label>
        <input
          className="input"
          placeholder="ou cole um link…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && url.trim()) {
              setAttr('src', url.trim());
              setUrl('');
            }
          }}
        />
      </div>
      <Row label="Ajuste">
        <Segmented
          value={fit === 'contain' ? 'contain' : fit === 'cover' ? 'cover' : 'fill'}
          onChange={(f) => apply({ 'object-fit': f === 'fill' ? '' : f }, 'commit')}
          options={[
            { value: 'cover', label: 'Preencher' },
            { value: 'contain', label: 'Caber' },
            { value: 'fill', label: 'Esticar' },
          ]}
        />
      </Row>
      <Row label="Descrição" hint="Texto alternativo (acessibilidade e SEO)">
        <input className="input" value={alt} onChange={(e) => setAlt(e.target.value)} onBlur={() => alt !== info.attrs.alt && setAttr('alt', alt)} />
      </Row>
    </Section>
  );
}

export function LinkPanel({ info, setAttr }: { info: ElementInfo; setAttr: SetAttr }) {
  const [href, setHref] = useState(info.href || '');
  useEffect(() => setHref(info.href || ''), [info.id, info.href]);
  return (
    <Section title="Link">
      <Row label="Vai para">
        <input
          className="input"
          value={href}
          placeholder="#secao, https://… ou wa.me/…"
          onChange={(e) => setHref(e.target.value)}
          onBlur={() => href !== info.href && setAttr('href', href)}
          onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
        />
      </Row>
      <Row label="Nova aba">
        <Segmented
          value={info.attrs.target === '_blank' ? 'y' : 'n'}
          onChange={(x) => {
            setAttr('target', x === 'y' ? '_blank' : null);
            if (x === 'y') setAttr('rel', 'noopener');
          }}
          options={[
            { value: 'n', label: 'Não' },
            { value: 'y', label: 'Sim' },
          ]}
        />
      </Row>
    </Section>
  );
}

export function IconPanel({
  info, apply, setAttr, swatches, onReplace,
}: { info: ElementInfo; apply: Apply; setAttr: SetAttr; swatches: Swatch[]; onReplace: (p: IconPick) => void }) {
  const size = num(info.computed['--box-width']);
  const [picking, setPicking] = useState(false);
  return (
    <Section title="Ícone">
      <button className="btn btn-sm ip-swap" onClick={() => setPicking((x) => !x)}>
        <Shapes size={13} /> {picking ? 'Fechar a galeria' : info.multi ? `Trocar os ${info.multi.count} ícones` : 'Trocar ícone'}
      </button>
      {picking && <IconPicker autoFocus onPick={onReplace} hint="Mantém o tamanho, a cor e o lugar. ⌘Z desfaz." />}
      <Row label="Cor">
        <ColorField value={v(info, 'color')} swatches={swatches} allowNone={false} onPreview={(c) => apply({ color: c }, 'preview')} onCommit={(c) => apply({ color: c }, 'commit')} />
      </Row>
      <Row label="Tamanho">
        <ScrubNumber value={size} min={4} onPreview={(n) => apply({ width: `${n}px`, height: `${n}px` }, 'preview')} onCommit={(n) => apply({ width: `${n ?? 24}px`, height: `${n ?? 24}px` }, 'commit')} />
      </Row>
      <Row label="Traço">
        <ScrubNumber
          value={num(info.attrs['stroke-width']) || 2}
          unit=""
          step={0.25}
          min={0.25}
          max={6}
          onPreview={() => {}}
          onCommit={(n) => setAttr('stroke-width', String(n ?? 2))}
        />
      </Row>
    </Section>
  );
}

export function AdvancedPanel({ info, setAttr, setCssText }: { info: ElementInfo; setAttr: SetAttr; setCssText: (css: string) => void }) {
  const [id, setId] = useState(info.htmlId);
  const [cls, setCls] = useState(info.className);
  const [css, setCss] = useState(info.cssText);
  useEffect(() => {
    setId(info.htmlId);
    setCls(info.className);
    setCss(info.cssText);
  }, [info.id, info.htmlId, info.className, info.cssText]);
  return (
    <Section title="Avançado" defaultOpen={false}>
      <Row label="ID (âncora)">
        <input className="input mono" value={id} onChange={(e) => setId(e.target.value)} onBlur={() => id !== info.htmlId && setAttr('id', id || null)} />
      </Row>
      <Row label="Classes">
        <input className="input mono" value={cls} onChange={(e) => setCls(e.target.value)} onBlur={() => cls !== info.className && setAttr('class', cls || null)} />
      </Row>
      <label className="row-label">CSS deste elemento</label>
      <textarea
        className="textarea mono"
        spellCheck={false}
        value={css}
        onChange={(e) => setCss(e.target.value)}
        onBlur={() => css !== info.cssText && setCssText(css)}
        placeholder="ex: letter-spacing: -0.02em;"
      />
    </Section>
  );
}
