// Shape library shared by the editor (thumbnails) and the canvas (applying).
// Everything is plain CSS/SVG, so it keeps working on the published page.

// ── Cuts (clip-path / mask) ──
export type ClipId =
  | 'none' | 'diag-bottom' | 'diag-top' | 'chamfer' | 'corner' | 'arrow' | 'chevron' | 'ticket' | 'wave'
  | 'circle' | 'hexagon' | 'diamond' | 'blob' | 'hole';

export interface ClipCfg {
  id: ClipId;
  amount: number; // px for most, % for some (see unit)
  x?: number; // hole center %
  y?: number;
}

export interface FadeCfg {
  dir: 'none' | 'bottom' | 'top' | 'left' | 'right' | 'edges';
  amount: number; // %
}

export const CLIP_PRESETS: { id: ClipId; label: string; unit: 'px' | '%'; def: number; max: number }[] = [
  { id: 'none', label: 'Nenhum', unit: 'px', def: 0, max: 0 },
  { id: 'diag-bottom', label: 'Diagonal ↓', unit: 'px', def: 60, max: 300 },
  { id: 'diag-top', label: 'Diagonal ↑', unit: 'px', def: 60, max: 300 },
  { id: 'chamfer', label: 'Chanfro', unit: 'px', def: 24, max: 160 },
  { id: 'corner', label: 'Canto', unit: 'px', def: 48, max: 240 },
  { id: 'arrow', label: 'Seta', unit: 'px', def: 40, max: 240 },
  { id: 'chevron', label: 'Chevron', unit: 'px', def: 32, max: 200 },
  { id: 'ticket', label: 'Ingresso', unit: 'px', def: 18, max: 80 },
  { id: 'wave', label: 'Onda', unit: 'px', def: 36, max: 160 },
  { id: 'circle', label: 'Círculo', unit: '%', def: 50, max: 50 },
  { id: 'hexagon', label: 'Hexágono', unit: '%', def: 25, max: 50 },
  { id: 'diamond', label: 'Losango', unit: '%', def: 50, max: 50 },
  { id: 'blob', label: 'Orgânico', unit: '%', def: 0, max: 0 },
  { id: 'hole', label: 'Furo', unit: 'px', def: 48, max: 400 },
];

const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const WAVE_SVG = svgUrl(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 100" preserveAspectRatio="none"><path d="M0,0 L1200,0 L1200,40 C1000,100 800,0 600,40 C400,80 200,0 0,40 Z"/></svg>'
);
const BLOB_SVG = svgUrl(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" preserveAspectRatio="none"><path d="M43.1,-58.6C55.4,-49.3,64.2,-35.5,69.2,-20.1C74.2,-4.7,75.3,12.2,69.1,26.2C62.9,40.2,49.3,51.2,34.3,59.6C19.3,68,2.9,73.7,-14.1,72.5C-31.1,71.3,-48.7,63.2,-60.1,49.7C-71.5,36.2,-76.6,17.3,-75.3,-0.9C-74,-19.1,-66.3,-36.6,-53.6,-46.3C-40.9,-56,-23.2,-58,-6.4,-57.1C10.3,-56.2,30.8,-67.9,43.1,-58.6Z" transform="translate(100 100)"/></svg>'
);

