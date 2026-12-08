// Motion model shared by the editor UI, the canvas and the published-page runtime.

export type EnterType = 'none' | 'fade-up' | 'fade' | 'zoom' | 'from-left' | 'from-right' | 'blur' | 'flip-3d';
export type HoverType = 'none' | 'lift' | 'grow' | 'tilt-3d' | 'glow' | 'rotate';
export type LoopType = 'none' | 'float' | 'spin-3d' | 'sway-3d' | 'pulse' | 'swing' | 'spin';
export type ScrollType = 'none' | 'parallax' | 'rotate-3d' | 'rotate' | 'scale' | 'fade-out' | 'blur-out' | 'follow' | 'slide-x' | 'curve-out';
export type SplitType = 'none' | 'words' | 'letters';

export interface Motion {
  enter?: { type: EnterType; dur: number; delay: number; split: SplitType; stagger: number };
  hover?: { type: HoverType; amount: number };
  loop?: { type: LoopType; dur: number; amount: number; floorShadow: boolean };
  scroll?: { type: ScrollType; amount: number };
}

export const MOTION_ATTR = 'data-esfx-motion';

export const ENTER_TYPES: { id: EnterType; label: string }[] = [
  { id: 'none', label: 'Nenhum' },
  { id: 'fade-up', label: 'Subir' },
  { id: 'fade', label: 'Surgir' },
  { id: 'zoom', label: 'Zoom' },
  { id: 'from-left', label: 'Da esquerda' },
  { id: 'from-right', label: 'Da direita' },
  { id: 'blur', label: 'Desfoque' },
  { id: 'flip-3d', label: 'Virar 3D' },
];
export const HOVER_TYPES: { id: HoverType; label: string; def: number; max: number; unit: string }[] = [
  { id: 'none', label: 'Nenhum', def: 0, max: 0, unit: '' },
  { id: 'lift', label: 'Levantar', def: 8, max: 40, unit: 'px' },
  { id: 'grow', label: 'Crescer', def: 5, max: 30, unit: '%' },
  { id: 'tilt-3d', label: 'Inclinar 3D', def: 12, max: 35, unit: '°' },
  { id: 'glow', label: 'Brilho', def: 24, max: 80, unit: 'px' },
  { id: 'rotate', label: 'Girar', def: 4, max: 45, unit: '°' },
];
export const LOOP_TYPES: { id: LoopType; label: string; def: number; max: number; unit: string; dur: number }[] = [
  { id: 'none', label: 'Nenhum', def: 0, max: 0, unit: '', dur: 0 },
  { id: 'float', label: 'Flutuar', def: 12, max: 60, unit: 'px', dur: 4 },
  { id: 'spin-3d', label: 'Girar 3D', def: 360, max: 360, unit: '°', dur: 8 },
  { id: 'sway-3d', label: 'Balançar 3D', def: 18, max: 60, unit: '°', dur: 5 },
  { id: 'pulse', label: 'Pulsar', def: 5, max: 30, unit: '%', dur: 2 },
  { id: 'swing', label: 'Pêndulo', def: 6, max: 45, unit: '°', dur: 3 },
  { id: 'spin', label: 'Girar', def: 360, max: 360, unit: '°', dur: 10 },
];
export const SCROLL_TYPES: { id: ScrollType; label: string; def: number; max: number; unit: string; textOnly?: boolean }[] = [
  { id: 'none', label: 'Nenhum', def: 0, max: 0, unit: '' },
  { id: 'parallax', label: 'Parallax', def: 80, max: 400, unit: 'px' },
  { id: 'rotate-3d', label: 'Girar 3D', def: 40, max: 180, unit: '°' },
  { id: 'rotate', label: 'Girar', def: 20, max: 360, unit: '°' },
  { id: 'scale', label: 'Crescer', def: 25, max: 100, unit: '%' },
  { id: 'fade-out', label: 'Sumir', def: 100, max: 100, unit: '%' },
  { id: 'blur-out', label: 'Desfocar', def: 12, max: 40, unit: 'px' },
  { id: 'follow', label: 'Acompanhar', def: 160, max: 800, unit: 'px' },
  { id: 'slide-x', label: 'Deslizar', def: 30, max: 100, unit: '%' },
  { id: 'curve-out', label: 'Curvar e sumir', def: 60, max: 200, unit: '', textOnly: true },
];

export function readMotion(el: Element): Motion | null {
  try {
    const v = el.getAttribute(MOTION_ATTR);
    return v ? (JSON.parse(v) as Motion) : null;
  } catch {
    return null;
  }
}

export function isEmptyMotion(m: Motion | null | undefined): boolean {
  return (
    !m ||
    ((!m.enter || m.enter.type === 'none') &&
      (!m.hover || m.hover.type === 'none') &&
      (!m.loop || m.loop.type === 'none') &&
      (!m.scroll || m.scroll.type === 'none'))
  );
}
