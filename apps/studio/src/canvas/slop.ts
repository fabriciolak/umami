// "Tirar slop": finds the tells of AI-made pages on the RENDERED page (any page, any CSS) and fixes
// them with fixed rules, no AI. Rules adapted from three MIT projects: antiwebslop (style tells),
// visant-skills copy-lint (PT-BR copy tics) and hallmark (rendered checks: contrast, reduced motion).
//
// Each rule: find() returns the offending elements; fix(el) (optional) changes inline styles or text
// through the history, so "Corrigir" is one undo step. Rules without fix are things only the person
// can decide (their real numbers, their real testimonials).
import type { SlopFinding } from '../shared/protocol';
import { idOf, INTERNAL_ATTR, isBoxLike } from './dom';
import { domRecord, grouped, styleCommit, themeCommit } from './history';
import { pageBlockLook } from './ops';

type El = HTMLElement;
interface Rule {
  id: string;
  group: SlopFinding['group'];
  level: SlopFinding['level'];
  title: string;
  why: string;
  fixLabel?: string;
  find: () => El[];
  fix?: (el: El) => void;
  sample?: (el: El) => string;
}

// ── helpers ──
const visible = (el: El) => {
  if (el.closest(`[${INTERNAL_ATTR}]`)) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const cs = getComputedStyle(el);
  return cs.visibility !== 'hidden' && cs.display !== 'none';
};
/** really readable on screen now: not faded out by itself or an ancestor */
const opaque = (el: El) => {
  let o = 1;
  for (let cur: Element | null = el; cur && cur !== document.documentElement; cur = cur.parentElement) o *= +getComputedStyle(cur).opacity;
  return o > 0.6;
};
const all = (sel = '*') => Array.from(document.body.querySelectorAll<El>(sel)).filter(visible);
const textOf = (el: El) => (el.textContent || '').replace(/\s+/g, ' ').trim();
const ownText = (el: El) =>
  Array.from(el.childNodes)
    .filter((n) => n.nodeType === 3)
    .map((n) => n.textContent)
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
const px = (v: string) => parseFloat(v) || 0;
/** text blocks: elements that hold the words themselves */
const textBlocks = () => all('h1,h2,h3,h4,h5,h6,p,li,blockquote,figcaption,dd,dt,td,th,a,button,span,small,strong,em,label');
const paragraphs = () => all('p,li,blockquote,dd').filter((el) => textOf(el).length > 60);
const headings = () => all('h1,h2,h3,h4,h5,h6');
const outermost = (els: El[]) => els.filter((el) => !els.some((o) => o !== el && o.contains(el)));

function rgb(c: string): [number, number, number, number] | null {
  const m = c.match(/[\d.]+/g);
  if (!m || m.length < 3) return null;
  return [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1];
}
function lum([r, g, b]: number[]) {
  const f = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
const ratio = (a: number[], b: number[]) => {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
function hueOf([r, g, b]: number[]) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 20) return -1;
  const d = max - min;
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return h * 60;
}
/** the solid colour painted behind el, or null when it cannot be known for sure
 *  (an image, a gradient, a pseudo-element layer, or a translucent surface in the way) */