/** CSS for a cut. Returns clip-path and/or mask (empty string = remove). */
export function clipCss(c: ClipCfg): { clip: string; mask: string; maskSize: string; maskPos: string; maskRepeat: string } {
  const a = c.amount;
  const out = { clip: '', mask: '', maskSize: '', maskPos: '', maskRepeat: '' };
  switch (c.id) {
    case 'diag-bottom':
      out.clip = `polygon(0 0, 100% 0, 100% calc(100% - ${a}px), 0 100%)`;
      break;
    case 'diag-top':
      out.clip = `polygon(0 ${a}px, 100% 0, 100% 100%, 0 100%)`;
      break;
    case 'chamfer':
      out.clip = `polygon(${a}px 0, calc(100% - ${a}px) 0, 100% ${a}px, 100% calc(100% - ${a}px), calc(100% - ${a}px) 100%, ${a}px 100%, 0 calc(100% - ${a}px), 0 ${a}px)`;
      break;
    case 'corner':
      out.clip = `polygon(0 0, calc(100% - ${a}px) 0, 100% ${a}px, 100% 100%, 0 100%)`;
      break;
    case 'arrow':
      out.clip = `polygon(0 0, calc(100% - ${a}px) 0, 100% 50%, calc(100% - ${a}px) 100%, 0 100%)`;
      break;
    case 'chevron':
      out.clip = `polygon(0 0, calc(100% - ${a}px) 0, 100% 50%, calc(100% - ${a}px) 100%, 0 100%, ${a}px 50%)`;
      break;
    case 'circle':
      out.clip = `circle(${a}% at 50% 50%)`;
      break;
    case 'hexagon':
      out.clip = `polygon(${a}% 0, ${100 - a}% 0, 100% 50%, ${100 - a}% 100%, ${a}% 100%, 0 50%)`;
      break;
    case 'diamond':
      out.clip = `polygon(50% ${50 - a}%, ${50 + a}% 50%, 50% ${50 + a}%, ${50 - a}% 50%)`;
      break;
    case 'ticket':
      out.mask = `radial-gradient(circle ${a}px at 0 50%, #0000 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle ${a}px at 100% 50%, #0000 98%, #000) right / 51% 100% no-repeat`;
      break;
    case 'wave':
      out.mask = `linear-gradient(#000 0 0) top / 100% calc(100% - ${a}px) no-repeat, ${WAVE_SVG} bottom / 100% ${a}px no-repeat`;
      break;
    case 'blob':
      out.mask = `${BLOB_SVG} center / 100% 100% no-repeat`;
      break;
    case 'hole':
      out.mask = `radial-gradient(circle ${a}px at ${c.x ?? 50}% ${c.y ?? 50}%, #0000 98%, #000 100%)`;
      break;
  }
  return out;
}

export function fadeCss(f: FadeCfg): string {
  const a = Math.max(1, Math.min(100, f.amount));
  switch (f.dir) {
    case 'bottom':
      return `linear-gradient(to bottom, #000 ${100 - a}%, #0000)`;
    case 'top':
      return `linear-gradient(to top, #000 ${100 - a}%, #0000)`;
    case 'left':
      return `linear-gradient(to left, #000 ${100 - a}%, #0000)`;
    case 'right':
      return `linear-gradient(to right, #000 ${100 - a}%, #0000)`;
    case 'edges':
      return `radial-gradient(ellipse at center, #000 ${Math.max(0, 70 - a / 2)}%, #0000 ${Math.min(100, 70 + a / 3)}%)`;
    default:
      return '';
  }
}

// ── Section edges: blend into the neighbor section ──
export type EdgeShape = 'fade' | 'wave' | 'waves' | 'curve' | 'tilt' | 'triangle' | 'zigzag' | 'arc';

export interface EdgeCfg {
  shape: EdgeShape;
  height: number; // px
  color: string | null; // null = neighbor's color (auto)
  strength: number; // 0..100 (opacity)
  flip: boolean;
}

export const EDGE_SHAPES: { id: EdgeShape; label: string }[] = [
  { id: 'fade', label: 'Degradê' },
  { id: 'wave', label: 'Onda' },
  { id: 'waves', label: 'Ondas' },
  { id: 'curve', label: 'Curva' },
  { id: 'arc', label: 'Arco' },
  { id: 'tilt', label: 'Diagonal' },
  { id: 'triangle', label: 'Bico' },
  { id: 'zigzag', label: 'Zigue-zague' },
];

/** Path of the NEIGHBOR's area at the bottom edge, viewBox 0 0 1200 120. */
export const EDGE_PATHS: Record<Exclude<EdgeShape, 'fade'>, string> = {
  wave: 'M0,60 C300,130 900,-10 1200,60 L1200,120 L0,120 Z',
  waves: 'M0,70 C150,110 300,30 450,70 C600,110 750,30 900,70 C1050,110 1150,50 1200,70 L1200,120 L0,120 Z',
  curve: 'M0,120 C300,10 900,10 1200,120 Z',
  arc: 'M0,0 C300,110 900,110 1200,0 L1200,120 L0,120 Z',
  tilt: 'M0,120 L1200,10 L1200,120 Z',
  triangle: 'M0,120 L600,15 L1200,120 Z',
  zigzag: 'M0,120 L0,60 L100,100 L200,60 L300,100 L400,60 L500,100 L600,60 L700,100 L800,60 L900,100 L1000,60 L1100,100 L1200,60 L1200,120 Z',
};

// ── Decorative shapes (inserted behind the content of a section/card) ──
export type DecorShape = 'glow' | 'blob' | 'ring' | 'dots' | 'grid' | 'sparkle' | 'arc' | 'stripe' | 'square';

