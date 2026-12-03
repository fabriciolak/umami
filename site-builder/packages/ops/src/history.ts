import type { SiteDocument } from '@sb/schema';
import { applyTransaction, type ApplyOptions, type Transaction } from './ops';

export interface HistoryEntry {
  forward: Transaction;
  inverse: Transaction;
  /** Edições seguidas com a mesma chave viram um passo só (arrastar um slider). */
  mergeKey?: string;
  at: number;
}

export interface History {
  past: HistoryEntry[];
  future: HistoryEntry[];
}

export const emptyHistory = (): History => ({ past: [], future: [] });

const LIMIT = 200;
const MERGE_WINDOW_MS = 1500;

export interface CommitOptions extends ApplyOptions {
  mergeKey?: string;
  now?: number;
}

export type CommitResult =
  | { ok: true; doc: SiteDocument; history: History }
  | { ok: false; error: string };

/** Aplica e registra no histórico. Uma resposta da IA com 30 operações vira um passo só. */
export function commit(doc: SiteDocument, history: History, tx: Transaction, opts: CommitOptions = {}): CommitResult {
  if (!tx.ops.length) return { ok: true, doc, history };
  const r = applyTransaction(doc, tx, opts);
  if (!r.ok) return { ok: false, error: r.error };
  const now = opts.now ?? Date.now();
  const last = history.past.at(-1);

  let past: HistoryEntry[];
  if (opts.mergeKey && last?.mergeKey === opts.mergeKey && now - last.at < MERGE_WINDOW_MS) {
    past = [
      ...history.past.slice(0, -1),
      {
        forward: { ...last.forward, ops: [...last.forward.ops, ...r.applied.ops] },
        inverse: { ...last.inverse, ops: [...r.inverse.ops, ...last.inverse.ops] },
        mergeKey: opts.mergeKey,
        at: now,
      },
    ];
  } else {
    past = [...history.past, { forward: r.applied, inverse: r.inverse, mergeKey: opts.mergeKey, at: now }].slice(-LIMIT);
  }
  return { ok: true, doc: r.doc, history: { past, future: [] } };
}

export function undo(doc: SiteDocument, history: History): CommitResult {
  const entry = history.past.at(-1);
  if (!entry) return { ok: true, doc, history };
  const r = applyTransaction(doc, entry.inverse);
  if (!r.ok) return { ok: false, error: `Não foi possível desfazer: ${r.error}` };
  return { ok: true, doc: r.doc, history: { past: history.past.slice(0, -1), future: [entry, ...history.future] } };
}

export function redo(doc: SiteDocument, history: History): CommitResult {
  const entry = history.future[0];
  if (!entry) return { ok: true, doc, history };
  const r = applyTransaction(doc, entry.forward);
  if (!r.ok) return { ok: false, error: `Não foi possível refazer: ${r.error}` };
  return { ok: true, doc: r.doc, history: { past: [...history.past, { ...entry, mergeKey: undefined }], future: history.future.slice(1) } };
}