function backdrop(el: El): number[] | null {
  const paints = (e: Element): number[] | null | 'none' => {
    const cs = getComputedStyle(e);
    if (cs.backgroundImage !== 'none') return null;
    for (const pseudo of ['::before', '::after']) {
      const ps = getComputedStyle(e, pseudo);
      if (ps.content !== 'none' && (ps.backgroundImage !== 'none' || (rgb(ps.backgroundColor)?.[3] ?? 0) > 0.1)) return null;
    }
    const c = rgb(cs.backgroundColor);
    if (c && c[3] > 0.9) return c;
    if (c && c[3] > 0.1) return null;
    return 'none';
  };
  const r = el.getBoundingClientRect();
  const cx = r.left + Math.min(r.width / 2, 12);
  const cy = r.top + r.height / 2;
  if (cx > 0 && cy > 0 && cx < innerWidth && cy < innerHeight) {
    // what is actually stacked under the text right now (siblings and layers included)
    const stack = document.elementsFromPoint(cx, cy).filter((e) => !e.closest(`[${INTERNAL_ATTR}]`));
    const i = stack.findIndex((e) => e === el || el.contains(e));
    for (const e of stack.slice(Math.max(0, i))) {
      const p = paints(e);
      if (p !== 'none') return p;
    }
    return [255, 255, 255, 1];
  }
  const overlaps = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  for (let cur: El | null = el; cur; cur = cur.parentElement) {
    // a positioned sibling layer under the text (sliding tab indicator, card backdrop…)
    for (const sib of Array.from(cur.parentElement?.children || [])) {
      if (sib === cur || sib.contains(cur)) continue;
      const ss = getComputedStyle(sib);
      if ((ss.position === 'absolute' || ss.position === 'fixed') && paints(sib) !== 'none' && overlaps(sib.getBoundingClientRect(), r)) return null;
    }
    const p = paints(cur);
    if (p !== 'none') return p;
  }
  return [255, 255, 255, 1];
}
const colorsIn = (s: string) => (s.match(/rgba?\([^)]*\)/g) || []).map((c) => rgb(c)!).filter(Boolean);
const isPurple = (c: number[]) => {
  const h = hueOf(c);
  return h >= 245 && h <= 300;
};
function textNodes(root: El) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out: Text[] = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent?.trim()) out.push(n as Text);
  return out;
}
function rewriteText(el: El, fn: (s: string) => string) {
  const before = el.innerHTML;
  for (const t of textNodes(el)) {
    const v = fn(t.textContent || '');
    if (v !== t.textContent) t.textContent = v;
  }
  domRecord(el, before);
}
const EMOJI = /(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}\u{1F900}-\u{1F9FF}]\u{FE0F}?|\u{2B50}|\u{2705}|\u{274C})/gu;

const look = () => pageBlockLook().resolved;

// copy rules (PT-BR + EN), from visant copy-lint and antiwebslop slop-copy
const L = '(?<![\\p{L}\\p{N}])';
const R = '(?![\\p{L}\\p{N}])';
const rx = (s: string) => new RegExp(s, 'iu');
const HYPE = rx(
  `${L}(?:revolucion[áa]ri\\w*|revolucione|transformador\\w*|desbloqu\\w+|potencial\\s+m[áa]ximo|eleve\\s+(?:seu|sua|o|a)|nunca\\s+foi\\s+t[ãa]o|` +
    `no\\s+mundo\\s+de\\s+hoje|cada\\s+vez\\s+mais\\s+competitivo|game\\s*changer|jornada\\s+de\\s+(?:sucesso|transforma\\w+)|` +
    `descubra\\s+o\\s+(?:poder|segredo)|de\\s+outro\\s+n[íi]vel|pr[óo]ximo\\s+n[íi]vel|sem\\s+esfor[çc]o|solu[çc][ãa]o\\s+completa|` +
    `inovador\\w*|de\\s+ponta|potencialize|alavanc\\w+|seamless|supercharg\\w*|unleash|cutting[- ]edge|game[- ]?chang\\w*|` +
    `next[- ]level|elevate\\s+your|unlock\\s+the\\s+(?:full\\s+)?(?:power|potential)|best[- ]in[- ]class|world[- ]class|effortless\\w*)${R}`
);
const NEGATION = rx(
  `${L}(?:n[ãa]o\\s+(?:é|s[ãa]o)\\s+(?:apenas|s[óo]|somente)|n[ãa]o\\s+se\\s+trata\\s+de|mais\\s+(?:do\\s+)?que\\s+(?:apenas|s[óo]|um\\s+simples)|` +
    `n[ãa]o\\s+(?:é|s[ãa]o)\\s+(?:um|uma|o|a)\\s+[^.!?]{2,40}[.,]\\s*(?:é|s[ãa]o)|it'?s\\s+not\\s+(?:just|only)|not\\s+just\\s+an?)${R}`
);
const GURU = rx(`${L}(?:imagine\\s+(?:que|se|s[óo])|e\\s+se\\s+eu\\s+te\\s+dissesse|prepare-se|chegou\\s+a\\s+hora|j[áa]\\s+parou\\s+pra\\s+pensar)${R}`);
const URGENCY = rx(
  `${L}(?:[úu]ltimas\\s+vagas|vagas\\s+limitadas|[úu]ltima\\s+chance|n[ãa]o\\s+perca\\s+(?:essa|a)\\s+chance|por\\s+tempo\\s+limitado|s[óo]\\s+hoje|corra)${R}`
);
const GENERIC_CTA = /^(saiba mais|clique aqui|veja mais|leia mais|learn more|get started|click here|ver mais|confira|acesse|enviar|submit)\s*[→›>»]?$/i;
const PLACEHOLDER =
  /lorem ipsum|john doe|jane doe|\bacme\b|nome da pessoa|empresa (?:um|dois|tr[eê]s|quatro|cinco|seis)\b|contato@exemplo\.com|rua exemplo|\(11\) 90000-0000|uma frase de apoio|troque esta foto|seu nome\b|sua cidade, uf/i;
