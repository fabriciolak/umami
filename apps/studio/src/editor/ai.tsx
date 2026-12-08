// "Pedir para a IA": only for what the editor can't do by itself. Each request runs in a
// fresh minimal process on the server (claude -p / codex exec) with just the element.
import { useEffect, useRef, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import type { SwapRequestPayload, ToCanvas } from '../shared/protocol';
import { Segmented } from './fields';
import { post } from './server';

export interface AiStatus {
  listening: boolean;
  engine: string;
  quality: string;
  engines: string[];
  running: number;
}
interface AiVariant {
  name: string;
  html: string;
}
type AiUsage = { inputTokens: number; outputTokens: number; costUsd: number | null } | null;
export interface AiReply {
  id: string;
  kind: 'swap' | 'brief';
  file: string;
  token: string;
  selector: string;
  friendlyName: string;
  engine: string;
  variants: AiVariant[];
  note: string;
  usage: AiUsage;
}

export const ENGINE_LABEL: Record<string, string> = { claude: 'Claude', codex: 'Codex', terminal: 'Terminal', api: 'API', local: 'Sem IA' };
export const QUALITY_LABEL: Record<string, string> = { fast: 'Rápida', good: 'Caprichada', max: 'Máxima' };

function formatUsage(u: AiUsage) {
  if (!u) return '';
  const t = u.inputTokens + u.outputTokens;
  return `~${t >= 1000 ? `${(t / 1000).toFixed(1)}k` : t} tokens${u.costUsd != null ? ` · US$ ${u.costUsd.toFixed(3)}` : ''}`;
}

const ack = (id: string) => post('/api/agent/ack', { id }).catch(() => {});

/** Owns AI status, replies and review. */
/** O que o chat recebe de volta: resposta pronta ou erro de um pedido que ele fez. */
export type AiEvento = { id: string; reply?: AiReply; erro?: string };

export function useAi(send: (m: ToCanvas) => void, activeFile: string, toast: (m: string) => void, onEvento?: (e: AiEvento) => void) {
  const onEventoRef = useRef(onEvento);
  onEventoRef.current = onEvento;
  const [status, setStatus] = useState<AiStatus>({ listening: false, engine: 'terminal', quality: 'good', engines: ['terminal'], running: 0 });
  const [draft, setDraft] = useState<SwapRequestPayload | null>(null);
  const [review, setReview] = useState<(AiReply & { idx: number }) | null>(null);
  const reviewRef = useRef(review);
  reviewRef.current = review;
  const inbox = useRef<AiReply[]>([]);

  const open = (r: AiReply) => {
    setReview({ ...r, idx: 0 });
    send({ type: 'APPLY_AI_SWAP', id: r.id, token: r.token, selector: r.selector, html: r.variants[0].html });
  };

  const onReply = (r: AiReply) => {
    onEventoRef.current?.({ id: r.id, reply: r });
    if (r.file && activeFile && r.file !== activeFile) return toast(`A IA respondeu para ${r.file}. Abra esse arquivo para ver.`);
    if (r.kind === 'brief') {
      ack(r.id);
      return toast(r.note ? `IA: ${r.note}` : 'A IA terminou o pedido');
    }
    if (!r.variants?.length) {
      ack(r.id);
      return toast('A IA respondeu sem HTML');
    }
    if (reviewRef.current?.id === r.id || inbox.current.some((x) => x.id === r.id)) return;
    if (reviewRef.current) {
      inbox.current.push(r);
      return toast(`Mais uma resposta da IA pronta: ${r.friendlyName}`);
    }
    open(r);
  };
  const onReplyRef = useRef(onReply);
  onReplyRef.current = onReply;

  useEffect(() => {
    const es = new EventSource('/api/events');
    es.addEventListener('agent-status', (e) => {
      try {
        setStatus(JSON.parse((e as MessageEvent).data));
      } catch {}
    });
    es.addEventListener('agent-job', (e) => {
      try {
        const j = JSON.parse((e as MessageEvent).data);
        if (j.status === 'error') {
          toast(`A IA falhou: ${j.error}`);
          onEventoRef.current?.({ id: j.id, erro: String(j.error || 'erro') });
        }
      } catch {}
    });
    es.addEventListener('agent-reply', (e) => {
      try {
        onReplyRef.current(JSON.parse((e as MessageEvent).data));
      } catch {}
    });
    return () => es.close();
  }, [toast]);

  const finish = (accept: boolean) => {
    const cur = reviewRef.current;
    if (!cur) return;
    send({ type: accept ? 'ACCEPT_AI_SWAP' : 'DISCARD_AI_SWAP', id: cur.id });
    ack(cur.id);
    setReview(null);
    toast(accept ? 'Troca aceita. Lembre de salvar.' : 'Troca descartada');
    const next = inbox.current.shift();
    if (next) setTimeout(() => open(next), 250);
  };

  const pick = (idx: number) => {
    const cur = reviewRef.current;
    if (!cur || idx === cur.idx || !cur.variants[idx]) return;
    setReview({ ...cur, idx });
    send({ type: 'APPLY_AI_SWAP', id: cur.id, token: cur.token, selector: cur.selector, html: cur.variants[idx].html });
  };

  const onApplyResult = (id: string, ok: boolean, reason?: string) => {
    if (!ok && reviewRef.current?.id === id) {
      ack(id);
      setReview(null);
      toast(`Não deu para aplicar: ${reason || 'erro'}`);
    }
  };

  const config = async (patch: { engine?: string; quality?: string }) => {
    const s = await post<AiStatus & { ok: boolean }>('/api/agent/config', patch);
    setStatus(s);
  };

  /** Pedido direto, sem o modal: troca de um elemento (com o payload do canvas) ou ajuste na página. */
  const pedir = (body: Record<string, unknown>) =>
    post<{ ok: boolean; id: string; elemTokens: number; engine: string; listening: boolean }>('/api/agent/request', { file: activeFile, includeTheme: true, ...body });

  return { status, draft, setDraft, review, finish, pick, onApplyResult, config, pedir };
}

export function AiModal({
  draft, status, file, onClose, onConfig, toast,
}: {
  draft: SwapRequestPayload; status: AiStatus; file: string; onClose: () => void;
  onConfig: (p: { engine?: string; quality?: string }) => void; toast: (m: string) => void;
}) {
  const [text, setText] = useState('');
  const [variants, setVariants] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('es-ai-variants')) || 2;
    } catch {
      return 2;
    }
  });
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);
  useEffect(() => {
    fetch(`/api/design-notes?file=${encodeURIComponent(file)}`)
      .then((r) => r.json())
      .then((d) => setNotes(d.notes || ''))
      .catch(() => {});
  }, [file]);
  const saveNotes = () => post('/api/design-notes', { file, notes }).catch(() => {});

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      if (notes.trim()) await saveNotes();
      const r = await post<{ ok: boolean; elemTokens: number; engine: string; listening: boolean }>('/api/agent/request', {
        kind: 'swap', file, instruction: text, variants, includeTheme: true, ...draft,
      });
      toast(
        r.engine !== 'terminal'
          ? `${ENGINE_LABEL[r.engine] || 'IA'} gerando (pedido de ~${r.elemTokens} tokens). Pode continuar editando.`
          : r.listening ? 'Enviado ao terminal.' : 'Na fila do terminal: rode o wait para pegar.'
      );
      onClose();
    } catch (e) {
      toast(`Erro: ${(e as Error).message}`);
    } finally {
      setSending(false);
    }
  };

  const est = Math.round((draft.elementHtml.length + draft.designDna.length + notes.length + 900) / 4);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-label="Pedir para a IA">
        <div className="modal-head">
          <Sparkles size={15} />
          <strong>Pedir para a IA</strong>
          <span className="muted">· {draft.friendlyName}</span>
          <button className="icon-btn" style={{ marginLeft: 'auto' }} onClick={onClose}><X size={15} /></button>
        </div>
        <div className="modal-body">
          <p className="hint">Use só para o que o editor não faz sozinho (um mockup novo, uma ilustração em SVG, um layout diferente). A IA vê só este elemento, ~{est} tokens, contra ~{Math.round(draft.totalHtmlChars / 4)} da página inteira.</p>
          <textarea
            className="textarea"
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && send()}
            placeholder="Ex: troca esse card 3D por uma vaca prensada numa chapa de aço, em 3D, com as cores da página"
          />
          <div className="modal-controls">
            <label>
              IA
              <select className="select" value={status.engine} onChange={(e) => onConfig({ engine: e.target.value })}>
                {status.engines.map((en) => <option key={en} value={en}>{ENGINE_LABEL[en] || en}</option>)}
              </select>
            </label>
            {status.engine !== 'terminal' && (
              <Segmented value={status.quality} onChange={(q) => onConfig({ quality: q })} options={(['fast', 'good', 'max'] as const).map((q) => ({ value: q, label: QUALITY_LABEL[q] }))} />
            )}
            <Segmented
              value={String(variants)}
              onChange={(n) => {
                setVariants(+n);
                try {
                  localStorage.setItem('es-ai-variants', n);
                } catch {}
              }}
              options={['1', '2', '3'].map((n) => ({ value: n, label: `${n} ${n === '1' ? 'versão' : 'versões'}` }))}
            />
          </div>
          <details className="dna">
            <summary>DNA de design (vai junto em todo pedido){notes.trim() ? ' · com notas' : ''}</summary>
            <label className="row-label">Notas de estilo (salvas em .estudio/design.md)</label>
            <textarea className="textarea" style={{ minHeight: 60 }} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={saveNotes} placeholder="Ex: tom terroso e calmo, cantos suaves, nada de gradiente nem neon, ícones de traço fino" />
            {draft.designDna && (
              <>
                <label className="row-label">Lido da página automaticamente</label>
                <pre className="code">{draft.designDna}</pre>
              </>
            )}
          </details>
        </div>
        <div className="modal-foot">
          <span className="muted">⌘↵ para enviar</span>
          <button className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" disabled={!text.trim() || sending} onClick={send}>
            <Sparkles size={13} /> {sending ? 'Enviando…' : 'Enviar'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AiReviewBar({ review, onPick, onFinish }: { review: AiReply & { idx: number }; onPick: (i: number) => void; onFinish: (accept: boolean) => void }) {
  return (
    <div className="ai-review" role="dialog" aria-label="Revisar troca da IA">
      <div className="ai-review-head">
        <Sparkles size={14} />
        <span>IA trocou <strong>{review.friendlyName}</strong></span>
        {review.usage && <span className="muted mono" style={{ marginLeft: 'auto' }}>{formatUsage(review.usage)}</span>}
      </div>
      {review.variants.length > 1 && (
        <div className="ai-review-variants">
          {review.variants.map((v, i) => (
            <button key={i} className={i === review.idx ? 'on' : ''} onClick={() => onPick(i)} title={v.name}>
              <span className="mono">{String.fromCharCode(65 + i)}</span> {v.name}
            </button>
          ))}
        </div>
      )}
      <div className="ai-review-actions">
        <button className="btn btn-sm" onClick={() => onFinish(false)}><X size={13} /> Descartar</button>
        <button className="btn btn-sm btn-primary" onClick={() => onFinish(true)}><Check size={13} /> Aceitar</button>
      </div>
    </div>
  );
}
