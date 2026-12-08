// Aba "IA" do painel da direita: um chat para pedir mudanças.
// Com um elemento selecionado, o pedido vai só com aquele elemento (barato) e volta em versões
// para escolher na barra de revisão. Sem seleção, vira um ajuste na página inteira, que a IA
// grava no arquivo e o editor recarrega.
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Sparkles, Target, X } from 'lucide-react';
import type { ElementInfo } from '../shared/protocol';
import { ENGINE_LABEL, QUALITY_LABEL, type AiEvento, type AiStatus } from './ai';

export interface ChatMsg {
  id: string;
  de: 'voce' | 'ia';
  texto: string;
  alvo?: string;
  job?: string;
  estado?: 'esperando' | 'pronto' | 'erro';
  /** nome curto do que foi pedido, para a resposta */
  nome?: string;
}

const chave = (file: string) => `pl-chat:${file}`;
export function lerChat(file: string): ChatMsg[] {
  try {
    return JSON.parse(localStorage.getItem(chave(file)) || '[]');
  } catch {
    return [];
  }
}
function gravarChat(file: string, msgs: ChatMsg[]) {
  try {
    localStorage.setItem(chave(file), JSON.stringify(msgs.slice(-60)));
  } catch {}
}
const uid = () => Math.random().toString(36).slice(2, 9);

/** Mantém a conversa da página e casa as respostas da IA com os pedidos feitos aqui. */
export function useChat(file: string) {
  const [msgs, setMsgs] = useState<ChatMsg[]>(() => lerChat(file));
  useEffect(() => setMsgs(lerChat(file)), [file]);
  useEffect(() => gravarChat(file, msgs), [file, msgs]);

  const add = (m: Omit<ChatMsg, 'id'>) => {
    const id = uid();
    setMsgs((l) => [...l, { ...m, id }]);
    return id;
  };
  const patch = (id: string, p: Partial<ChatMsg>) => setMsgs((l) => l.map((m) => (m.id === id ? { ...m, ...p } : m)));

  const onEvento = (e: AiEvento) =>
    setMsgs((l) => {
      const espera = l.find((m) => m.job === e.id && m.estado === 'esperando');
      if (!espera) return l;
      let texto: string;
      if (e.erro) texto = `Não deu certo: ${e.erro}`;
      else if (e.reply?.kind === 'swap') {
        const n = e.reply.variants.length;
        texto = n ? `Pronto: ${n === 1 ? 'uma versão' : `${n} versões`} de ${espera.nome || e.reply.friendlyName.split(' · ')[0]}. Escolha na barra embaixo e aceite ou descarte.` : 'A IA respondeu sem HTML.';
      } else texto = e.reply?.note ? e.reply.note : 'Pronto. A página foi atualizada.';
      const uso = e.reply?.usage;
      if (uso) texto += ` (~${((uso.inputTokens + uso.outputTokens) / 1000).toFixed(1)}k tokens${uso.costUsd != null ? `, US$ ${uso.costUsd.toFixed(3)}` : ''})`;
      return l.map((m) => (m === espera ? { ...m, texto, estado: e.erro ? 'erro' : 'pronto' } : m));
    });

  const limpar = () => setMsgs([]);
  return { msgs, add, patch, onEvento, limpar };
}

const SUGESTOES_EL = ['Deixa este bloco mais compacto', 'Troca por um layout em duas colunas', 'Cria uma ilustração em SVG com as cores da página'];
const SUGESTOES_PAG = ['Adiciona uma seção de perguntas frequentes antes do contato', 'Revisa os textos para ficarem mais curtos', 'Melhora o contraste dos botões'];

export function AiChat({ chat, info, status, onConfig, onEnviar, onLimparSel }: {
  chat: ReturnType<typeof useChat>;
  info: ElementInfo | null;
  status: AiStatus;
  onConfig: (p: { engine?: string; quality?: string }) => void;
  onEnviar: (texto: string) => void;
  onLimparSel: () => void;
}) {
  const [texto, setTexto] = useState('');
  const fim = useRef<HTMLDivElement>(null);
  useEffect(() => {
    fim.current?.scrollIntoView({ block: 'end' });
  }, [chat.msgs.length]);
  const alvo = info && info.kind !== 'body' && !info.multi ? info.label.split(' · ')[0] : null;
  const semIa = status.engine === 'local';
  const motores = status.engines.includes(status.engine) ? status.engines : [status.engine, ...status.engines];
  const enviar = (t = texto) => {
    const v = t.trim();
    if (!v || semIa) return;
    onEnviar(v);
    setTexto('');
  };

  return (
    <div className="pl-chat">
      <div className="pl-chat-log" role="log" aria-live="polite">
        {chat.msgs.length === 0 && (
          <div className="pl-chat-vazio">
            <Sparkles size={18} />
            <p>Peça uma mudança. {alvo ? `Vai só o elemento selecionado, o que gasta pouco.` : 'Selecione um elemento para mudar só ele, ou peça algo para a página inteira.'}</p>
            <div className="pl-chat-sug">
              {(alvo ? SUGESTOES_EL : SUGESTOES_PAG).map((s) => (
                <button key={s} className="pl-chat-chip" onClick={() => enviar(s)} disabled={semIa}>{s}</button>
              ))}
            </div>
          </div>
        )}
        {chat.msgs.map((m) => (
          <div key={m.id} className={`pl-msg ${m.de} ${m.estado || ''}`}>
            {m.alvo && <span className="pl-msg-alvo">{m.alvo}</span>}
            <p>{m.texto}</p>
            {m.estado === 'esperando' && <span className="pl-dots" aria-label="IA trabalhando"><i /><i /><i /></span>}
          </div>
        ))}
        <div ref={fim} />
      </div>

      <div className="pl-chat-box">
        <div className="pl-chat-ctx">
          {alvo ? (
            <span className="pl-chat-tag" title="O pedido vai só com este elemento">
              <Target size={12} /> {alvo}
              <button aria-label="Pedir para a página inteira" title="Pedir para a página inteira" onClick={onLimparSel}><X size={11} /></button>
            </span>
          ) : (
            <span className="pl-chat-tag muted">Página inteira</span>
          )}
          {chat.msgs.length > 0 && <button className="pl-chat-link" onClick={chat.limpar}>Limpar</button>}
        </div>
        <textarea
          className="pl-chat-input"
          rows={3}
          value={texto}
          placeholder={semIa ? 'Nenhuma IA ligada. Escolha um motor abaixo.' : 'Peça uma mudança…'}
          aria-label="Pedido para a IA"
          disabled={semIa}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              enviar();
            }
          }}
        />
        <div className="pl-chat-foot">
          <select className="pl-chat-sel" value={status.engine} onChange={(e) => onConfig({ engine: e.target.value })} aria-label="Motor da IA">
            {motores.map((en) => <option key={en} value={en}>{ENGINE_LABEL[en] || en}</option>)}
          </select>
          <select className="pl-chat-sel" value={status.quality} onChange={(e) => onConfig({ quality: e.target.value })} aria-label="Qualidade" disabled={semIa}>
            {Object.entries(QUALITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <span className="grow" />
          <button className="pl-chat-send" onClick={() => enviar()} disabled={!texto.trim() || semIa} aria-label="Enviar" title="Enviar (Enter)">
            <ArrowUp size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
