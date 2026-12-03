import type { Link } from '@sb/schema';

const SAFE_URL = /^(https?:\/\/|\/|#)/i;

/** Converte um Link do schema em href seguro. Nunca devolve `javascript:` e afins. */
export function hrefFor(link: Link): string {
  const v = link.value.trim();
  switch (link.kind) {
    case 'anchor':
      return `#${v.replace(/^#/, '')}`;
    case 'email':
      return `mailto:${v.replace(/^mailto:/i, '')}`;
    case 'phone':
      return `tel:${v.replace(/^tel:/i, '').replace(/[^\d+]/g, '')}`;
    case 'page':
      return v.startsWith('/') ? v : `/${v}`;
    case 'url':
      if (/^mailto:/i.test(v) || /^tel:/i.test(v)) return v;
      return SAFE_URL.test(v) ? v : '#';
  }
}
