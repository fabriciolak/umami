// Estados (modo escuro e qualquer outro "jeito" da página) + gatilhos.
// - StatesMenu: na barra de cima, escolhe o que você está editando (Normal / Escuro / …).
// - StateBanner: aviso enquanto edita um estado.
// - TriggerPanel: no inspetor (aba Efeitos), "Ao clicar neste elemento".
// - DarkModeCard: aba Site, modo escuro em 1 clique + botão sol/lua.
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Layers2, Moon, Plus, Trash2, X } from 'lucide-react';
import type { ElementInfo, ToCanvas } from '../shared/protocol';
import type { StFx, Trigger } from '../fx/states';
import { Row, Segmented, Select } from './fields';

export const DARK = 'escuro';
const label = (s: string) => (s === DARK ? 'Modo escuro' : s.charAt(0).toUpperCase() + s.slice(1));
const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);

type Send = (m: ToCanvas) => void;

export function StatesMenu({ list, editing, send }: { list: string[]; editing: string | null; send: Send }) {
  const [open, setOpen] = useState(false);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && (setOpen(false), setNaming(false));
    window.addEventListener('mousedown', off);
    return () => window.removeEventListener('mousedown', off);
  }, [open]);
  const pick = (s: string | null) => {
    send({ type: 'EDIT_STATE', state: s });
    setOpen(false);
    setNaming(false);
  };
  return (
    <div className={`st-menu ${editing ? 'is-on' : ''}`} ref={ref}>
      <button className="btn btn-sm st-pill" onClick={() => setOpen((o) => !o)} title="Estados: modo escuro, mensal/anual… Escolha qual você está editando">
        {editing === DARK ? <Moon size={13} /> : <Layers2 size={13} />}
        {editing ? label(editing) : 'Normal'}
        <ChevronDown size={12} />
      </button>
      {open && (
        <div className="st-pop" role="menu">
          <p className="st-pop-t">Editando</p>
          <button className={!editing ? 'on' : ''} onClick={() => pick(null)}>Normal (a página como é)</button>
          {list.map((s) => (
            <button key={s} className={editing === s ? 'on' : ''} onClick={() => pick(s)}>
              {s === DARK ? <Moon size={12} /> : <Layers2 size={12} />} {label(s)}
            </button>
          ))}
          <hr />
          {!list.includes(DARK) && (
            <button onClick={() => (send({ type: 'AUTO_DARK', state: DARK }), setOpen(false))}>
              <Moon size={12} /> Criar modo escuro (automático)
            </button>
          )}
          {naming ? (
            <form
              className="st-new"
              onSubmit={(e) => {
                e.preventDefault();
                const s = slug(name);
                if (s) pick(s);
                setName('');
              }}
            >
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="ex.: anual, empresas, antes" aria-label="Nome do estado" />
              <button className="btn btn-sm btn-primary" type="submit">Criar</button>
            </form>
          ) : (
            <button onClick={() => setNaming(true)}>
              <Plus size={12} /> Novo estado…
            </button>
          )}
          <p className="st-pop-h">Um estado é outro “jeito” da página. Edite nele e depois escolha um elemento para ser o gatilho (aba Efeitos → Ao clicar).</p>
        </div>
      )}
    </div>
  );
}

export function StateBanner({ editing, send }: { editing: string | null; send: Send }) {
  if (!editing) return null;
  return (
    <div className="banner st-banner">
      {editing === DARK ? <Moon size={14} /> : <Layers2 size={14} />}
      <span>
        Editando <strong>{label(editing)}</strong>: cor, texto, imagem, ícone e ocultar mudam só neste estado.
      </span>
      <button className="btn btn-sm" onClick={() => send({ type: 'EDIT_STATE', state: null })}>
        <X size={13} /> Voltar ao normal
      </button>
    </div>
  );
}

const FX_OPTS: { value: StFx; label: string }[] = [
  { value: 'circle', label: 'Círculo saindo do clique' },
  { value: 'wipe', label: 'Cortina' },
  { value: 'fade', label: 'Esmaecer' },
  { value: 'flip', label: 'Virar' },
  { value: 'none', label: 'Na hora' },
];

