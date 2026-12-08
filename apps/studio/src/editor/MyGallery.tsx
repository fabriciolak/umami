// Minha galeria (aba Adicionar): tudo que você salvou — seções, blocos (card, botão, grupo) e
// "estilo + efeitos" — para usar em qualquer página, exportar num arquivo (manda pelo WhatsApp)
// e importar o que alguém te mandou. Também baixa um HTML pronto para um dev colar no site dele.
import { useEffect, useRef, useState } from 'react';
import { Code2, Download, Plus, Trash2, Upload, WandSparkles } from 'lucide-react';
import type { FxPreset, PackedItem } from '../shared/protocol';

export interface GalleryItem {
  id: string;
  name: string;
  kind?: 'section' | 'block' | 'fx';
  html?: string;
  fx?: FxPreset;
  imported?: boolean;
  createdAt: string;
}

type Shelf = 'section' | 'block' | 'fx';
const SHELVES: { id: Shelf; label: string }[] = [
  { id: 'section', label: 'Seções' },
  { id: 'block', label: 'Blocos' },
  { id: 'fx', label: 'Estilos' },
];
export const kindOfItem = (g: GalleryItem): Shelf => g.kind || 'section';

// ── arquivo .estudio.json ──
export const PACK_FORMAT = 'estudio';
const fileName = (name: string, ext: string) =>
  `${name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'galeria'}${ext}`;

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function exportPack(items: GalleryItem[], name: string) {
  const pack = {
    format: PACK_FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    items: items.map((g): PackedItem => ({ name: g.name, kind: kindOfItem(g), ...(g.fx ? { fx: g.fx } : { html: g.html }) })),
  };
  download(fileName(name, '.estudio.json'), JSON.stringify(pack, null, 1), 'application/json');
}

/** HTML for a dev: paste into any site's <body>; effects run with the runtime at the end. */
export async function exportForDev(g: GalleryItem) {
  const html = g.html || '';
  let runtime = '';
  if (/data-esfx-(motion|effect)/.test(html)) {
    runtime = await fetch('/__es_fx.js')
      .then((r) => (r.ok ? r.text() : ''))
      .catch(() => '');
  }
  const out = [
    `<!-- ${g.name.replace(/--/g, '-')} · feito no Estúdio.`,
    `     Cole dentro do <body> do seu site. O CSS vem junto e só vale para este trecho.`,
    runtime ? `     O <script> no fim faz os efeitos rodarem: basta uma vez por página. -->` : `     Sem efeitos com script: é só HTML + CSS. -->`,
    html,
    runtime ? `<script data-esfx-runtime>${runtime.replace(/<\/script/gi, '<\\/script')}</script>` : '',
    '',
  ].join('\n');
  download(fileName(g.name, '.html'), out, 'text/html');
}

/** Clean HTML that came from someone else: no scripts, handlers, frames or javascript: links. */
export function sanitizeHtml(html: string): string {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  doc.querySelectorAll('script,iframe,object,embed,base,meta,frame,frameset,applet,form,noscript,template').forEach((n) => n.remove());
  doc.querySelectorAll('link').forEach((l) => {
    if (l.getAttribute('rel') !== 'stylesheet' || !/^https:\/\/fonts\.googleapis\.com\//.test(l.getAttribute('href') || '')) l.remove();
  });
  doc.querySelectorAll('style').forEach((st) => (st.textContent = (st.textContent || '').replace(/@import[^;]*;/gi, '')));
  doc.body.querySelectorAll('*').forEach((el) => {
    for (const a of Array.from(el.attributes)) {
      const n = a.name.toLowerCase();
      const v = a.value.replace(/[\s\u0000-\u001f]/g, '').toLowerCase();
      if (n.startsWith('on') || n === 'srcdoc') el.removeAttribute(a.name);
      else if (/^(href|src|action|formaction|xlink:href|poster|data)$/.test(n) && /^(javascript|vbscript|data:text\/html)/.test(v)) el.removeAttribute(a.name);
    }
  });
  return doc.body.innerHTML;
}

/** Read a .estudio.json (or a dev .html) someone sent. */
export async function readPackFile(file: File): Promise<PackedItem[]> {
  const text = await file.text();
  if (/\.html?$/i.test(file.name)) {
    const html = sanitizeHtml(text.replace(/<script\b[\s\S]*?<\/script>/gi, ''));
    return html.trim() ? [{ name: file.name.replace(/\.html?$/i, ''), kind: /<(section|header|footer)\b/i.test(html) ? 'section' : 'block', html }] : [];
  }
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Esse arquivo não é da galeria do Estúdio.');
  }
  if (data?.format !== PACK_FORMAT || !Array.isArray(data.items)) throw new Error('Esse arquivo não é da galeria do Estúdio.');
  return data.items
    .filter((it: any) => it && typeof it.name === 'string')
    .map((it: any): PackedItem => ({
      name: it.name.slice(0, 80),
      kind: ['section', 'block', 'fx'].includes(it.kind) ? it.kind : 'section',
      ...(it.kind === 'fx' ? { fx: it.fx } : { html: sanitizeHtml(String(it.html || '')) }),
    }));
}

