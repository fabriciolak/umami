import { describe, expect, it } from 'vitest';
import { EXAMPLES, padaria } from '../../examples/src';
import {
  normalizeSite,
  denormalizeSite,
  validateDocument,
  pathTo,
  Style,
  nestedSiteJsonSchema,
  getAtPath,
  setAtPath,
  type SiteDocument,
} from './index';

describe('exemplos', () => {
  for (const [id, site] of Object.entries(EXAMPLES)) {
    it(`${id} normaliza sem erros`, () => {
      const doc = normalizeSite(site);
      expect(validateDocument(doc)).toEqual([]);
      expect(doc.pages).toHaveLength(1);
      expect(Object.keys(doc.nodes).length).toBeGreaterThan(15);
    });
  }
});

describe('normalize / denormalize', () => {
  it('ida e volta preserva a árvore', () => {
    const doc = normalizeSite(padaria);
    const back = normalizeSite(denormalizeSite(doc));
    expect(back).toEqual(doc);
  });

  it('preenche slots padrão em texto, imagem e botão', () => {
    const doc = normalizeSite(padaria);
    const nodes = Object.values(doc.nodes);
    expect(nodes.filter((n) => n.type === 'text').every((n) => n.slots?.[0]?.path === 'props.content')).toBe(true);
    expect(nodes.find((n) => n.type === 'button')?.slots?.map((s) => s.kind)).toEqual(['text', 'link']);
    expect(nodes.find((n) => n.type === 'section')?.slots).toBeUndefined();
  });

  it('recusa encaixe inválido (texto direto na página)', () => {
    const bad = structuredClone(padaria);
    bad.pages[0]!.children = [{ type: 'text', props: { tag: 'p', content: 'solto' } }];
    expect(() => normalizeSite(bad)).toThrow(/não pode conter/);
  });

  it('recusa propriedades desconhecidas no estilo', () => {
    expect(Style.safeParse({ fontFamily: 'Comic Sans' }).success).toBe(false);
  });

  it('recusa injeção de CSS em cores', () => {
    expect(Style.safeParse({ color: 'red; } body { display: none' }).success).toBe(false);
  });
});

describe('integridade', () => {
  it('detecta pai incorreto e órfãos', () => {
    const doc: SiteDocument = normalizeSite(padaria);
    const [someId] = Object.keys(doc.nodes).filter((id) => doc.nodes[id]!.type === 'text');
    doc.nodes[someId!]!.parent = doc.pages[0]!;
    expect(validateDocument(doc).some((e) => e.includes('Pai incorreto'))).toBe(true);
  });

  it('pathTo vai da página ao nó', () => {
    const doc = normalizeSite(padaria);
    const text = Object.values(doc.nodes).find((n) => n.type === 'text')!;
    const path = pathTo(doc, text.id);
    expect(doc.nodes[path[0]!]!.type).toBe('page');
    expect(doc.nodes[path[1]!]!.type).toBe('section');
    expect(path.at(-1)).toBe(text.id);
  });
});

describe('paths', () => {
  it('lê, escreve e remove', () => {
    const o: Record<string, unknown> = {};
    setAtPath(o, 'style.base.padding', 12);
    expect(getAtPath(o, 'style.base.padding')).toBe(12);
    setAtPath(o, 'style.base.padding', undefined);
    expect(getAtPath(o, 'style.base')).toEqual({});
  });

  it('bloqueia __proto__', () => {
    expect(() => setAtPath({}, '__proto__.x', 1)).toThrow();
  });
});

describe('JSON Schema para a IA', () => {
  it('é gerado a partir do mesmo Zod', () => {
    const js = nestedSiteJsonSchema();
    expect(JSON.stringify(js)).toContain('"section"');
    expect(JSON.stringify(js).length).toBeGreaterThan(2000);
  });
});
