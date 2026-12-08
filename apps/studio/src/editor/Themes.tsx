// Site tab: ready-made palettes and font pairs. Hover previews on the page, click applies (⌘Z undoes).
import { useEffect, useMemo, useRef, useState } from 'react';
import { FONT_PAIRS, PALETTES, type FontPair, type ThemePalette } from '../shared/themes';
import type { ThemeApply } from '../shared/protocol';

type Send = (m: ThemeApply) => void;

const loaded = new Set<string>();
function loadUiFonts(names: string[]) {
  const fresh = names.filter((n) => !loaded.has(n));
  if (!fresh.length) return;
  fresh.forEach((n) => loaded.add(n));
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = `https://fonts.googleapis.com/css2?${fresh.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400;700`).join('&')}&display=swap`;
  document.head.appendChild(l);
}

/** hover → preview after a short pause; leave → cancel; click → commit */
function useHoverPreview(send: Send) {
  const t = useRef(0);
  const live = useRef(false);
  return {
    enter: (m: Omit<ThemeApply, 'phase'>) => {
      window.clearTimeout(t.current);
      t.current = window.setTimeout(() => {
        live.current = true;
        send({ ...m, phase: 'preview' });
      }, 140);
    },
    leave: () => {
      window.clearTimeout(t.current);
      if (live.current) send({ phase: 'cancel' });
      live.current = false;
    },
    pick: (m: Omit<ThemeApply, 'phase'>) => {
      window.clearTimeout(t.current);
      live.current = false;
      send({ ...m, phase: 'commit' });
    },
  };
}

const palOf = (p: ThemePalette) => ({ bg: p.bg, ink: p.ink, accent: p.accent, secondary: p.secondary, card: p.card });

export function ThemePicker({ send }: { send: Send }) {
  const [q, setQ] = useState('');
  const [nPal, setNPal] = useState(18);
  const [nFont, setNFont] = useState(12);
  const hv = useHoverPreview(send);
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const pals = useMemo(() => (q ? PALETTES.filter((p) => norm(p.name).includes(norm(q))) : PALETTES), [q]);
  const fonts = FONT_PAIRS.slice(0, nFont);
  useEffect(() => loadUiFonts(fonts.flatMap((f) => [f.display, f.body])), [nFont]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="themes" onMouseLeave={hv.leave}>
      <div className="panel-title">Paletas prontas</div>
      <p className="hint">Passe o mouse para ver na página; clique para aplicar. Todas as cores da página seguem a nova paleta, e ⌘Z desfaz.</p>
      <input className="theme-search" placeholder="Buscar por tipo de negócio (padaria, clínica, loja…)" value={q} onChange={(e) => (setQ(e.target.value), setNPal(18))} />
      {pals.length === 0 && <p className="empty">Nenhuma paleta com esse nome.</p>}
      <div className="pal-grid">
        {pals.slice(0, nPal).map((p) => (
          <button key={p.id} className="pal" title={p.name} onMouseEnter={() => hv.enter({ palette: palOf(p) })} onMouseLeave={hv.leave} onClick={() => hv.pick({ palette: palOf(p) })}>
            <span className="pal-sw" style={{ background: p.bg }}>
              <i style={{ background: p.ink }} />
              <i style={{ background: p.accent }} />
              <i style={{ background: p.secondary }} />
              <i style={{ background: p.card, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.08)' }} />
            </span>
            <span className="pal-name">{p.name}</span>
          </button>
        ))}
      </div>
      {pals.length > nPal && (
        <button className="btn btn-sm theme-more" onClick={() => setNPal((n) => n + 36)}>
          Ver mais ({pals.length - nPal})
        </button>
      )}

      <div className="panel-title">Pares de fontes</div>
      <p className="hint">Uma fonte para os títulos e outra para o texto.</p>
      <div className="font-list">
        {fonts.map((f: FontPair) => (
          <button key={f.id} className="fpair" onMouseEnter={() => hv.enter({ fonts: f })} onMouseLeave={hv.leave} onClick={() => hv.pick({ fonts: f })}>
            <span className="fpair-aa" style={{ fontFamily: `"${f.display}"` }}>Aa</span>
            <span className="fpair-txt">
              <b style={{ fontFamily: `"${f.display}"` }}>{f.display}</b>
              <small style={{ fontFamily: `"${f.body}"` }}>{f.display === f.body ? 'a mesma no texto' : `texto em ${f.body}`}</small>
            </span>
          </button>
        ))}
      </div>
      {FONT_PAIRS.length > nFont && (
        <button className="btn btn-sm theme-more" onClick={() => setNFont((n) => n + 24)}>
          Ver mais ({FONT_PAIRS.length - nFont})
        </button>
      )}
    </div>
  );
}
