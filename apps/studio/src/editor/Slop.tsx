// "Tirar slop" panel: what looks AI-made on the page, why, and one-click fixes (fixed rules, no AI).
import { useState } from 'react';
import { Check, Eye, RefreshCw, Wand2, X } from 'lucide-react';
import type { SlopFinding } from '../shared/protocol';

const GROUPS: { id: SlopFinding['group']; label: string }[] = [
  { id: 'texto', label: 'Texto' },
  { id: 'visual', label: 'Visual' },
  { id: 'acabamento', label: 'Acabamento' },
];
const LEVEL: Record<SlopFinding['level'], string> = { alto: 'Importante', medio: 'Vale corrigir', baixo: 'Detalhe' };
const ORDER = { alto: 0, medio: 1, baixo: 2 };

export function SlopPanel({
  findings, busy, onRescan, onFix, onShow, onClose,
}: {
  findings: SlopFinding[] | null;
  busy: boolean;
  onRescan: () => void;
  onFix: (rules: string[], id?: string) => void;
  onShow: (id: string) => void;
  onClose: () => void;
}) {
  const [cursor, setCursor] = useState<Record<string, number>>({});
  const fixable = (findings || []).filter((f) => f.fixLabel);
  const total = (findings || []).reduce((n, f) => n + f.count, 0);
  const show = (f: SlopFinding) => {
    const ids = f.ids.filter(Boolean);
    if (!ids.length) return;
    const i = (cursor[f.rule] ?? -1) + 1;
    setCursor((c) => ({ ...c, [f.rule]: i % ids.length }));
    onShow(ids[i % ids.length]);
  };

  return (
    <div className="slop">
      <div className="slop-head">
        <strong><Wand2 size={15} /> Tirar slop</strong>
        <button className="icon-btn" title="Fechar" onClick={onClose}><X size={15} /></button>
      </div>
      <p className="hint">Procura na página os vícios de site feito por IA e corrige com regras fixas, sem gastar IA. Cada correção é um passo: ⌘Z desfaz.</p>
      <div className="slop-actions">
        <button className="btn btn-primary btn-sm" disabled={busy || !fixable.length} onClick={() => onFix(fixable.map((f) => f.rule))}>
          <Check size={13} /> Corrigir tudo que dá ({fixable.reduce((n, f) => n + f.count, 0)})
        </button>
        <button className="btn btn-sm" disabled={busy} onClick={onRescan}><RefreshCw size={13} /> Procurar de novo</button>
      </div>
      {findings === null && <p className="empty">Procurando…</p>}
      {findings && !findings.length && <p className="slop-clean">Nada encontrado. A página está limpa dos vícios que eu conheço.</p>}
      {findings && findings.length > 0 && <p className="slop-sum">{total} {total === 1 ? 'ponto' : 'pontos'} em {findings.length} {findings.length === 1 ? 'tipo' : 'tipos'}.</p>}
      {GROUPS.map((g) => {
        const items = (findings || []).filter((f) => f.group === g.id).sort((a, b) => ORDER[a.level] - ORDER[b.level]);
        if (!items.length) return null;
        return (
          <div key={g.id} className="slop-group">
            <div className="panel-title">{g.label}</div>
            {items.map((f) => (
              <div key={f.rule} className={`slop-item lv-${f.level}`}>
                <div className="slop-top">
                  <span className="slop-dot" title={LEVEL[f.level]} />
                  <b>{f.title}</b>
                  <span className="slop-n">{f.count}</span>
                </div>
                <p>{f.why}</p>
                {f.samples.length > 0 && (
                  <ul className="slop-samples">{f.samples.map((s) => <li key={s}>“{s}”</li>)}</ul>
                )}
                <div className="slop-btns">
                  {f.ids.some(Boolean) && (
                    <button className="btn btn-sm" onClick={() => show(f)} title="Seleciona na página (clique de novo para o próximo)">
                      <Eye size={13} /> Ver{f.ids.filter(Boolean).length > 1 ? ` (${((cursor[f.rule] ?? -1) + 1) % f.ids.filter(Boolean).length + 1}/${f.ids.filter(Boolean).length})` : ''}
                    </button>
                  )}
                  {f.fixLabel ? (
                    <button className="btn btn-sm" disabled={busy} onClick={() => onFix([f.rule])}><Check size={13} /> {f.fixLabel}</button>
                  ) : (
                    <span className="slop-you">Só você pode trocar: edite o texto na página.</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
