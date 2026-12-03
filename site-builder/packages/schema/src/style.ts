import { z } from 'zod';

/**
 * Referência a um token global do site, ex.: { token: 'color.primary' }.
 * O caminho é `<grupo>.<chave>` dentro de `Tokens`.
 */
export const TokenRef = z.object({ token: z.string().regex(/^[a-z]+\.[a-zA-Z0-9_-]+$/) }).strict();
export type TokenRef = z.infer<typeof TokenRef>;

export const isTokenRef = (v: unknown): v is TokenRef =>
  typeof v === 'object' && v !== null && 'token' in v && typeof (v as TokenRef).token === 'string';

/** Valor literal ou token. */
export const val = <T extends z.ZodType>(t: T) => z.union([t, TokenRef]);

/**
 * Strings que acabam dentro do CSS não podem conter caracteres que
 * fechem a declaração ou a regra. Isso bloqueia injeção de CSS vinda da IA ou do usuário.
 */
export const SafeCss = z.string().max(200).regex(/^[^;{}<>\\"`]*$/, 'valor de CSS inválido');

export const Color = SafeCss;
export const Space = z.number().min(0).max(640);
export const Size = z.union([
  z.number().min(0).max(4000),
  z.enum(['auto', 'fill', 'fit']),
  z.string().regex(/^\d+(\.\d+)?(px|%|vh|vw|rem|ch)$/),
]);
export type Size = z.infer<typeof Size>;

/** Deslocamento de posição: aceita negativos (forma vazando para fora da seção). */
export const Offset = z.union([z.number().min(-4000).max(4000), z.string().regex(/^-?\d+(\.\d+)?(px|%|vh|vw|rem)$/)]);
export type Offset = z.infer<typeof Offset>;

export const Background = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('color'), color: val(Color) }).strict(),
  z
    .object({
      kind: z.literal('gradient'),
      angle: z.number().min(0).max(360),
      stops: z
        .array(z.object({ color: val(Color), at: z.number().min(0).max(100) }).strict())
        .min(2)
        .max(6),
    })
    .strict(),
  z
    .object({
      kind: z.literal('image'),
      src: SafeCss,
      fit: z.enum(['cover', 'contain']).optional(),
      overlay: val(Color).optional(),
    })
    .strict(),
]);
export type Background = z.infer<typeof Background>;

export const Shadow = z
  .object({
    x: z.number(),
    y: z.number(),
    blur: z.number().min(0),
    spread: z.number().optional(),
    color: Color,
  })
  .strict();
export type Shadow = z.infer<typeof Shadow>;

export const Border = z
  .object({
    width: z.number().min(0).max(32),
    style: z.enum(['solid', 'dashed', 'dotted']),
    color: val(Color),
  })
  .strict();

const Corners = z.tuple([z.number(), z.number(), z.number(), z.number()]);
const Sides = z.tuple([val(Space), val(Space), val(Space), val(Space)]);

/**
 * Tudo que o editor e a IA podem mudar no visual de um nó.
 * `strict()` impede propriedades que o renderizador e o compilador não conhecem.
 */
export const Style = z
  .object({
    // ── Estilo
    background: Background,
    radius: z.union([val(z.number().min(0)), Corners]),
    border: Border,
    shadow: z.union([z.array(Shadow).max(4), TokenRef]),
    opacity: z.number().min(0).max(1),

    // ── Layout
    display: z.enum(['flex', 'grid', 'block', 'none']),
    direction: z.enum(['row', 'column']),
    wrap: z.boolean(),
    gap: val(Space),
    padding: z.union([val(Space), Sides]),
    align: z.enum(['start', 'center', 'end', 'stretch']),
    justify: z.enum(['start', 'center', 'end', 'between', 'around']),
    alignSelf: z.enum(['start', 'center', 'end', 'stretch']),
    columns: z.number().int().min(1).max(12),
    width: Size,
    height: Size,
    maxWidth: Size,
    minHeight: Size,
    aspect: z.string().regex(/^\d+(\.\d+)?\/\d+(\.\d+)?$/),

    // ── Posição (formas decorativas)
    position: z.enum(['relative', 'absolute']),
    top: Offset,
    right: Offset,
    bottom: Offset,
    left: Offset,
    zIndex: z.number().int().min(-1).max(10),

    // ── Tipografia
    textStyle: z.string().regex(/^[a-zA-Z0-9_-]+$/),
    fontSize: val(z.number().min(8).max(240)),
    fontWeight: z.number().int().min(100).max(900),
    lineHeight: z.number().min(0.8).max(3),
    letterSpacing: z.number().min(-0.2).max(0.5),
    textAlign: z.enum(['left', 'center', 'right']),
    color: val(Color),
  })
  .partial()
  .strict();
export type Style = z.infer<typeof Style>;
export type StyleKey = keyof Style;

export const BREAKPOINTS = ['base', 'tablet', 'mobile'] as const;
export type Breakpoint = (typeof BREAKPOINTS)[number];

/** `base` é o desktop; os outros guardam só o que muda. */
export const ResponsiveStyle = z
  .object({
    base: Style,
    tablet: Style.optional(),
    mobile: Style.optional(),
    hover: Style.optional(),
  })
  .strict();
export type ResponsiveStyle = z.infer<typeof ResponsiveStyle>;
