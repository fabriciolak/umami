// Painéis da esquerda que abrem pelo trilho de ícones: Inserir, Páginas e Tokens.
// (Camadas usa o Sections.tsx e Conteúdo usa o Content.tsx.)
import { useMemo, useState } from 'react';
import { FileText, Home, Search } from 'lucide-react';
import type { InsertKind, PageToken } from '../shared/protocol';
import { ELEMENTOS, SECOES } from './Sections';
import { ScrollArea } from './ScrollArea';

const sem = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function InsertPanel({ onInsert }: { onInsert: (i: InsertKind) => void }) {
  const [q, setQ] = useState('');
  const bate = (nome: string) => !q || sem(nome).includes(sem(q));
  const secoes = SECOES.filter((s) => bate(s.nome) || bate(s.desc));
  const grupos = ELEMENTOS.map((g) => ({ ...g, itens: g.itens.filter((i) => bate(i.nome) || bate(g.grupo)) })).filter((g) => g.itens.length);
  return (
    <>
      <label className="pl-search">
        <Search size={14} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar elemento" aria-label="Buscar elemento" autoFocus />
      </label>
      <ScrollArea className="pl-pscroll">
        <p className="pl-hint">Entra dentro do que está selecionado, ou logo depois dele. Seções entram no fim da página.</p>
        {secoes.length > 0 && (
          <div className="pl-group">
            <div className="pl-group-title">Seções</div>
            {secoes.map((s) => (
              <button key={s.nome} className="pl-row tall" onClick={() => onInsert(s.item)}>
                <s.icon size={16} />
                <span className="grow">
                  {s.nome}
                  <small>{s.desc}</small>
                </span>
              </button>
            ))}
          </div>
        )}
        {grupos.map((g) => (
          <div key={g.grupo} className="pl-group">
            <div className="pl-group-title">{g.grupo}</div>
            <div className="pl-tiles">
              {g.itens.map((it) => (
                <button key={it.nome} className="pl-tile" onClick={() => onInsert(it.item)}>
                  <it.icon size={18} />
                  <span>{it.nome}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
        {!secoes.length && !grupos.length && <p className="pl-empty">Nada com “{q}”.</p>}
      </ScrollArea>
    </>
  );
}

export function PagesPanel({ files, atual, nome, caminho, onPick }: {
  files: string[]; atual: string; nome: (f: string) => string; caminho: (f: string) => string; onPick: (f: string) => void;
}) {
  return (
    <ScrollArea className="pl-pscroll">
      <div className="pl-group">
        {files.map((f) => (
          <button key={f} className={`pl-row ${f === atual ? 'on' : ''}`} onClick={() => onPick(f)} aria-current={f === atual ? 'page' : undefined}>
            {caminho(f) === '/' ? <Home size={15} /> : <FileText size={15} />}
            <span className="grow">{nome(f)}</span>
            <span className="sub">{caminho(f)}</span>
          </button>
        ))}
        {!files.length && <p className="pl-empty">Nenhuma página .html neste workspace.</p>}
      </div>
      <p className="pl-hint">Para criar uma página nova, peça à IA na visão geral do workspace.</p>
    </ScrollArea>
  );
}

const ehCor = (v: string) => /^(#|rgb|hsl|oklch|color\()/i.test(v.trim());
const paraHex = (v: string) => {
  const t = v.trim();
  if (/^#[0-9a-f]{6}$/i.test(t)) return t;
  if (/^#[0-9a-f]{3}$/i.test(t)) return '#' + [...t.slice(1)].map((c) => c + c).join('');
  const m = t.match(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  return m ? '#' + m.slice(1, 4).map((n) => Number(n).toString(16).padStart(2, '0')).join('') : '#000000';
};

export function TokensPanel({ tokens, setToken }: { tokens: PageToken[]; setToken: (name: string, value: string, phase: 'preview' | 'commit') => void }) {
  const cores = useMemo(() => tokens.filter((t) => t.kind === 'color' && ehCor(t.value)), [tokens]);
  const fontes = useMemo(() => tokens.filter((t) => t.kind === 'font'), [tokens]);
  const outros = useMemo(() => tokens.filter((t) => t.kind === 'other' || (t.kind === 'color' && !ehCor(t.value))), [tokens]);
  const nome = (n: string) => n.replace(/^--/, '');
  return (
    <ScrollArea className="pl-pscroll">
      {!tokens.length && <p className="pl-empty">Esta página não tem variáveis de CSS no :root. Cores e fontes ficam direto nos elementos.</p>}
      {cores.length > 0 && (
        <div className="pl-group">
          <div className="pl-group-title">Cores</div>
          {cores.map((t) => (
            <div key={t.name} className="pl-tok" title={t.name}>
              <span className="sw" style={{ background: t.value }}>
                <input
                  type="color"
                  aria-label={`Cor ${nome(t.name)}`}
                  defaultValue={paraHex(t.value)}
                  onInput={(e) => setToken(t.name, (e.target as HTMLInputElement).value, 'preview')}
                  onChange={(e) => setToken(t.name, e.target.value, 'commit')}
                />
              </span>
              <span className="nm">{nome(t.name)}</span>
              <span className="val">{t.value}</span>
            </div>
          ))}
        </div>
      )}
      {fontes.length > 0 && (
        <div className="pl-group">
          <div className="pl-group-title">Fontes</div>
          {fontes.map((t) => (
            <div key={t.name} className="pl-tok" title={t.value}>
              <span className="fx" style={{ fontFamily: t.value }}>Aa</span>
              <span className="nm">{nome(t.name)}</span>
              <span className="val">{t.value.split(',')[0].replace(/["']/g, '')}</span>
            </div>
          ))}
        </div>
      )}
      {outros.length > 0 && (
        <div className="pl-group">
          <div className="pl-group-title">Outros</div>
          {outros.map((t) => (
            <div key={t.name} className="pl-tok" title={t.value}>
              <span className="fx">#</span>
              <span className="nm">{nome(t.name)}</span>
              <span className="val">{t.value}</span>
            </div>
          ))}
        </div>
      )}
    </ScrollArea>
  );
}
