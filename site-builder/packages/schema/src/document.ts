import { z } from 'zod';
import { Node, NodeId, NestedNodeSchema, type NestedNode } from './nodes';
import { Tokens } from './tokens';

export const SCHEMA_VERSION = 1;

/** O documento que o editor edita e o banco guarda. Árvore normalizada. */
export const SiteDocument = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    siteId: z.string().min(1).max(64),
    name: z.string().max(120),
    tokens: Tokens,
    pages: z.array(NodeId).min(1),
    nodes: z.record(NodeId, Node),
  })
  .strict();
export type SiteDocument = z.infer<typeof SiteDocument>;

/** Formato aninhado: entrada da IA, sites de exemplo, exportação para leitura humana. */
export type NestedSite = {
  schemaVersion: typeof SCHEMA_VERSION;
  siteId?: string;
  name: string;
  tokens: Tokens;
  pages: Extract<NestedNode, { type: 'page' }>[];
};

export const NestedSiteSchema = z
  .object({
    schemaVersion: z.literal(SCHEMA_VERSION),
    siteId: z.string().min(1).max(64).optional(),
    name: z.string().max(120),
    tokens: Tokens,
    pages: z.array(NestedNodeSchema).min(1),
  })
  .strict() as unknown as z.ZodType<NestedSite>;

/**
 * JSON Schema do site aninhado, para saída estruturada dos modelos de IA.
 * Gerado da mesma fonte que valida o editor.
 */
export function nestedSiteJsonSchema(): Record<string, unknown> {
  return z.toJSONSchema(NestedSiteSchema, { unrepresentable: 'any' }) as Record<string, unknown>;
}

export function nestedNodeJsonSchema(): Record<string, unknown> {
  return z.toJSONSchema(NestedNodeSchema, { unrepresentable: 'any' }) as Record<string, unknown>;
}
