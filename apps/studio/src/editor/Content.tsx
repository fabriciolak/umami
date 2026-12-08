// Modo Conteúdo: edita textos, links e imagens por formulário, seção por seção, sem mexer no layout.
// É o que o cliente usa no dia a dia; a página ao lado fica como o visitante vê.
import { useEffect, useState } from 'react';
import { ChevronRight, Image as ImageIcon, Link2, Type, Upload } from 'lucide-react';
import type { Field, FieldSection } from '../shared/protocol';
import { ScrollArea } from './ScrollArea';
import { uploadImage } from './server';

function Texto({ f, onText, onFocus }: { f: Field; onText: (t: string) => void; onFocus: () => void }) {
  const [v, setV] = useState(f.value);
  useEffect(() => setV(f.value), [f.value]);
  const commit = () => v !== f.value && onText(v);
  const props = {
    id: `f-${f.id}`,
    value: v,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV(e.target.value),
    onBlur: commit,
    onFocus,
  };
  return f.long ? (
    <textarea className="ed-input" rows={3} {...props} />
  ) : (
    <input className="ed-input" {...props} onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()} />
  );
}

function Campo({ f, onText, onAttr, onFocus, toast }: {
  f: Field; onText: (id: string, t: string) => void; onAttr: (id: string, name: string, v: string) => void; onFocus: (id: string) => void; toast: (m: string) => void;
}) {
  const Icon = f.kind === 'image' ? ImageIcon : f.kind === 'link' ? Link2 : Type;
  const [href, setHref] = useState(f.href || '');
  const [alt, setAlt] = useState(f.alt || '');
  useEffect(() => setHref(f.href || ''), [f.href]);
  useEffect(() => setAlt(f.alt || ''), [f.alt]);
  return (
    <div className="ed-field">
      <label className="ed-field-label" htmlFor={`f-${f.id}`}>
        <Icon size={12} /> {f.label}
      </label>
      {f.kind === 'image' ? (
        <div className="ed-img-field">
          {f.value && <img src={f.value} alt="" />}
          <label className="ed-btn ed-btn-sm">
            <Upload size={13} /> Trocar imagem
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const url = await uploadImage(file);
                  onAttr(f.id, 'src', url);
                } catch (err) {
                  toast(`Não deu para enviar: ${(err as Error).message}`);
                }
              }}
            />
          </label>
          <input
            id={`f-${f.id}`}
            className="ed-input"
            placeholder="Descrição da imagem (para quem não enxerga)"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            onFocus={() => onFocus(f.id)}
            onBlur={() => alt !== (f.alt || '') && onAttr(f.id, 'alt', alt)}
          />
        </div>
      ) : (
        <>
          {(f.kind === 'text' || f.value) && <Texto f={f} onText={(t) => onText(f.id, t)} onFocus={() => onFocus(f.id)} />}
          {f.kind === 'link' && (
            <input
              id={f.value ? undefined : `f-${f.id}`}
              className="ed-input mono"
              placeholder="https:// ou #secao"
              aria-label={`Endereço do ${f.label.toLowerCase()}`}
              value={href}
              onChange={(e) => setHref(e.target.value)}
              onFocus={() => onFocus(f.id)}
              onBlur={() => href !== (f.href || '') && onAttr(f.id, 'href', href)}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            />
          )}
        </>
      )}
    </div>
  );
}

export function Content({ pagina, caminho, sections, onText, onAttr, onFocus, toast }: {
  pagina: string;
  caminho: string;
  sections: FieldSection[] | null;
  onText: (id: string, t: string) => void;
  onAttr: (id: string, name: string, v: string) => void;
  onFocus: (id: string) => void;
  toast: (m: string) => void;
}) {
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <div className="ed-sections">
      <div className="ed-panel-head">
        <div className="ed-panel-title">
          <strong>{pagina}</strong>
          <span>{caminho}</span>
        </div>
      </div>
      <ScrollArea className="ed-sections-body">
        {!sections && <p className="ed-empty">Carregando o conteúdo…</p>}
        {sections?.length === 0 && <p className="ed-empty">Nada para editar aqui.</p>}
        {sections?.map((s) => {
          const on = aberta === s.id;
          return (
            <div key={s.id} className={`ed-csec ${on ? 'on' : ''}`}>
              <button
                className="ed-csec-head"
                aria-expanded={on}
                onClick={() => {
                  setAberta(on ? null : s.id);
                  if (!on) onFocus(s.id);
                }}
              >
                <ChevronRight size={13} className="ed-csec-caret" />
                <span className="ed-row-label">{s.label.replace(/^Seção · /, '')}</span>
                <span className="ed-count">{s.fields.length}</span>
              </button>
              {on && (
                <div className="ed-csec-body">
                  {s.fields.length === 0 && <p className="ed-empty">Esta seção não tem texto, link ou imagem para editar.</p>}
                  {s.fields.map((f) => (
                    <Campo key={f.id} f={f} onText={onText} onAttr={onAttr} onFocus={onFocus} toast={toast} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </ScrollArea>
    </div>
  );
}
