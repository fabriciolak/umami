// Messages between the editor UI (parent window) and the canvas runtime (inside the page iframe).

export type ElementKind = 'body' | 'section' | 'container' | 'text' | 'button' | 'image' | 'icon' | 'media';

export interface PathItem {
  id: string;
  label: string;
  kind: ElementKind;
}

export interface TreeNode {
  id: string;
  label: string;
  kind: ElementKind;
  hidden: boolean;
  locked?: boolean;
  children: TreeNode[];
}

/** Effective (computed) values the inspector shows, keyed by CSS property name. */
export type StyleMap = Record<string, string>;

import type { EffectUse } from '../fx/effects';
import type { BlendCfg, ClipCfg, DecorShape, EdgeCfg, FadeCfg } from './shapes';
import type { Motion } from '../fx/motion';
import type { BlockCat, BlockFill, BlockLook } from './blocks/base';
import type { Trigger } from '../fx/states';

export interface DecorInfo {
  clip: ClipCfg | null;
  fade: FadeCfg | null;
  scope: 'all' | 'bg';
  edges: { top: EdgeCfg | null; bottom: EdgeCfg | null };
  neighbor: { top: string; bottom: string };
  /** degradê com a seção de baixo (null = não tem); canBlend = existe seção embaixo */
  blend?: BlendCfg | null;
  canBlend?: boolean;
}

export interface ElementInfo {
  id: string;
  tag: string;
  kind: ElementKind;
  label: string;
  path: PathItem[];
  computed: StyleMap;
  inline: StyleMap;
  text: string;
  canEditText: boolean;
  src?: string;
  href?: string;
  htmlId: string;
  className: string;
  childCount: number;
  cssText: string;
  attrs: Record<string, string>;
  decor?: DecorInfo;
  motion?: Motion | null;
  effects?: EffectUse[];
  /** gatilho: ao clicar, liga/desliga um estado */
  trigger?: Trigger | null;
  /** estados em que este elemento tem uma versão própria */
  inStates?: string[];
  /** travado: não sai do lugar, e arrastar em cima dele faz o retângulo de seleção */
  locked: boolean;
  /** travado pelo cadeado (ele mesmo ou um bloco em volta): trava tudo que está dentro */
  lockAll?: boolean;
  /** nome do bloco em volta que travou este elemento */
  lockedBy?: string;
  /** mais de um selecionado: o que mudar no inspetor vale para todos */
  multi?: { count: number; ids: string[] };
}

/** "estilo + efeitos" saved without HTML (Minha galeria) */
export interface FxPreset {
  motion: string | null;
  effects: string | null;
  clip: { clip: ClipCfg | null; fade: FadeCfg | null; scope: 'all' | 'bg' } | null;
  style: Record<string, string>;
}
/** One thing in Minha galeria / in an exported .estudio.json */
export interface PackedItem {
  name: string;
  kind: 'section' | 'block' | 'fx';
  html?: string; // self-contained: scoped CSS + fonts + effects inside
  fx?: FxPreset;
}

export type AlignHow = 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom' | 'hspace' | 'vspace';

export interface PageToken {
  name: string;
  value: string;
  kind: 'color' | 'font' | 'other';
}

export interface InsertKind {
  kind:
    | 'section'
    | 'section-empty'
    | 'section-cols2'
    | 'section-cols3'
    | 'container'
    | 'box'
    | 'stack'
    | 'row'
    | 'grid'
    | 'link'
    | 'list'
    | 'quote'
    | 'video'
    | 'form'
    | 'input'
    | 'textarea'
    | 'checkbox'
    | 'select'
    | 'heading'
    | 'text'
    | 'button'
    | 'image'
    | 'shape-rect'
    | 'shape-circle'
    | 'spacer'
    | 'divider'
    | 'icon';
  icon?: string; // svg inner markup for kind=icon
  viewBox?: string; // default 0 0 24 24
  mode?: 'stroke' | 'fill'; // default stroke
}

