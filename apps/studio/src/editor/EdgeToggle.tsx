// Small pill handle sitting on the inner edge of a side panel (half over the panel,
// half over the page). The chevron points where the panel will go.
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function EdgeToggle({ side, open, width, onToggle }: { side: 'left' | 'right'; open: boolean; width: number; onToggle: () => void }) {
  const edge = open ? width : 0;
  const style: React.CSSProperties = side === 'left' ? { left: edge } : { right: edge };
  const pointsLeft = (side === 'left') === open; // closing the left panel / opening the right one
  const label = `${open ? 'Esconder' : 'Mostrar'} painel da ${side === 'left' ? 'esquerda' : 'direita'} (${side === 'left' ? '[' : ']'})`;
  return (
    <button className={`edge-toggle ${side} ${open ? 'is-open' : 'is-closed'}`} style={style} onClick={onToggle} title={label} aria-label={label}>
      {pointsLeft ? <ChevronLeft size={12} strokeWidth={2.25} /> : <ChevronRight size={12} strokeWidth={2.25} />}
    </button>
  );
}
