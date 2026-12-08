// Galeria de ícones: Lucide + Tabler + Phosphor (~9 mil, licenças abertas), busca em português.
// Os arquivos (public/icons/*.json) só carregam quando a galeria aparece pela primeira vez.
import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { expandQuery, normalize } from './iconsPt';

export interface IconPick {
  name: string;
  set: string;
  inner: string;
  viewBox: string;
  mode: 'stroke' | 'fill';
}
interface IconSet {
  set: string;
  label: string;
  viewBox: string;
  mode: 'stroke' | 'fill';
  icons: [string, string, string][]; // name, tags, svg body
}
interface Entry {
  pick: IconPick;
  name: string; // normalized
  words: string[];
}

const SETS = ['lucide', 'tabler', 'phosphor'];
let cache: Promise<{ sets: IconSet[]; entries: Entry[] }> | null = null;
function loadAll() {
  if (!cache) {
    cache = Promise.all(SETS.map((s) => fetch(`/icons/${s}.json`).then((r) => (r.ok ? (r.json() as Promise<IconSet>) : null)).catch(() => null))).then((list) => {
      const sets = list.filter(Boolean) as IconSet[];
      const entries: Entry[] = [];
      for (const s of sets)
        for (const [name, tags, inner] of s.icons)
          entries.push({ pick: { name, set: s.set, inner, viewBox: s.viewBox, mode: s.mode }, name: normalize(name.replace(/-/g, ' ')), words: tags.split(' ') });
      return { sets, entries };
    });
    cache.then((c) => !c.entries.length && (cache = null));
  }
  return cache;
}

/** How well an icon answers the query (0 = not at all). Every word of the query must hit. */
function score(e: Entry, groups: string[][]): number {
  let total = 0;
  for (const terms of groups) {
    let best = 0;
    for (const t of terms) {
      if (t.includes('-')) {
        if (e.pick.name === t) best = Math.max(best, 6);
        else if (e.pick.name.startsWith(t)) best = Math.max(best, 4);
        else if (e.pick.name.includes(t)) best = Math.max(best, 2);
        continue;
      }
      if (e.name === t) best = Math.max(best, 6);
      else if (e.name.split(' ').includes(t)) best = Math.max(best, 4);
      else if (e.words.includes(t)) best = Math.max(best, 3);
      else if (t.length >= 3 && e.words.some((w) => w.startsWith(t))) best = Math.max(best, 1);
    }
    if (!best) return 0;
    total += best;
  }
  return total;
}

export function IconSvg({ p, size = 20 }: { p: IconPick; size?: number }) {
  return p.mode === 'fill' ? (
    <svg viewBox={p.viewBox} width={size} height={size} fill="currentColor" dangerouslySetInnerHTML={{ __html: p.inner }} />
  ) : (
    <svg viewBox={p.viewBox} width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: p.inner }} />
  );
}

const PAGE = 120;

export function IconPicker({ onPick, hint, autoFocus }: { onPick: (p: IconPick) => void; hint?: string; autoFocus?: boolean }) {
  const [data, setData] = useState<{ sets: IconSet[]; entries: Entry[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState('');
  const [set, setSet] = useState<string>('all');
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => {
    let live = true;
    loadAll().then((d) => {
      if (!live) return;
      if (d.entries.length) setData(d);
      else setFailed(true);
    });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => setLimit(PAGE), [q, set]);

  const results = useMemo(() => {
    if (!data) return [];
    const pool = set === 'all' ? data.entries : data.entries.filter((e) => e.pick.set === set);
    const groups = expandQuery(q);
    if (!groups.length) return pool;
    const scored: [Entry, number][] = [];
    for (const e of pool) {
      const s = score(e, groups);
      if (s) scored.push([e, s]);
    }
    return scored.sort((a, b) => b[1] - a[1] || a[0].pick.name.length - b[0].pick.name.length).map((x) => x[0]);
  }, [data, q, set]);

  return (
    <div className="ip">
      <label className="ip-search">
        <Search size={13} />
        <input
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar: casa, dinheiro, seta, coração…"
          aria-label="Buscar ícone"
        />
      </label>
      <div className="ip-sets">
        {[{ set: 'all', label: 'Todos' }, ...(data?.sets || [])].map((s) => (
          <button key={s.set} className={set === s.set ? 'on' : ''} onClick={() => setSet(s.set)}>
            {s.label}
          </button>
        ))}
      </div>
      {hint && <p className="hint">{hint}</p>}
      {failed ? (
        <p className="empty">Não achei os arquivos de ícones. Rode <code>npm run build</code> no estudio.</p>
      ) : !data ? (
        <p className="empty">Carregando ícones…</p>
      ) : !results.length ? (
        <p className="empty">Nenhum ícone para “{q}”. Tente outra palavra (em português ou inglês).</p>
      ) : (
        <>
          <p className="ip-count">{results.length.toLocaleString('pt-BR')} ícones</p>
          <div className="ip-grid">
            {results.slice(0, limit).map((e) => (
              <button key={e.pick.set + e.pick.name} title={`${e.pick.name} · ${e.pick.set}`} onClick={() => {
                  // leave the search box, so ⌘Z undoes the icon (not the typed text)
                  (document.activeElement as HTMLElement | null)?.blur?.();
                  onPick(e.pick);
                }}>
                <IconSvg p={e.pick} />
              </button>
            ))}
          </div>
          {results.length > limit && (
            <button className="btn btn-sm ip-more" onClick={() => setLimit((l) => l + PAGE * 2)}>
              Mostrar mais ({(results.length - limit).toLocaleString('pt-BR')})
            </button>
          )}
        </>
      )}
    </div>
  );
}
