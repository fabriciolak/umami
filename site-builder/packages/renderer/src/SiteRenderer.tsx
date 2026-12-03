import { createElement, type ReactNode } from 'react';
import { icons } from 'lucide-react';
import type { Node, NodeId, SiteDocument } from '@sb/schema';
import { isTokenRef } from '@sb/schema';
import { nodeClass, tokenVar } from '@sb/style';
import { hrefFor } from './links';
import { ShapeArt } from './Shape';

/**
 * `static`: HTML limpo para publicar e exportar.
 * `editor`: o mesmo HTML com `data-node-id` em cada nó, para seleção e medida.
 */
export type RenderMode = 'static' | 'editor';

/**
 * Sem Context de propósito: o mesmo componente roda no editor (cliente) e na
 * renderização estática (servidor), onde Context não existe.
 */
interface Ctx {
  doc: SiteDocument;
  mode: RenderMode;
}

const pascal = (kebab: string) => kebab.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());

export function iconExists(name: string): boolean {
  return pascal(name) in icons;
}

export function SiteRenderer({ doc, pageId, mode = 'static' }: { doc: SiteDocument; pageId: NodeId; mode?: RenderMode }) {
  return <RenderNode id={pageId} ctx={{ doc, mode }} />;
}

function RenderNode({ id, ctx }: { id: NodeId; ctx: Ctx }) {
  const { doc, mode } = ctx;
  const node = doc.nodes[id];
  if (!node || node.hidden) return null;

  const editor = mode === 'editor';
  const base = (extra: string) => ({
    className: `${extra} ${nodeClass(node.id)}`,
    ...(editor ? { 'data-node-id': node.id, 'data-node-type': node.type } : {}),
  });
  const kids = (): ReactNode => node.children.map((c) => <RenderNode key={c} id={c} ctx={ctx} />);
  const emptyClass = editor && node.children.length === 0 ? ' sb-empty' : '';

  return renderByType(node, base, kids, emptyClass);
}

function renderByType(
  node: Node,
  base: (extra: string) => Record<string, string>,
  kids: () => ReactNode,
  emptyClass: string,
): ReactNode {
  switch (node.type) {
    case 'page':
      return <div {...base('sb-page')}>{kids()}</div>;

    case 'section':
      return createElement(
        node.props.tag,
        { ...base(`sb-section${emptyClass}`), ...(node.props.anchor ? { id: node.props.anchor } : {}) },
        kids(),
      );

    case 'stack':
    case 'grid':
    case 'card':
      return <div {...base(`sb-${node.type}${emptyClass}`)}>{kids()}</div>;

    case 'text':
      return createElement(node.props.tag, base('sb-text'), node.props.content);

    case 'image':
      if (!node.props.src) {
        return (
          <div {...base('sb-image sb-image-placeholder')} role="img" aria-label={node.props.alt}>
            {node.props.alt}
          </div>
        );
      }
      return (
        <img
          {...base('sb-image')}
          src={node.props.src}
          alt={node.props.alt}
          loading="lazy"
          decoding="async"
          style={node.props.fit === 'contain' ? { objectFit: 'contain' } : undefined}
        />
      );

    case 'button': {
      const { link, label, variant } = node.props;
      const external = link.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {};
      return (
        <a {...base(`sb-btn sb-btn--${variant}`)} href={hrefFor(link)} {...external}>
          {label}
        </a>
      );
    }

    case 'icon': {
      const Icon = icons[pascal(node.props.name) as keyof typeof icons];
      const size = node.props.size ?? 24;
      return (
        <span {...base('sb-icon')} aria-hidden="true">
          {Icon ? (
            <Icon size={size} strokeWidth={node.props.strokeWidth ?? 1.75} />
          ) : (
            <svg width={size} height={size} viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeDasharray="3 3" />
            </svg>
          )}
        </span>
      );
    }

    case 'shape':
      return (
        <div {...base('sb-shape')} aria-hidden="true">
          <ShapeArt {...node.props} uid={node.id} />
        </div>
      );

    case 'divider':
      return <hr {...base('sb-divider')} />;
  }
}

/** Cor de um valor que pode ser token, para estilos inline. */
export const cssColor = (c: unknown) => (isTokenRef(c) ? tokenVar(c.token) : String(c));