export const DECOR_SHAPES: { id: DecorShape; label: string }[] = [
  { id: 'glow', label: 'Brilho' },
  { id: 'blob', label: 'Bolha' },
  { id: 'ring', label: 'Anel' },
  { id: 'dots', label: 'Pontos' },
  { id: 'grid', label: 'Grade' },
  { id: 'sparkle', label: 'Estrela' },
  { id: 'arc', label: 'Arco' },
  { id: 'stripe', label: 'Faixa' },
  { id: 'square', label: 'Quadrado' },
];

export function decorHtml(shape: DecorShape, color: string): string {
  const base = `position:absolute;pointer-events:none;z-index:-1;`;
  const attrs = `data-esfx="shape" data-shape="${shape}" aria-hidden="true"`;
  switch (shape) {
    case 'glow':
      return `<div ${attrs} style="${base}top:-80px;right:-80px;width:420px;height:420px;border-radius:50%;background:radial-gradient(circle, ${color} 0%, transparent 68%);opacity:.45;filter:blur(20px)"></div>`;
    case 'blob':
      return `<svg ${attrs} viewBox="0 0 200 200" style="${base}top:10%;left:-60px;width:320px;height:320px;opacity:.18;color:${color}"><path fill="currentColor" d="M43.1,-58.6C55.4,-49.3,64.2,-35.5,69.2,-20.1C74.2,-4.7,75.3,12.2,69.1,26.2C62.9,40.2,49.3,51.2,34.3,59.6C19.3,68,2.9,73.7,-14.1,72.5C-31.1,71.3,-48.7,63.2,-60.1,49.7C-71.5,36.2,-76.6,17.3,-75.3,-0.9C-74,-19.1,-66.3,-36.6,-53.6,-46.3C-40.9,-56,-23.2,-58,-6.4,-57.1C10.3,-56.2,30.8,-67.9,43.1,-58.6Z" transform="translate(100 100)"/></svg>`;
    case 'ring':
      return `<div ${attrs} style="${base}bottom:-60px;right:8%;width:240px;height:240px;border-radius:50%;border:1.5px solid ${color};opacity:.35"></div>`;
    case 'dots':
      return `<div ${attrs} style="${base}top:24px;left:24px;width:220px;height:160px;background-image:radial-gradient(${color} 1.4px, transparent 1.6px);background-size:16px 16px;opacity:.4;-webkit-mask-image:radial-gradient(ellipse at center,#000 40%,transparent 75%);mask-image:radial-gradient(ellipse at center,#000 40%,transparent 75%)"></div>`;
    case 'grid':
      return `<div ${attrs} style="${base}inset:0;background-image:linear-gradient(${color} 1px, transparent 1px),linear-gradient(90deg, ${color} 1px, transparent 1px);background-size:48px 48px;opacity:.08;-webkit-mask-image:radial-gradient(ellipse at center,#000 30%,transparent 80%);mask-image:radial-gradient(ellipse at center,#000 30%,transparent 80%)"></div>`;
    case 'sparkle':
      return `<svg ${attrs} viewBox="0 0 24 24" style="${base}top:18%;right:12%;width:56px;height:56px;color:${color};opacity:.7"><path fill="currentColor" d="M12 0c.7 6.2 5.8 11.3 12 12-6.2.7-11.3 5.8-12 12-.7-6.2-5.8-11.3-12-12C6.2 11.3 11.3 6.2 12 0z"/></svg>`;
    case 'arc':
      return `<svg ${attrs} viewBox="0 0 200 100" style="${base}bottom:0;left:50%;translate:-50% 0;width:520px;height:260px;color:${color};opacity:.25"><path d="M10 100 A90 90 0 0 1 190 100" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
    case 'stripe':
      return `<div ${attrs} style="${base}top:40%;left:-10%;width:120%;height:90px;background:${color};opacity:.08;rotate:-6deg"></div>`;
    case 'square':
      return `<div ${attrs} style="${base}top:12%;left:6%;width:120px;height:120px;border-radius:24px;background:${color};opacity:.15;rotate:12deg"></div>`;
  }
}

/** Degradê entre seções: as duas viram um degradê contínuo na emenda. */
export interface BlendCfg {
  amount: number; // 5..100: quanto de cada seção vira degradê (% da menor)
  color: string | null; // cor do meio; null = mistura das duas
  glow: number; // 0..100: brilho (aurora) na emenda
}
