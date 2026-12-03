import { describe, expect, it, beforeEach } from 'vitest';
import { padaria } from '@sb/examples';
import { normalizeSite, validateDocument, type SiteDocument, type NodeId } from '@sb/schema';
import {
  applyTransaction,
  commit,
  undo,
  redo,
  emptyHistory,
  commands,
  nextSelection,
  parentSelection,
  childSelection,
  type Transaction,
} from './index';

let doc: SiteDocument;
const page = () => doc.pages[0]!;
const sections = () => doc.nodes[page()]!.children;
const firstOf = (type: string) => Object.values(doc.nodes).find((n) => n.type === type)!;
const tx = (ops: Transaction['ops']): Transaction => ({ ops, label: 't', author: 'user' });

beforeEach(() => {
  doc = normalizeSite(padaria);
});

function roundTrip(t: Transaction) {
  const r = applyTransaction(doc, t);
  if (!r.ok) throw new Error(r.error);
  expect(validateDocument(r.doc)).toEqual([]);
  const back = applyTransaction(r.doc, r.inverse);
  if (!back.ok) throw new Error(back.error);
  expect(back.doc).toEqual(doc);
  return r.doc;
}

describe('operações e inversas', () => {
  it('update e volta', () => {
    const text = firstOf('text');
    const next = roundTrip(tx([{ op: 'update', id: text.id, path: 'props.content', value: 'Novo' }]));
    expect((next.nodes[text.id]!.props as { content: string }).content).toBe('Novo');
  });

  it('update de estilo responsivo cria e remove a sobrescrita', () => {
    const s = sections()[1]!;
    const next = roundTrip(tx([{ op: 'update', id: s, path: 'style.mobile.gap', value: 8 }]));
    expect(next.nodes[s]!.style.mobile).toEqual({ gap: 8 });
  });

  it('remove e reinsere a subárvore inteira com os mesmos ids', () => {
    const s = sections()[2]!;
    const next = roundTrip(tx([{ op: 'remove', id: s }]));
    expect(next.nodes[s]).toBeUndefined();
  });

  it('move entre irmãos e de volta', () => {
    const [a, b] = sections();
    const next = roundTrip(tx([{ op: 'move', id: a!, parent: page(), index: 1 }]));
    expect(next.nodes[page()]!.children.slice(0, 2)).toEqual([b, a]);
  });

  it('insert gera ids e a inversa remove', () => {
    const s = sections()[1]!;
    roundTrip(tx([{ op: 'insert', parent: s, index: 0, node: { type: 'divider', props: {} } }]));
  });

  it('transação é tudo ou nada', () => {
    const text = firstOf('text');
    const r = applyTransaction(
      doc,
      tx([
        { op: 'update', id: text.id, path: 'props.content', value: 'ok' },
        { op: 'update', id: text.id, path: 'props.tag', value: 'marquee' },
      ]),
    );
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.opIndex).toBe(1);
  });
});

describe('regras', () => {
  it('não deixa colocar seção dentro de card', () => {
    const card = firstOf('card');
    const r = applyTransaction(doc, tx([{ op: 'move', id: sections()[0]!, parent: card.id, index: 0 }]));
    expect(r.ok).toBe(false);
  });

  it('não deixa mover para dentro de si mesmo', () => {
    const s = sections()[2]!;
    const inner = doc.nodes[s]!.children[0]!;
    const r = applyTransaction(doc, tx([{ op: 'move', id: s, parent: inner, index: 0 }]));
    expect(r.ok).toBe(false);
  });

  it('nó travado (e seus filhos) não muda', () => {
    const s = sections()[2]!;
    const locked = applyTransaction(doc, commands.toggle(doc, s, 'locked'));
    if (!locked.ok) throw new Error(locked.error);
    const child = locked.doc.nodes[s]!.children[0]!;
    expect(applyTransaction(locked.doc, tx([{ op: 'remove', id: s }])).ok).toBe(false);
    expect(applyTransaction(locked.doc, tx([{ op: 'update', id: child, path: 'style.base.gap', value: 4 }])).ok).toBe(false);
    // destravar continua possível
    expect(applyTransaction(locked.doc, commands.toggle(locked.doc, s, 'locked')).ok).toBe(true);
  });

  it('caminhos estruturais não são editáveis por update', () => {
    const text = firstOf('text');
    expect(applyTransaction(doc, tx([{ op: 'update', id: text.id, path: 'parent', value: null }])).ok).toBe(false);
  });

  it('modo simples só aceita slots', () => {
    const text = firstOf('text');
    const ok = applyTransaction(doc, tx([{ op: 'update', id: text.id, path: 'props.content', value: 'x' }]), { mode: 'simple' });
    const style = applyTransaction(doc, tx([{ op: 'update', id: text.id, path: 'style.base.color', value: 'red' }]), { mode: 'simple' });
    const struct = applyTransaction(doc, tx([{ op: 'remove', id: text.id }]), { mode: 'simple' });
    expect([ok.ok, style.ok, struct.ok]).toEqual([true, false, false]);
  });

  it('tokens são validados', () => {
    expect(applyTransaction(doc, commands.setToken('color.primary', '#000')).ok).toBe(true);
    expect(applyTransaction(doc, commands.setToken('color.primary', 'red;}')).ok).toBe(false);
    expect(applyTransaction(doc, commands.setToken('color.primary', undefined)).ok).toBe(false);
  });
});