export type StylePhase = 'preview' | 'commit';

/** One kind of AI-page tell found on the rendered page ("Tirar slop"). */
export interface SlopFinding {
  rule: string;
  group: 'visual' | 'texto' | 'acabamento';
  level: 'alto' | 'medio' | 'baixo';
  title: string;
  why: string;
  fixLabel?: string; // absent: only the person can fix it (their real content)
  count: number;
  ids: string[];
  samples: string[];
}

/** A ready-made palette and/or font pair applied to the whole page (Site tab). */
export interface ThemeApply {
  palette?: { bg: string; ink: string; accent: string; secondary: string; card: string };
  fonts?: { display: string; body: string };
  phase: 'preview' | 'commit' | 'cancel';
}

export type ToCanvas =
  | { type: 'HELLO' }
  | { type: 'SET_MODE'; mode: 'edit' | 'preview' }
  | { type: 'SELECT'; id: string | null; add?: boolean }
  | { type: 'SELECT_ALL' }
  | { type: 'TOGGLE_LOCK'; id?: string }
  | { type: 'ALIGN'; how: AlignHow }
  | { type: 'COPY' }
  | { type: 'CUT' }
  | { type: 'PASTE' }
  | { type: 'COPY_FX' }
  | { type: 'EDIT_STATE'; state: string | null }
  | { type: 'SET_TRIGGER'; id: string; cfg: Trigger | null }
  | { type: 'AUTO_DARK'; state: string }
  | { type: 'INSERT_THEME_TOGGLE'; state: string }
  | { type: 'CLEAR_STATE'; state: string; id?: string }
  | { type: 'REPLACE_ICON'; id: string; inner: string; viewBox: string; mode: 'stroke' | 'fill' }
  | { type: 'PACK'; what: 'selection' | 'section' | 'fx' }
  | { type: 'INSERT_ITEM'; html: string; asSection: boolean }
  | { type: 'APPLY_FX_PRESET'; fx: FxPreset }
  | { type: 'PASTE_FX' }
  | { type: 'SELECT_PARENT' }
  | { type: 'HOVER'; id: string | null }
  | { type: 'SET_STYLE'; id: string; styles: Record<string, string>; phase: StylePhase }
  | { type: 'SET_ATTR'; id: string; name: string; value: string | null }
  | { type: 'SET_CSS_TEXT'; id: string; cssText: string }
  | { type: 'SET_TOKEN'; name: string; value: string; phase: StylePhase }
  | { type: 'INSERT'; item: InsertKind }
  | { type: 'ENSURE_FONT'; family: string }
  | ({ type: 'APPLY_THEME' } & ThemeApply)
  | { type: 'SLOP_SCAN' }
  | { type: 'SLOP_FIX'; rules: string[]; id?: string }
  | { type: 'SET_CLIP'; id: string; clip: ClipCfg | null; fade: FadeCfg | null; phase: StylePhase; scope: 'all' | 'bg' }
  | { type: 'SET_EDGE'; id: string; edge: 'top' | 'bottom'; cfg: EdgeCfg | null; phase: StylePhase }
  | { type: 'SET_BLEND'; ids: string[]; cfg: BlendCfg | null; phase: StylePhase }
  | { type: 'INSERT_SHAPE'; shape: DecorShape }
  | { type: 'SET_MOTION'; id: string; motion: Motion | null }
  | { type: 'SET_EFFECTS'; id: string; effects: EffectUse[] }
  | { type: 'PLAY_MOTION'; id: string }
  | { type: 'REPLAY' }
  | { type: 'GET_LOOK' }
  | { type: 'INSERT_SECTION'; html: string; mode: 'after' | 'replace' }
  | { type: 'PREVIEW_SECTION'; html: string; mode: 'after' | 'replace' }
  | { type: 'PREVIEW_END'; commit: boolean }
  | { type: 'EXPORT_SECTION' }
  | { type: 'DELETE' }
  | { type: 'DUPLICATE' }
  | { type: 'MOVE'; dir: -1 | 1 }
  | { type: 'MOVE_BY'; id: string; by: number }
  | { type: 'GET_FIELDS' }
  | { type: 'SCROLL_TO'; id: string }
  | { type: 'GET_META' }
  | { type: 'SET_META'; field: 'title' | 'description' | 'lang'; value: string }
  | { type: 'SET_TEXT'; id: string; text: string }
  | { type: 'TOGGLE_HIDDEN'; id: string }
  | { type: 'COPY_STYLE' }
  | { type: 'PASTE_STYLE' }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'EXPORT'; requestId: string }
  | { type: 'GET_SCROLL' }
  | { type: 'SET_SCROLL'; y: number }
  | { type: 'REQUEST_SWAP' }
  | { type: 'APPLY_AI_SWAP'; id: string; token: string; selector: string; html: string }
  | { type: 'DISCARD_AI_SWAP'; id: string }
  | { type: 'ACCEPT_AI_SWAP'; id: string };

