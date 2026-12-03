/**
 * Leitura e escrita por caminho com pontos ('style.base.padding').
 * `setAtPath` muta o objeto: use dentro de um rascunho do Immer ou numa cópia.
 */

const FORBIDDEN = new Set(['__proto__', 'prototype', 'constructor']);

export function splitPath(path: string): string[] {
  const parts = path.split('.');
  if (parts.some((p) => p === '' || FORBIDDEN.has(p))) {
    throw new Error(`Caminho inválido: ${path}`);
  }
  return parts;
}

export function getAtPath(obj: unknown, path: string): unknown {
  let cur: unknown = obj;
  for (const key of splitPath(path)) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}

/** `value === undefined` remove a chave. Cria objetos intermediários quando faltam. */
export function setAtPath(obj: Record<string, unknown>, path: string, value: unknown): void {
  const parts = splitPath(path);
  const last = parts.pop()!;
  let cur: Record<string, unknown> = obj;
  for (const key of parts) {
    const next = cur[key];
    if (next === null || typeof next !== 'object') {
      if (value === undefined) return;
      cur[key] = {};
    }
    cur = cur[key] as Record<string, unknown>;
  }
  if (value === undefined) delete cur[last];
  else cur[last] = value;
}
