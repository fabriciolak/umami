// Scrollable panel body with a "back to top" button that appears after scrolling.
import { useRef, useState, type ReactNode } from 'react';
import { ArrowUp } from 'lucide-react';

export function ScrollArea({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  return (
    <div className="scroll-area-wrap">
      <div ref={ref} className={className} onScroll={(e) => setShow((e.currentTarget as HTMLDivElement).scrollTop > 240)}>
        {children}
      </div>
      {show && (
        <button className="to-top" title="Voltar ao topo" onClick={() => ref.current?.scrollTo({ top: 0, behavior: 'smooth' })}>
          <ArrowUp size={13} /> Topo
        </button>
      )}
    </div>
  );
}
