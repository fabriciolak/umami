'use client';

import { EXAMPLES } from '@sb/examples';
import { SiteDocument, normalizeSite, validateDocument } from '@sb/schema';

/**
 * Enquanto não há banco, o documento fica no navegador. Qualquer leitura
 * passa pelo schema: um rascunho corrompido cai de volta no exemplo.
 */
const key = (siteId: string) => `sb:site:${siteId}`;

export function loadDocument(siteId: string): { doc: SiteDocument; restored: boolean } | null {
  try {
    const raw = localStorage.getItem(key(siteId));
    if (raw) {
      const parsed = SiteDocument.safeParse(JSON.parse(raw));
      if (parsed.success && validateDocument(parsed.data).length === 0) return { doc: parsed.data, restored: true };
    }
  } catch {
    // armazenamento indisponível ou rascunho inválido
  }
  const example = EXAMPLES[siteId];
  return example ? { doc: normalizeSite(example), restored: false } : null;
}

export function saveDocument(doc: SiteDocument) {
  try {
    localStorage.setItem(key(doc.siteId), JSON.stringify(doc));
  } catch {
    // sem armazenamento: o editor continua funcionando, só não guarda
  }
}

export function clearDocument(siteId: string) {
  try {
    localStorage.removeItem(key(siteId));
  } catch {
    // idem
  }
}
