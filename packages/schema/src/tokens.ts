import { z } from 'zod';
import { Color, Shadow, SafeCss } from './style';

export const FontRef = z
  .object({
    family: SafeCss,
    fallback: z.enum(['serif', 'sans-serif', 'monospace', 'system-ui']),
    source: z.enum(['google', 'system']),
    weights: z.array(z.number().int().min(100).max(900)).min(1).max(6),
  })
  .strict();
export type FontRef = z.infer<typeof FontRef>;

export const TypeStyle = z
  .object({
    font: z.enum(['heading', 'body']),
    size: z.number().min(8).max(240),
    /** Tamanho no celular. Se ausente, usa `size`. */
    mobileSize: z.number().min(8).max(240).optional(),
    weight: z.number().int().min(100).max(900),
    lineHeight: z.number().min(0.8).max(3),
    letterSpacing: z.number().min(-0.2).max(0.5).optional(),
    uppercase: z.boolean().optional(),
  })
  .strict();
export type TypeStyle = z.infer<typeof TypeStyle>;

const Key = z.string().regex(/^[a-zA-Z0-9_-]+$/);

/**
 * Cores que todo site precisa ter: o CSS base (botões, corpo da página) depende delas.
 * Outras cores são livres.
 */
export const REQUIRED_COLOR_TOKENS = ['primary', 'onPrimary', 'background', 'surface', 'text', 'muted', 'border'] as const;

/** Estilos de texto que todo site tem. Blocos da galeria podem contar com eles. */
export const REQUIRED_TYPE_TOKENS = ['display', 'h2', 'h3', 'body', 'small'] as const;

export const Tokens = z
  .object({
    color: z
      .record(Key, Color)
      .refine((c) => REQUIRED_COLOR_TOKENS.every((k) => k in c), {
        message: `Faltam cores obrigatórias (${REQUIRED_COLOR_TOKENS.join(', ')})`,
      }),
    font: z.object({ heading: FontRef, body: FontRef }).strict(),
    type: z.record(Key, TypeStyle).refine((t) => REQUIRED_TYPE_TOKENS.every((k) => k in t), {
      message: `Faltam estilos de texto obrigatórios (${REQUIRED_TYPE_TOKENS.join(', ')})`,
    }),
    space: z.record(Key, z.number().min(0).max(640)),
    radius: z.record(Key, z.number().min(0).max(999)),
    shadow: z.record(Key, z.array(Shadow).max(4)),
  })
  .strict();
export type Tokens = z.infer<typeof Tokens>;

export type TokenGroup = keyof Tokens;

/** Resolve `{ token: 'color.primary' }` para o valor bruto, ou undefined. */
export function resolveToken(tokens: Tokens, ref: string): unknown {
  const [group = '', key = ''] = ref.split('.');
  const bucket = (tokens as unknown as Record<string, Record<string, unknown> | undefined>)[group];
  return bucket?.[key];
}