const FAKE_PROOF = /(?:\+|mais de\s+)\s?[\d.,]+\s?(?:mil|k|m)?\+?\s+(?:clientes|usu[áa]rios|empresas|pessoas|alunos)|99[,.]9+\s?%|\b\d+x\s+mais\s+(?:r[áa]pido|vendas|resultados)/i;

const RULES: Rule[] = [
  // ── visual ──
  {
    id: 'gradient-text',
    group: 'visual',
    level: 'alto',
    title: 'Texto com degradê',
    why: 'Letra pintada com degradê é a marca mais comum de página feita por IA. Use uma cor sólida e destaque com tamanho ou peso.',
    fixLabel: 'Deixar a letra numa cor só',
    find: () => textBlocks().filter((el) => /text/.test(getComputedStyle(el).backgroundClip + (getComputedStyle(el) as unknown as Record<string, string>).webkitBackgroundClip)),
    fix: (el) => {
      const c = colorsIn(getComputedStyle(el).backgroundImage)[0];
      styleCommit(el, {
        'background-image': 'none',
        '-webkit-background-clip': 'border-box',
        'background-clip': 'border-box',
        '-webkit-text-fill-color': 'currentcolor',
        color: c ? `rgb(${c[0]},${c[1]},${c[2]})` : look().ink,
      });
    },
  },
  {
    id: 'purple-gradient',
    group: 'visual',
    level: 'alto',
    title: 'Degradê roxo / azul-violeta',
    why: 'O degradê roxo é o "padrão de fábrica" das páginas de IA. A cor deve sair da sua marca.',
    fixLabel: 'Trocar pela cor lisa da página',
    find: () => all().filter((el) => {
      const bg = getComputedStyle(el).backgroundImage;
      return /gradient/.test(bg) && colorsIn(bg).some(isPurple);
    }),
    fix: (el) => styleCommit(el, { 'background-image': 'none', 'background-color': rgb(getComputedStyle(el).backgroundColor)?.[3] ? getComputedStyle(el).backgroundColor : look().bg }),
  },
  {
    id: 'glass',
    group: 'visual',
    level: 'medio',
    title: 'Vidro fosco (desfoque atrás)',
    why: 'Painel transparente com desfoque só faz sentido quando tem conteúdo rolando por baixo. Em card parado, vira enfeite.',
    fixLabel: 'Fundo sólido',
    find: () => all().filter((el) => {
      const cs = getComputedStyle(el) as unknown as Record<string, string>;
      return /blur/.test(cs.backdropFilter || cs.webkitBackdropFilter || '') && getComputedStyle(el).position !== 'fixed' && getComputedStyle(el).position !== 'sticky';
    }),
    fix: (el) => {
      const c = rgb(getComputedStyle(el).backgroundColor);
      styleCommit(el, {
        'backdrop-filter': 'none',
        '-webkit-backdrop-filter': 'none',
        'background-color': c && c[3] > 0.05 ? `rgb(${c[0]},${c[1]},${c[2]})` : look().bg,
      });
    },
  },
  {
    id: 'blur-blob',
    group: 'visual',
    level: 'medio',
    title: 'Bolha borrada de enfeite',
    why: 'Círculos coloridos muito desfocados no fundo ("orbs") não dizem nada sobre o produto.',
    fixLabel: 'Esconder a bolha',
    find: () => all().filter((el) => {
      const cs = getComputedStyle(el);
      const m = cs.filter.match(/blur\(([\d.]+)px/);
      return !!m && +m[1] >= 30 && !textOf(el) && !el.querySelector('img,video');
    }),
    fix: (el) => styleCommit(el, { display: 'none' }),
  },
  {
    id: 'hard-shadow',
    group: 'visual',
    level: 'medio',
    title: 'Sombra dura deslocada',
    why: 'Sombra sem desfoque, deslocada (estilo "neobrutalista"), só se o site inteiro for nesse estilo.',
    fixLabel: 'Sombra suave',
    find: () => all().filter((el) => {
      const sh = getComputedStyle(el).boxShadow;
      if (sh === 'none' || /inset/.test(sh)) return false;
      const n = sh.replace(/rgba?\([^)]*\)/g, '').trim().split(/\s+/).map(px);
      return n.length >= 3 && n[2] === 0 && (Math.abs(n[0]) >= 2 || Math.abs(n[1]) >= 2);
    }),
    fix: (el) => styleCommit(el, { 'box-shadow': '0 1px 2px rgba(0,0,0,.06), 0 10px 28px -14px rgba(0,0,0,.22)' }),
  },
  {
    id: 'border-and-shadow',
    group: 'visual',
    level: 'baixo',
    title: 'Borda fina e sombra larga no mesmo card',
    why: 'Escolha um acabamento: ou a borda, ou a sombra. As duas juntas é o card padrão de template.',
    fixLabel: 'Tirar a borda',
    find: () => all('div,article,li,a,section,aside').filter((el) => {
      const cs = getComputedStyle(el);
      const bw = px(cs.borderTopWidth);
      if (bw < 0.5 || bw > 1.5 || px(cs.borderLeftWidth) < 0.5 || (rgb(cs.borderTopColor)?.[3] ?? 0) < 0.05 || cs.borderTopStyle === 'none') return false;
      const blur = cs.boxShadow === 'none' ? 0 : Math.max(...cs.boxShadow.split(/,(?![^(]*\))/).map((s) => px(s.replace(/rgba?\([^)]*\)/g, '').trim().split(/\s+/)[2] || '0')));
      return blur >= 20;
    }),
    fix: (el) => styleCommit(el, { 'border-color': 'transparent' }),
  },
  {
    id: 'side-stripe',
    group: 'visual',
    level: 'baixo',
    title: 'Faixa grossa colorida na lateral do card',
    why: 'A listra na lateral serve para indicar estado (erro, aviso). Como enfeite, é vício de template.',
    fixLabel: 'Tirar a faixa',
    find: () => all('div,article,li,blockquote,aside').filter((el) => {
      const cs = getComputedStyle(el);
      const l = px(cs.borderLeftWidth);
      return l >= 3 && px(cs.borderTopWidth) <= 1 && px(cs.borderRightWidth) <= 1 && hueOf(rgb(cs.borderLeftColor) || [0, 0, 0]) >= 0 && el.tagName !== 'BLOCKQUOTE';
    }),
    fix: (el) => styleCommit(el, { 'border-left-width': getComputedStyle(el).borderTopWidth }),
  },
  {
    id: 'huge-radius',
    group: 'visual',
    level: 'baixo',
    title: 'Card com canto arredondado exagerado',
    why: 'Canto enorme em card médio vira "bolha". A curva deve acompanhar o tamanho do card.',
    fixLabel: 'Canto de 16px',
    find: () => all('div,article,li,section,figure,img').filter((el) => {
      const r = px(getComputedStyle(el).borderTopLeftRadius);
      const b = el.getBoundingClientRect();
      return r >= 32 && r < 400 && r < Math.min(b.width, b.height) / 2 - 2 && Math.min(b.width, b.height) < 520 && isBoxLike(el) && !el.closest('.esb');
    }),
    fix: (el) => styleCommit(el, { 'border-radius': '16px' }),
  },
  {
    id: 'transition-all',
    group: 'acabamento',
    level: 'medio',
    title: 'Animação em "tudo" (transition: all)',
    why: 'Animar todas as propriedades deixa a página pesada e faz coisas mexerem sem querer.',
    fixLabel: 'Animar só cor, opacidade e movimento',
    find: () => all().filter((el) => {
      const cs = getComputedStyle(el);
      return cs.transitionProperty.split(',').some((p) => p.trim() === 'all') && px(cs.transitionDuration) > 0;
    }),
    fix: (el) => styleCommit(el, { 'transition-property': 'opacity, transform, color, background-color, border-color, box-shadow' }),
  },
  {
    id: 'bounce',
    group: 'acabamento',
    level: 'baixo',
    title: 'Movimento com "quique"',
    why: 'Curvas que passam do ponto e voltam (elástico) parecem brinquedo. Um final suave cai melhor.',
    fixLabel: 'Final suave',
    find: () => all().filter((el) => {
      const cs = getComputedStyle(el);
      return [...(cs.transitionTimingFunction + ',' + cs.animationTimingFunction).matchAll(/cubic-bezier\(([^)]*)\)/g)].some((m) => {
        const v = m[1].split(',').map(Number);
        return v[1] < 0 || v[1] > 1 || v[3] < 0 || v[3] > 1;
      });
    }),
    fix: (el) => styleCommit(el, { 'transition-timing-function': 'cubic-bezier(.22,1,.36,1)', 'animation-timing-function': 'cubic-bezier(.22,1,.36,1)' }),
  },
  {
    id: 'loop',
    group: 'acabamento',
    level: 'baixo',
    title: 'Coisa pulsando ou correndo sem parar',
    why: 'Bolinha piscando e faixa que nunca para roubam a atenção do que importa. Se for de propósito, ignore.',
    fixLabel: 'Parar a animação',
    find: () => outermost(all().filter((el) => {
      const cs = getComputedStyle(el);
      if (cs.animationIterationCount !== 'infinite' || cs.animationName === 'none') return false;
      const b = el.getBoundingClientRect();
      return b.width <= 24 || b.width > window.innerWidth * 0.9 || /marquee|ticker/.test(cs.animationName);
    })),
    fix: (el) => styleCommit(el, { animation: 'none' }),
  },
  {
    id: 'no-reduced-motion',
    group: 'acabamento',
    level: 'medio',
    title: 'Animações sem a opção "reduzir movimento"',
    why: 'Quem tem labirintite ou enjoo liga "reduzir movimento" no celular. A página precisa respeitar.',
    fixLabel: 'Respeitar "reduzir movimento"',
    find: () => {
      let hasRule = false;
      const scan = (rules: CSSRuleList) => {
        for (const r of Array.from(rules)) if (r instanceof CSSMediaRule) (/reduced-motion/.test(r.conditionText) ? (hasRule = true) : scan(r.cssRules));
      };
      for (const s of Array.from(document.styleSheets)) {
        try {
          scan(s.cssRules);
        } catch {
          /* cross-origin */
        }
      }
      if (hasRule) return [];
      const moving = all().some((el) => {
        const cs = getComputedStyle(el);
        return cs.animationName !== 'none' || px(cs.transitionDuration) > 0.3;
      });
      return moving ? [document.body] : [];
    },
    fix: () => {
      // an empty <style> stays in <head>; its text is the undoable part
      let st = document.querySelector<HTMLStyleElement>('style[data-esfx-slop]');
      if (!st) {
        st = document.createElement('style');
        st.setAttribute('data-esfx-slop', '');
        document.head.appendChild(st);
      }
      const css = '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}';
      const before = st.textContent || '';
      st.textContent = css;
      themeCommit({}, [{ node: st, kind: 'css', before, after: css }]);
    },
  },
  // ── tipografia ──
  {
    id: 'low-contrast',
    group: 'visual',
    level: 'alto',
    title: 'Texto difícil de ler (pouco contraste)',
    why: 'Texto claro em fundo claro (ou cinza sobre cor) some no celular, no sol e para quem enxerga menos.',
    fixLabel: 'Escurecer / clarear o texto',
    find: () => outermost(textBlocks().filter((el) => {
      if (!ownText(el) || !opaque(el)) return false;
      const cs = getComputedStyle(el);
      const fg = rgb(cs.color);
      const bg = backdrop(el);
      if (!fg || !bg || fg[3] < 0.5) return false;
      const big = px(cs.fontSize) >= 24 || (px(cs.fontSize) >= 18.6 && +cs.fontWeight >= 700);
      return ratio(fg, bg) < (big ? 3 : 4.5);
    })),
    fix: (el) => {
      const bg = backdrop(el)!;
      const ink = rgb(look().ink) || [20, 20, 20];
      const pick = ratio(ink, bg) >= 4.5 ? ink : lum(bg) > 0.4 ? [20, 20, 20] : [250, 250, 250];
      styleCommit(el, { color: `rgb(${pick[0]},${pick[1]},${pick[2]})` });
    },
    sample: (el) => {
      const r = ratio(rgb(getComputedStyle(el).color)!, backdrop(el)!);
      return `${textOf(el).slice(0, 50)} (${r.toFixed(1)}:1)`;
    },
  },
  {
    id: 'justified',
    group: 'visual',
    level: 'baixo',
    title: 'Texto justificado',
    why: 'Na web, justificar abre buracos entre as palavras. Alinhe à esquerda.',
    fixLabel: 'Alinhar à esquerda',
    find: () => paragraphs().filter((el) => getComputedStyle(el).textAlign === 'justify'),
    fix: (el) => styleCommit(el, { 'text-align': 'left' }),
  },
  {
    id: 'caps-body',
    group: 'visual',
    level: 'medio',
    title: 'Parágrafo inteiro em MAIÚSCULAS',
    why: 'Maiúsculas cansam a leitura. Ficam bem só em rótulos curtos.',
    fixLabel: 'Letra normal',
    find: () => paragraphs().filter((el) => getComputedStyle(el).textTransform === 'uppercase'),
    fix: (el) => styleCommit(el, { 'text-transform': 'none', 'letter-spacing': 'normal' }),
  },
  {
    id: 'crushed',
    group: 'visual',
    level: 'baixo',
    title: 'Título com letras espremidas',
    why: 'Espaço entre letras apertado demais faz as letras encostarem.',
    fixLabel: 'Afrouxar um pouco',
    find: () => headings().filter((el) => {
      const cs = getComputedStyle(el);
      return px(cs.letterSpacing) / px(cs.fontSize) <= -0.055;
    }),
    fix: (el) => styleCommit(el, { 'letter-spacing': '-0.03em' }),
  },
  {
    id: 'wide-body',
    group: 'visual',
    level: 'baixo',
    title: 'Parágrafo com letras espaçadas',
    why: 'Espaçar letras ajuda em rótulos curtos, mas atrapalha texto corrido.',
    fixLabel: 'Espaço normal',
    find: () => paragraphs().filter((el) => {
      const cs = getComputedStyle(el);
      return px(cs.letterSpacing) / px(cs.fontSize) >= 0.05;
    }),
    fix: (el) => styleCommit(el, { 'letter-spacing': 'normal' }),
  },
  {
    id: 'thin-display',
    group: 'visual',
    level: 'baixo',
    title: 'Título grande fininho demais',
    why: 'Peso muito leve em título grande some no celular. Médio ou seminegrito funciona melhor.',
    fixLabel: 'Peso médio',
    find: () => headings().filter((el) => {
      const cs = getComputedStyle(el);
      return px(cs.fontSize) >= 40 && +cs.fontWeight <= 300;
    }),
    fix: (el) => styleCommit(el, { 'font-weight': '500' }),
  },
  {
    id: 'mono-body',
    group: 'visual',
    level: 'baixo',
    title: 'Texto corrido em fonte de código',
    why: 'Fonte monoespaçada é para números, rótulos e código. Em parágrafo, fica com cara de terminal.',
    fixLabel: 'Usar a fonte do texto',
    find: () => paragraphs().filter((el) => /mono/i.test(getComputedStyle(el).fontFamily) && !el.closest('pre,code')),
    fix: (el) => styleCommit(el, { 'font-family': getComputedStyle(document.body).fontFamily }),
  },
  {
    id: 'italic-word',
    group: 'visual',
    level: 'medio',
    title: 'Uma palavra em itálico com serifa no meio do título',
    why: 'Misturar uma palavra em serifa itálica num título reto é um dos vícios mais repetidos de páginas de IA.',
    fixLabel: 'Título numa fonte só',
    find: () => all('h1 em,h1 i,h1 span,h2 em,h2 i,h2 span').filter((el) => {
      const cs = getComputedStyle(el);
      const h = getComputedStyle(el.closest('h1,h2')!);
      return cs.fontStyle === 'italic' && h.fontStyle !== 'italic' && cs.fontFamily !== h.fontFamily;
    }),
    fix: (el) => styleCommit(el, { 'font-style': 'normal', 'font-family': 'inherit' }),
  },
  // ── texto ──
  {
    id: 'emoji',
    group: 'texto',
    level: 'medio',
    title: 'Emoji como ícone ou enfeite',
    why: 'Emoji em título, lista e botão deixa a página com cara de rascunho. Use ícones de verdade ou nada.',
    fixLabel: 'Tirar os emojis',
    find: () => outermost(all('h1,h2,h3,h4,h5,h6,p,li,a,button,span,dt,dd,figcaption,small,strong').filter((el) => {
      EMOJI.lastIndex = 0;
      return EMOJI.test(ownText(el));
    })),
    fix: (el) => rewriteText(el, (s) => s.replace(EMOJI, '').replace(/\s{2,}/g, ' ')),
    sample: (el) => textOf(el).slice(0, 70),
  },
  {
    id: 'dash',
    group: 'texto',
    level: 'medio',
    title: 'Travessão (—) no meio da frase',
    why: 'O travessão em toda frase virou a assinatura do texto de IA. Ponto, vírgula ou dois-pontos resolvem.',
    fixLabel: 'Trocar por vírgula',
    find: () => outermost(textBlocks().filter((el) => /\s—\s|\S—\S/.test(ownText(el)) && !el.closest('blockquote'))),
    fix: (el) => rewriteText(el, (s) => s.replace(/\s*—\s*/g, ', ').replace(/,\s*,/g, ',')),
    sample: (el) => textOf(el).slice(0, 80),
  },
  {
    id: 'dots',
    group: 'texto',
    level: 'baixo',
    title: 'Corrente de pontinhos ( · · · )',
    why: 'Três ou mais "·" na mesma linha viram ruído. Use vírgula e ponto.',
    fixLabel: 'Trocar por vírgulas',
    find: () => outermost(textBlocks().filter((el) => (ownText(el).match(/\s[·•]\s/g) || []).length >= 2)),
    fix: (el) => rewriteText(el, (s) => s.replace(/\s[·•]\s/g, ', ')),
    sample: (el) => textOf(el).slice(0, 80),
  },
  {
    id: 'section-number',
    group: 'texto',
    level: 'medio',
    title: 'Rótulo numerado "01 · Título" em cima da seção',
    why: 'Número de seção (01, 02, 03) só faz sentido quando é uma sequência de verdade, como passos. Como enfeite, é vício de template.',
    fixLabel: 'Esconder o rótulo',
    find: () => outermost(all('p,span,div,small,h6,li').filter((el) => {
      const t = textOf(el);
      return t.length < 40 && !/^0\d\s*\/\s*\d+$/.test(t) && /^[-—–\s]*0[1-9](?:\s*[·./—–-]|\s*$|\s+[\p{L}])/u.test(t) && px(getComputedStyle(el).fontSize) <= 16 && !el.querySelector('h1,h2,h3,p');
    })),
    fix: (el) => styleCommit(el, { display: 'none' }),
    sample: (el) => textOf(el),
  },
  {
    id: 'period-logo',
    group: 'texto',
    level: 'baixo',
    title: 'Ponto final enfeitando o nome da marca',
    why: '"marca." com ponto no fim é um tique de logo feito por IA. O nome sozinho basta.',
    fixLabel: 'Tirar o ponto',
    find: () => outermost(all('header a, header strong, header span, nav a, nav strong, [class*="logo"], [class*="brand"]').filter((el) => /^[\p{L}][\p{L}\p{N}&' -]{1,24}\.$/u.test(textOf(el)))),
    fix: (el) => rewriteText(el, (s) => s.replace(/\.(\s*)$/, '$1')),
    sample: (el) => textOf(el),
  },
  {
    id: 'hype',
    group: 'texto',
    level: 'alto',
    title: 'Palavra de propaganda vazia',
    why: 'Revolucionário, inovador, próximo nível, potencialize, sem esforço… Troque por um fato que dá para conferir: um número, um prazo, um resultado.',
    find: () => outermost(textBlocks().filter((el) => HYPE.test(ownText(el)))),
    sample: (el) => textOf(el).slice(0, 90),
  },
  {
    id: 'negation',
    group: 'texto',
    level: 'medio',
    title: '"Não é só X, é Y"',
    why: 'Frase que se define pelo que não é ("não é apenas um app…"). Diga direto o que é.',
    find: () => outermost(textBlocks().filter((el) => NEGATION.test(ownText(el)))),
    sample: (el) => textOf(el).slice(0, 90),
  },
  {
    id: 'guru',
    group: 'texto',
    level: 'baixo',
    title: 'Abertura de guru ("Imagine se…", "Prepare-se")',
    why: 'Comece pelo fato, sem aquecimento.',
    find: () => outermost(textBlocks().filter((el) => GURU.test(ownText(el)))),
    sample: (el) => textOf(el).slice(0, 90),
  },
  {
    id: 'urgency',
    group: 'texto',
    level: 'medio',
    title: 'Urgência genérica',
    why: '"Últimas vagas", "só hoje": se a escassez é real, diga o número ("restam 12 vagas deste lote").',
    find: () => outermost(textBlocks().filter((el) => URGENCY.test(ownText(el)))),
    sample: (el) => textOf(el).slice(0, 90),
  },
  {
    id: 'generic-cta',
    group: 'texto',
    level: 'medio',
    title: 'Botão genérico ("Saiba mais", "Clique aqui")',
    why: 'O botão deve dizer o que acontece: "Ver os planos", "Agendar visita", "Baixar o cardápio".',
    find: () => all('a,button').filter((el) => GENERIC_CTA.test(textOf(el))),
    sample: (el) => textOf(el),
  },
  {
    id: 'placeholder',
    group: 'texto',
    level: 'alto',
    title: 'Texto ou foto de exemplo esquecidos',
    why: 'Ainda tem conteúdo de exemplo na página (nome fictício, e-mail de exemplo, "Troque esta foto"). Troque pelo seu de verdade antes de publicar.',
    find: () => outermost([
      ...textBlocks().filter((el) => PLACEHOLDER.test(ownText(el))),
      ...all('img').filter((el) => /Troque%20esta%20foto|Troque esta foto/.test((el as HTMLImageElement).src)),
    ]),
    sample: (el) => (el.tagName === 'IMG' ? 'foto de exemplo' : textOf(el).slice(0, 70)),
  },
  {
    id: 'fake-proof',
    group: 'texto',
    level: 'medio',
    title: 'Número de prova social sem fonte',
    why: '"+10.000 clientes", "99,9%": só deixe se for verdade e der para comprovar. Número inventado derruba a confiança.',
    find: () => outermost(textBlocks().filter((el) => FAKE_PROOF.test(ownText(el)))),
    sample: (el) => textOf(el).slice(0, 80),
  },
];

let last: Map<string, El[]> = new Map();

export function slopScan(): SlopFinding[] {
  last = new Map();
  const out: SlopFinding[] = [];
  for (const r of RULES) {
    let els: El[] = [];
    try {
      els = r.find();
    } catch {
      els = [];
    }
    if (!els.length) continue;
    last.set(r.id, els);
    out.push({
      rule: r.id,
      group: r.group,
      level: r.level,
      title: r.title,
      why: r.why,
      fixLabel: r.fixLabel,
      count: els.length,
      ids: els.slice(0, 50).map((e) => (e === document.body ? '' : idOf(e))),
      samples: r.sample ? [...new Set(els.slice(0, 4).map(r.sample))] : [],
    });
  }
  return out;
}

/** Fix the given rules (all their elements, or just one element). One undo step.
 *  "Corrigir tudo" runs a few passes: one fix can expose another (a gradient removed under white text). */
export function slopFix(rules: string[], onlyId?: string) {
  grouped(() => {
    const passes = onlyId || rules.length === 1 ? 1 : 3;
    for (let pass = 0; pass < passes; pass++) {
      let did = 0;
      for (const id of rules) {
        const r = RULES.find((x) => x.id === id);
        if (!r?.fix) continue;
        const els = pass === 0 ? last.get(id) || r.find() : r.find();
        for (const el of els) {
          if (onlyId && idOf(el) !== onlyId) continue;
          if (!el.isConnected) continue;
          try {
            r.fix(el);
            did++;
          } catch {
            /* keep going */
          }
        }
      }
      if (!did) break;
      // later passes also pick up rules that only appeared because of earlier fixes
      if (pass === 0 && passes > 1) rules = RULES.filter((r) => r.fix).map((r) => r.id);
    }
  });
}
