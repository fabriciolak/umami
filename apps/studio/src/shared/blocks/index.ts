import { BASE_CSS, BLOCK_CATS, fillBlock, lookVars, type BlockDef, type BlockFill, type BlockLook } from './base';
import * as closing from './closing';
import * as closing2 from './closing2';
import * as closing3 from './closing3';
import * as content from './content';
import * as content2 from './content2';
import * as content3 from './content3';
import * as features3 from './features3';
import * as headers from './headers';
import * as heroes from './heroes';
import * as heroes2 from './heroes2';
import * as heroes3 from './heroes3';
import * as heroes4 from './heroes4';
import * as heroes5 from './heroes5';
import * as intro from './intro';
import * as lists from './lists';
import * as showcase from './showcase';
import * as work from './work';

export * from './base';

// Every module exports arrays of blocks; collect them all, then sort by shelf.
const MODULES: Record<string, unknown>[] = [headers, heroes, heroes2, heroes3, heroes4, heroes5, content, content2, content3, features3, closing, closing2, closing3, intro, lists, showcase, work];
const ALL: BlockDef[] = MODULES.flatMap((m) => Object.values(m).filter(Array.isArray).flat() as BlockDef[]);
const order = BLOCK_CATS.map((c) => c.id);
/** Every ready-made section, in shelf order (header first, footer last). */
export const BLOCKS: BlockDef[] = ALL.slice().sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat));

/** The full <section> markup for a block, dressed in the page's look. */
export function blockHtml(def: BlockDef, look: BlockLook, fill: BlockFill): string {
  const cls = `esb esb-${def.id}${fill.hasNav ? ' esb-nonav' : ''}`;
  return `<section class="${cls}" data-esb="${def.id}" data-esb-name="${def.name}" style="${lookVars(look)}"><style>${BASE_CSS}${def.css}</style>${fillBlock(def.html, fill)}</section>`;
}
