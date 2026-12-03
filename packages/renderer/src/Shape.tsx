import type { PropsOf } from '@sb/schema';
import { isTokenRef } from '@sb/schema';
import { tokenVar } from '@sb/style';

const colorOf = (c: PropsOf<'shape'>['color']) => (isTokenRef(c) ? tokenVar(c.token) : c);

/** Formas decorativas. Ocupam o tamanho definido no estilo do nó; o desenho escala junto. */
export function ShapeArt({ kind, color, uid }: PropsOf<'shape'> & { uid: string }) {
  const fill = colorOf(color);
  switch (kind) {
    case 'glow':
      return <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: `radial-gradient(circle, ${fill} 0%, transparent 68%)` }} />;
    case 'blob':
      return (
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <path
            fill={fill}
            d="M44.6,-58.3C56.9,-47.5,65,-32.1,69.4,-15.3C73.8,1.5,74.5,19.7,66.7,33.4C58.9,47.1,42.6,56.3,25.3,63.5C8,70.7,-10.3,75.9,-27.5,71.4C-44.7,66.9,-60.8,52.7,-68.6,35.1C-76.4,17.5,-75.9,-3.5,-68.6,-20.6C-61.3,-37.7,-47.2,-50.9,-32,-61.1C-16.8,-71.3,-0.5,-78.5,15.1,-76.9C30.7,-75.3,32.3,-69.1,44.6,-58.3Z"
            transform="translate(100 100)"
          />
        </svg>
      );
    case 'ring':
      return (
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="92" fill="none" stroke={fill} strokeWidth="2" />
          <circle cx="100" cy="100" r="64" fill="none" stroke={fill} strokeWidth="1" />
        </svg>
      );
    case 'dots':
      return (
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <pattern id={`dots-${uid}`} width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="2" fill={fill} />
            </pattern>
          </defs>
          <rect width="200" height="200" fill={`url(#dots-${uid})`} />
        </svg>
      );
  }
}