// ── miniatura ──
const TW = 620;
const TH = 340;
function MiniThumb({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setScale(el.clientWidth / TW);
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setOn(true), { rootMargin: '150px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const doc = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#f4f4f2;overflow:hidden}body>.es-t{min-height:${TH}px;display:grid;place-items:center;padding:28px;box-sizing:border-box}body>.es-t>*{max-width:100%}</style></head><body><div class="es-t"><div style="width:100%">${html}</div></div></body></html>`;
  return (
    <div className="mg-thumb" ref={ref} style={{ height: TH * scale }}>
      {on && <iframe title="miniatura" srcDoc={doc} sandbox="" tabIndex={-1} style={{ width: TW, height: TH, transform: `scale(${scale})` }} />}
    </div>
  );
}

function FxThumb({ fx }: { fx: FxPreset }) {
  const s = fx.style || {};
  const tags: string[] = [];
  try {
    if (fx.effects) tags.push(`${(JSON.parse(fx.effects) as unknown[]).length} efeito(s)`);
  } catch {}
  if (fx.motion) tags.push('movimento');
  if (fx.clip) tags.push('recorte');
  return (
    <div className="mg-fx">
      <div
        className="mg-fx-box"
        style={{
          background: s['background-image'] && s['background-image'] !== 'none' ? `${s['background-image']}, ${s['background-color']}` : s['background-color'],
          color: s.color,
          borderRadius: s['border-top-left-radius'],
          boxShadow: s['box-shadow'],
          border: parseFloat(s['border-top-width'] || '0') ? `${s['border-top-width']} ${s['border-top-style']} ${s['border-top-color']}` : undefined,
          fontFamily: s['font-family'],
          fontWeight: s['font-weight'] as any,
        }}
      >
        Aa
      </div>
      <span>{tags.join(' + ') || 'só estilo'}</span>
    </div>
  );
}

export function MyGallery({
  items, hasSelection, onSave, onInsert, onApply, onDelete, onRename, onImport, toast,
}: {
  items: GalleryItem[];
  hasSelection: boolean;
  onSave: (what: 'selection' | 'fx') => void;
  onInsert: (g: GalleryItem) => void;
  onApply: (g: GalleryItem) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onImport: (items: PackedItem[]) => void;
  toast: (m: string) => void;
}) {
  const [shelf, setShelf] = useState<Shelf>('section');
  const fileRef = useRef<HTMLInputElement>(null);
  const list = items.filter((g) => kindOfItem(g) === shelf);
  const count = (k: Shelf) => items.filter((g) => kindOfItem(g) === k).length;

  return (
    <div className="mg">
      <div className="panel-title mg-title">
        Minha galeria
        <span className="mg-io">
          <button className="icon-btn" title="Importar um arquivo .estudio.json que alguém te mandou" onClick={() => fileRef.current?.click()}>
            <Upload size={14} />
          </button>
          <button className="icon-btn" title="Exportar a galeria inteira num arquivo" disabled={!items.length} onClick={() => exportPack(items, 'minha-galeria')}>
            <Download size={14} />
          </button>
        </span>
        <input
          ref={fileRef}
          type="file"
          accept=".json,.html,application/json,text/html"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            try {
              const got = await readPackFile(f);
              if (!got.length) return toast('Não achei nada para importar nesse arquivo.');
              onImport(got);
              const first = got[0].kind;
              setShelf(first);
            } catch (err) {
              toast((err as Error).message);
            }
          }}
        />
      </div>
      <div className="mg-save">
        <button className="btn btn-sm" disabled={!hasSelection} onClick={() => onSave('selection')} title="Salvar o que está selecionado (com CSS, fontes e efeitos)">
          <Plus size={13} /> Seleção
        </button>
        <button className="btn btn-sm" disabled={!hasSelection} onClick={() => onSave('fx')} title="Salvar só o visual + efeitos + movimento, para aplicar em outros elementos">
          <WandSparkles size={13} /> Estilo
        </button>
      </div>
      <div className="mg-shelves" role="tablist">
        {SHELVES.map((s) => (
          <button key={s.id} className={shelf === s.id ? 'on' : ''} onClick={() => setShelf(s.id)}>
            {s.label} <span>{count(s.id)}</span>
          </button>
        ))}
      </div>
      {!list.length ? (
        <p className="hint mg-empty">
          {shelf === 'fx'
            ? 'Selecione algo com o visual e os efeitos que você gostou e clique em Estilo. Depois é só aplicar em outros.'
            : 'Selecione uma seção, um card, um botão (ou vários) e clique em Seleção. Vai junto o CSS, as fontes e os efeitos.'}
        </p>
      ) : (
        <div className="mg-list">
          {list.map((g) => (
            <div key={g.id} className="mg-item">
              <button className="mg-pick" onClick={() => (g.fx ? onApply(g) : onInsert(g))} title={g.fx ? 'Aplicar nos selecionados' : 'Colocar na página'}>
                {g.fx ? <FxThumb fx={g.fx} /> : <MiniThumb html={g.html || ''} />}
                <span className="mg-go">{g.fx ? 'Aplicar nos selecionados' : shelf === 'section' ? 'Colocar depois da seção' : 'Colocar na página'}</span>
              </button>
              <div className="mg-foot">
                <input
                  className="mg-name"
                  defaultValue={g.name}
                  aria-label="Nome"
                  onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                  onBlur={(e) => e.target.value.trim() && e.target.value !== g.name && onRename(g.id, e.target.value.trim())}
                />
                {g.imported && <span className="mg-badge" title="Veio de um arquivo importado">importado</span>}
                <button className="icon-btn" title="Exportar num arquivo (manda pelo WhatsApp)" onClick={() => exportPack([g], g.name)}>
                  <Download size={13} />
                </button>
                {!g.fx && (
                  <button className="icon-btn" title="Baixar HTML para um dev colar no site dele" onClick={() => exportForDev(g)}>
                    <Code2 size={13} />
                  </button>
                )}
                <button className="icon-btn" title="Tirar da galeria" onClick={() => onDelete(g.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
