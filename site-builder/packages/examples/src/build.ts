/**
 * Atalhos para escrever sites de exemplo à mão sem repetir boilerplate.
 * O resultado é um `NestedSite` comum: o mesmo formato que a IA vai gerar.
 */
import type { NestedNode, PropsOf, ResponsiveStyle, Style, Link } from '@sb/schema';

type Extra = Partial<Omit<ResponsiveStyle, 'base'>> & { name?: string };

const rs = (base: Style = {}, extra: Extra = {}): ResponsiveStyle => {
  const { name: _n, ...rest } = extra;
  return { base, ...rest };
};

const meta = { createdBy: 'system' as const };

export const page = (props: PropsOf<'page'>, children: NestedNode[]): NestedNode => ({
  type: 'page',
  props,
  style: rs(),
  meta,
  children,
});

export const section = (
  props: PropsOf<'section'>,
  style: Style,
  children: NestedNode[],
  extra: Extra = {},
): NestedNode => ({ type: 'section', name: extra.name, props, style: rs(style, extra), meta, children });

export const stack = (style: Style, children: NestedNode[], extra: Extra = {}): NestedNode => ({
  type: 'stack',
  name: extra.name,
  props: {},
  style: rs(style, extra),
  meta,
  children,
});

export const grid = (style: Style, children: NestedNode[], extra: Extra = {}): NestedNode => ({
  type: 'grid',
  name: extra.name,
  props: {},
  style: rs({ display: 'grid', ...style }, extra),
  meta,
  children,
});

export const card = (style: Style, children: NestedNode[], extra: Extra = {}): NestedNode => ({
  type: 'card',
  name: extra.name,
  props: {},
  style: rs(style, extra),
  meta,
  children,
});

export const text = (
  tag: PropsOf<'text'>['tag'],
  content: string,
  style: Style = {},
  extra: Extra = {},
): NestedNode => ({ type: 'text', name: extra.name, props: { tag, content }, style: rs(style, extra), meta });

export const image = (alt: string, style: Style = {}, extra: Extra & { prompt?: string } = {}): NestedNode => {
  const { prompt, ...rest } = extra;
  return {
    type: 'image',
    name: rest.name,
    props: { src: '', alt, fit: 'cover', ...(prompt ? { prompt } : {}) },
    style: rs(style, rest),
    meta,
  };
};

export const url = (value: string, newTab = false): Link => ({ kind: 'url', value, ...(newTab ? { newTab } : {}) });
export const anchor = (value: string): Link => ({ kind: 'anchor', value });

export const button = (
  label: string,
  link: Link,
  variant: PropsOf<'button'>['variant'] = 'primary',
  style: Style = {},
  extra: Extra = {},
): NestedNode => ({ type: 'button', name: extra.name, props: { label, link, variant }, style: rs(style, extra), meta });

export const icon = (name: string, style: Style = {}, size = 24): NestedNode => ({
  type: 'icon',
  props: { set: 'lucide', name, size, strokeWidth: 1.75 },
  style: rs(style),
  meta,
});

export const shape = (kind: PropsOf<'shape'>['kind'], color: PropsOf<'shape'>['color'], style: Style): NestedNode => ({
  type: 'shape',
  props: { kind, color },
  style: rs({ position: 'absolute', zIndex: 0, ...style }),
  meta,
});

export const divider = (style: Style = {}): NestedNode => ({ type: 'divider', props: {}, style: rs(style), meta });

export const t = (token: string) => ({ token });

/** Faixa de conteúdo centralizada, com largura máxima. */
export const content = (style: Style, children: NestedNode[], extra: Extra = {}): NestedNode =>
  stack({ width: 'fill', maxWidth: 1120, alignSelf: 'center', ...style }, children, extra);