export function TriggerPanel({ info, states, send }: { info: ElementInfo; states: string[]; send: Send }) {
  const t = info.trigger || null;
  const [newName, setNewName] = useState('');
  const all = [...new Set([...states, ...(t ? [t.st] : []), DARK])];
  const set = (patch: Partial<Trigger> | null) => {
    if (patch === null) return send({ type: 'SET_TRIGGER', id: info.id, cfg: null });
    const base: Trigger = t || { st: states[0] || DARK, do: 'toggle', fx: 'circle', ms: 700, remember: true, system: false };
    send({ type: 'SET_TRIGGER', id: info.id, cfg: { ...base, ...patch } });
  };
  return (
    <div className="fx-used st-trigger">
      <div className="fx-used-head">
        <b>Ao clicar neste elemento</b>
        {t && (
          <button className="icon-btn" title="Tirar o gatilho" onClick={() => set(null)}>
            <Trash2 size={13} />
          </button>
        )}
      </div>
      <Row label="Faz">
        <Select
          value={t ? t.do : 'nada'}
          onChange={(v) => (v === 'nada' ? set(null) : set({ do: v as Trigger['do'] }))}
          options={[
            { value: 'nada', label: 'Nada' },
            { value: 'toggle', label: 'Liga/desliga um estado' },
            { value: 'on', label: 'Liga um estado' },
            { value: 'off', label: 'Desliga um estado' },
          ]}
        />
      </Row>
      {t && (
        <>
          <Row label="Estado">
            <Select value={t.st} onChange={(v) => set({ st: v })} options={all.map((s) => ({ value: s, label: label(s) }))} />
          </Row>
          <Row label="Novo">
            <form
              className="st-inline"
              onSubmit={(e) => {
                e.preventDefault();
                const s = slug(newName);
                if (s) set({ st: s });
                setNewName('');
              }}
            >
              <input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="nome de outro estado" />
            </form>
          </Row>
          <Row label="Transição">
            <Select value={t.fx} onChange={(v) => set({ fx: v as StFx })} options={FX_OPTS} />
          </Row>
          <Row label="Lembrar">
            <Segmented value={t.remember ? 'on' : 'off'} onChange={(v) => set({ remember: v === 'on' })} options={[{ value: 'on', label: 'Sim' }, { value: 'off', label: 'Não' }]} />
          </Row>
          {t.st === DARK && (
            <Row label="Seguir o celular">
              <Segmented value={t.system ? 'on' : 'off'} onChange={(v) => set({ system: v === 'on' })} options={[{ value: 'on', label: 'Sim' }, { value: 'off', label: 'Não' }]} />
            </Row>
          )}
          <p className="hint">
            Teste no <strong>Ver</strong>. Para mudar como as coisas ficam em “{label(t.st)}”, escolha esse estado no menu lá em cima.
          </p>
        </>
      )}
      {!!info.inStates?.length && (
        <p className="hint st-has">
          Este elemento muda em: {info.inStates.map(label).join(', ')}.{' '}
          {info.inStates.map((s) => (
            <button key={s} className="link" onClick={() => send({ type: 'CLEAR_STATE', state: s, id: info.id })}>
              voltar ao normal em {label(s)}
            </button>
          ))}
        </p>
      )}
    </div>
  );
}

export function DarkModeCard({ states, editing, send }: { states: string[]; editing: string | null; send: Send }) {
  const has = states.includes(DARK);
  return (
    <div className="st-card">
      <div className="panel-title">
        <Moon size={12} /> Modo escuro
      </div>
      {!has ? (
        <>
          <p className="hint">Gera a versão escura de todas as cores (mantém as cores fortes, como botões). Depois você ajusta o que quiser.</p>
          <button className="btn btn-sm btn-primary" onClick={() => send({ type: 'AUTO_DARK', state: DARK })}>
            <Moon size={13} /> Criar modo escuro
          </button>
        </>
      ) : (
        <div className="st-row">
          <button className="btn btn-sm" onClick={() => send({ type: 'EDIT_STATE', state: editing === DARK ? null : DARK })}>
            {editing === DARK ? 'Voltar ao normal' : 'Editar o modo escuro'}
          </button>
          <button className="btn btn-sm" title="Refaz as cores escuras a partir das cores atuais" onClick={() => send({ type: 'AUTO_DARK', state: DARK })}>
            Gerar de novo
          </button>
          <button className="icon-btn" title="Apagar o modo escuro da página" onClick={() => send({ type: 'CLEAR_STATE', state: DARK })}>
            <Trash2 size={13} />
          </button>
        </div>
      )}
      <button className="btn btn-sm st-toggle-btn" onClick={() => send({ type: 'INSERT_THEME_TOGGLE', state: DARK })} title="Coloca um ícone de sol no topo que vira lua no modo escuro">
        Pôr botão sol/lua no topo
      </button>
      <p className="hint">Qualquer coisa pode ser o botão: selecione um ícone, foto ou texto e, na aba <strong>Efeitos</strong>, use “Ao clicar”.</p>
    </div>
  );
}