export interface SwapRequestPayload {
  swapToken: string;
  selector: string;
  friendlyName: string;
  elementHtml: string;
  totalHtmlChars: number;
  designDna: string;
  palette: { bg: string; ink: string; accent: string };
  pageContext: { bodyBg: string; bodyColor: string; bodyFont: string; cssVars: { name: string; value: string }[] };
  parentStructureHtml: string;
  /** composição e efeitos do lugar (seção, 3D, scroll, faces escondidas) */
  context?: string;
  /** tamanho e posição do original, para a troca ocupar o mesmo espaço */
  box?: { w: number; h: number; position: string; fills: boolean; over?: { what: string; x: number; y: number; w: number; h: number }[]; stage3d?: boolean };
}

export type FromCanvas =
  | { type: 'READY'; tree: TreeNode; tokens: PageToken[] }
  | { type: 'SELECTED'; info: ElementInfo | null }
  | { type: 'TREE'; tree: TreeNode }
  | { type: 'TOKENS'; tokens: PageToken[] }
  | { type: 'THEME_RESULT'; changed: number }
  | { type: 'SLOP_REPORT'; findings: SlopFinding[]; fixed?: number }
  | { type: 'HISTORY'; canUndo: boolean; canRedo: boolean; dirty: boolean }
  | { type: 'EXPORT_RESULT'; requestId: string; html: string }
  | { type: 'SCROLL'; y: number }
  | { type: 'SWAP_REQUEST'; payload: SwapRequestPayload }
  | { type: 'AI_SWAP_RESULT'; id: string; ok: boolean; reason?: string }
  | { type: 'TOAST'; message: string }
  | { type: 'KEY'; key: string; meta: boolean; shift: boolean }
  | {
      type: 'LOOK';
      look: BlockLook;
      resolved: BlockLook;
      fill: BlockFill;
      fontLinks: string[];
      sectionSelected: boolean;
      sectionCat: BlockCat | null;
      sectionName: string;
      pageCss: string;
    }
  | { type: 'OPEN_LIBRARY'; mode: 'after' | 'replace' }
  | { type: 'SECTION_HTML'; html: string; name: string }
  | { type: 'PACKED'; item: PackedItem | null; reason?: string }
  | { type: 'STATES'; list: string[]; editing: string | null }
  | { type: 'PREVIEW_POKE'; strong: boolean }
  | { type: 'FIELDS'; sections: FieldSection[] }
  | { type: 'META'; title: string; description: string; lang: string };

/** Modo Conteúdo: textos, links e imagens de cada seção, editáveis por formulário. */
export interface Field {
  id: string;
  kind: 'text' | 'link' | 'image';
  label: string;
  /** texto (text/link) ou src (image) */
  value: string;
  href?: string;
  alt?: string;
  long?: boolean;
}
export interface FieldSection {
  id: string;
  label: string;
  fields: Field[];
}

export const CANVAS_SOURCE = 'estudio-canvas';
export const EDITOR_SOURCE = 'estudio-editor';