describe('histórico', () => {
  it('desfaz e refaz', () => {
    const text = firstOf('text');
    let h = emptyHistory();
    const c = commit(doc, h, commands.setProp(text.id, 'content', 'A'));
    if (!c.ok) throw new Error(c.error);
    h = c.history;
    const u = undo(c.doc, h);
    if (!u.ok) throw new Error(u.error);
    expect(u.doc).toEqual(doc);
    const r = redo(u.doc, u.history);
    if (!r.ok) throw new Error(r.error);
    expect(r.doc).toEqual(c.doc);
  });

  it('junta edições seguidas com a mesma chave em um passo', () => {
    const s = sections()[1]!;
    let d = doc;
    let h = emptyHistory();
    for (const [i, v] of [10, 20, 30].entries()) {
      const c = commit(d, h, commands.setStyle(s, 'base', 'gap', v), { mergeKey: 'gap', now: 1000 + i * 100 });
      if (!c.ok) throw new Error(c.error);
      d = c.doc;
      h = c.history;
    }
    expect(h.past).toHaveLength(1);
    const u = undo(d, h);
    if (!u.ok) throw new Error(u.error);
    expect(u.doc).toEqual(doc);
  });
});

describe('comandos', () => {
  it('duplicar cria cópia com ids novos logo abaixo', () => {
    const card = firstOf('card');
    const dup = commands.duplicate(doc, card.id)!;
    const r = applyTransaction(doc, dup.tx);
    if (!r.ok) throw new Error(r.error);
    const siblings = r.doc.nodes[card.parent!]!.children;
    expect(siblings[siblings.indexOf(card.id) + 1]).toBe(dup.newId);
    expect(validateDocument(r.doc)).toEqual([]);
  });

  it('mover para cima no topo não faz nada', () => {
    expect(commands.moveBy(doc, sections()[0]!, -1)).toBeNull();
  });

  it('ponto de inserção: elemento vai depois do elemento selecionado', () => {
    const text = firstOf('text');
    const at = commands.insertionPoint(doc, text.id, page(), { type: 'button' })!;
    expect(at.parent).toBe(text.parent);
    expect(at.index).toBe(doc.nodes[text.parent!]!.children.indexOf(text.id) + 1);
  });

  it('ponto de inserção: seção vai depois da seção selecionada', () => {
    const text = firstOf('text');
    const at = commands.insertionPoint(doc, text.id, page(), { type: 'section' })!;
    expect(at.parent).toBe(page());
    expect(at.index).toBe(1);
  });
});

describe('seleção por níveis', () => {
  // Hero: seção › grid › stack › texto
  let hero: NodeId, grid: NodeId, col: NodeId, title: NodeId, otherSection: NodeId;
  beforeEach(() => {
    hero = sections()[1]!;
    grid = doc.nodes[hero]!.children.find((c) => doc.nodes[c]!.type === 'grid')!;
    col = doc.nodes[grid]!.children[0]!;
    title = doc.nodes[col]!.children[1]!;
    otherSection = sections()[2]!;
  });

  it('primeiro clique pega a seção', () => {
    expect(nextSelection(doc, null, title)).toBe(hero);
  });

  it('cliques seguidos descem um nível por vez', () => {
    expect(nextSelection(doc, hero, title)).toBe(grid);
    expect(nextSelection(doc, grid, title)).toBe(col);
    expect(nextSelection(doc, col, title)).toBe(title);
    expect(nextSelection(doc, title, title)).toBe(title);
  });

  it('clique num irmão mantém o nível', () => {
    const eyebrow = doc.nodes[col]!.children[0]!;
    expect(nextSelection(doc, title, eyebrow)).toBe(eyebrow);
  });

  it('clique em outra seção volta ao nível de seção', () => {
    const deep = doc.nodes[otherSection]!.children[0]!;
    expect(nextSelection(doc, title, deep)).toBe(otherSection);
  });

  it('Esc sobe e Enter desce', () => {
    expect(parentSelection(doc, title)).toBe(col);
    expect(parentSelection(doc, hero)).toBeNull();
    expect(childSelection(doc, col)).toBe(doc.nodes[col]!.children[0]);
  });

  it('modo simples pula direto para nós com slot', () => {
    const hasSlot = (id: NodeId) => !!doc.nodes[id]?.slots?.length;
    expect(nextSelection(doc, null, title, hasSlot)).toBe(title);
  });
});
