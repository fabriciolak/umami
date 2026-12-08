import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadSkills, skillsFor, parseSkill } from './skills.mjs';
import { normalizeDirecao } from './onboarding.mjs';
import { extractJson } from './ai.mjs';

const SKILLS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../skills');

describe('skills', () => {
  it('lê o cabeçalho', () => {
    const s = parseSkill('---\nnome: Teste\nescopo: back\netapas: [backend]\nordem: 3\n---\nCorpo', 'x.md');
    expect(s).toMatchObject({ nome: 'Teste', escopo: 'back', etapas: ['backend'], ordem: 3 });
  });
  it('escolhe por etapa e tipo', () => {
    const all = loadSkills(SKILLS);
    expect(all.length).toBeGreaterThan(0);
    const ident = skillsFor(all, { etapa: 'identidade', tipo: 'site' });
    expect(ident.every((s) => s.etapas.includes('identidade'))).toBe(true);
    const back = { ...parseSkill('---\nnome: B\nescopo: back\netapas: [construcao]\n---\nx', 'b.md') };
    expect(skillsFor([back], { etapa: 'construcao', tipo: 'site' })).toHaveLength(0);
    expect(skillsFor([back], { etapa: 'construcao', tipo: 'plataforma' })).toHaveLength(1);
  });
});

describe('normalizeDirecao', () => {
  const base = { cores: { estrategia: 'contida', fundo: '#ffffff', superficie: '#f4f4f4', texto: '#111111', apoio: '#555555', destaque: '#c2410c', sobreDestaque: '#ffffff', linha: '#dddddd' }, secoes: [{ id: 'abertura', tipo: 'abertura', titulo: 'Oi' }] };
  it('troca cor inválida pela do rascunho e limita o raio', () => {
    const d = normalizeDirecao({ cores: { destaque: 'vermelho' }, forma: { raio: 300 } }, base);
    expect(d.cores.destaque).toBe('#c2410c');
    expect(d.forma.raio).toBeLessThanOrEqual(40);
  });
  it('descarta tipos de seção desconhecidos e ids repetidos', () => {
    const d = normalizeDirecao({ secoes: [{ id: 'a', tipo: 'abertura', titulo: 'A' }, { id: 'a', tipo: 'recursos', titulo: 'B' }, { id: 'c', tipo: 'inexistente', titulo: 'C' }] }, base);
    const ids = d.secoes.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(d.secoes.every((s) => s.tipo !== 'inexistente')).toBe(true);
  });
});

describe('extractJson', () => {
  it('acha o objeto no meio do texto', () => {
    expect(extractJson('Aqui vai:\n```json\n{"a": {"b": 1}}\n```\nfim')).toEqual({ a: { b: 1 } });
  });
});
