import { b } from './base';

// Header bars. taste-skill has no header role (navigation lives inside each hero), so these are
// built from the navigation rules its heroes use: wordmark as logo, few text links, one action.
// The phone menu is a <details>, so it opens on the published site without any script.

const LINKS = `<a href="#como-funciona">Como funciona</a><a href="#precos">Preços</a><a href="#perguntas">Dúvidas</a><a href="#contato">Contato</a>`;
const MENU = (extra = '') =>
  `<details class="hd-menu"><summary>Menu<i></i></summary><nav>${LINKS}${extra}</nav></details>`;

/** Shared by every header: sticky bar + phone menu. */
const HEAD_CSS = (id: string) => `
.esb-${id}{position:sticky;top:0;z-index:50;overflow:visible}
.esb-${id} a{text-decoration:none}
.esb-${id} .hd-menu{display:none;position:relative}
.esb-${id} .hd-menu summary{list-style:none;display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer;font-weight:600}
.esb-${id} .hd-menu summary::-webkit-details-marker{display:none}
.esb-${id} .hd-menu summary i{position:relative;width:18px;height:10px;border-top:2px solid currentColor;border-bottom:2px solid currentColor;transition:transform .25s}
.esb-${id} .hd-menu[open] summary i{transform:scaleY(.2)}
.esb-${id} .hd-menu nav{position:absolute;right:0;top:calc(100% + 8px);min-width:220px;display:grid;padding:8px;background:var(--esb-bg);color:var(--esb-ink);border-radius:min(var(--esb-radius),12px);box-shadow:0 12px 32px rgba(0,0,0,.16)}
.esb-${id} .hd-menu nav a{display:flex;align-items:center;min-height:44px;padding:0 12px;border-radius:8px}
.esb-${id} .hd-menu nav a:hover{background:var(--esb-tone)}
@media (max-width:760px){.esb-${id} .hd-desk{display:none!important}.esb-${id} .hd-menu{display:block}}
`;

export const HEADERS = [
  b(
    'head-simple',
    'header',
    'Barra simples: marca, links e botão',
    'estudio-header',
    `
<header class="hds-bar">
  <a class="hds-mark esb-d" href="#">{{brand}}</a>
  <nav class="hd-desk hds-links">${LINKS}</nav>
  <a class="esb-btn hd-desk" href="#comecar">{{cta}}</a>
  ${MENU('<a href="#comecar">{{cta}}</a>')}
</header>`,
    `${HEAD_CSS('head-simple')}
.esb-head-simple{background:color-mix(in srgb,var(--esb-bg) 88%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-bottom:1px solid var(--esb-tone2)}
.esb-head-simple .hds-bar{display:flex;align-items:center;gap:32px;min-height:72px}
.esb-head-simple .hds-mark{font-size:20px;font-weight:700;letter-spacing:-.01em;margin-right:auto}
.esb-head-simple .hds-links{display:flex;gap:28px;font-size:15px}
.esb-head-simple .hds-links a:hover{color:var(--esb-accent)}
.esb-head-simple .esb-btn{min-height:42px;padding:0 18px;font-size:15px}
`
  ),

  b(
    'head-centered',
    'header',
    'Marca no meio, links dos dois lados',
    'estudio-header',
    `
<header class="hdc-bar">
  <nav class="hd-desk hdc-l"><a href="#como-funciona">Como funciona</a><a href="#precos">Preços</a></nav>
  <a class="hdc-mark esb-d" href="#">{{brand}}</a>
  <nav class="hd-desk hdc-r"><a href="#perguntas">Dúvidas</a><a href="#contato">Contato</a><a class="esb-link" href="#comecar">{{cta}}</a></nav>
  ${MENU('<a href="#comecar">{{cta}}</a>')}
</header>`,
    `${HEAD_CSS('head-centered')}
.esb-head-centered .hdc-bar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:24px;min-height:88px}
.esb-head-centered .hdc-l,.esb-head-centered .hdc-r{display:flex;gap:28px;font-size:15px}
.esb-head-centered .hdc-r{justify-content:flex-end;align-items:center}
.esb-head-centered .hdc-mark{font-size:clamp(22px,2.2vw,32px);font-weight:700;letter-spacing:-.02em;text-align:center}
.esb-head-centered .hdc-r .esb-link{font-weight:600;color:var(--esb-accent)}
@media (max-width:760px){.esb-head-centered .hdc-bar{grid-template-columns:1fr auto;min-height:64px}.esb-head-centered .hdc-mark{text-align:left}}
`
  ),

  b(
    'head-pill',
    'header',
    'Pílula flutuante no topo',
    'estudio-header',
    `
<header class="hdp-pill">
  <a class="hdp-mark esb-d" href="#">{{brand}}</a>
  <nav class="hd-desk hdp-links">${LINKS}</nav>
  <a class="esb-btn hd-desk" href="#comecar">{{cta}}</a>
  ${MENU('<a href="#comecar">{{cta}}</a>')}
</header>`,
    `${HEAD_CSS('head-pill')}
.esb-head-pill{background:transparent;padding-block:14px;pointer-events:none}
.esb-head-pill .hdp-pill{pointer-events:auto;width:fit-content;max-width:100%;margin:0 auto;display:flex;align-items:center;gap:28px;padding:6px 6px 6px 22px;border-radius:999px;background:var(--esb-ink);color:var(--esb-bg);box-shadow:0 8px 24px rgba(0,0,0,.14)}
.esb-head-pill .hdp-mark{font-weight:700;font-size:17px}
.esb-head-pill .hdp-links{display:flex;gap:22px;font-size:14px;opacity:.85}
.esb-head-pill .hdp-links a:hover{opacity:1;text-decoration:underline;text-underline-offset:4px}
.esb-head-pill .esb-btn{min-height:40px;padding:0 18px;font-size:14px;border-radius:999px}
@media (max-width:760px){.esb-head-pill .hdp-pill{width:100%;justify-content:space-between;padding:4px 8px 4px 20px}}
`
  ),

  b(
    'head-info',
    'header',
    'Duas faixas: recado em cima, menu embaixo',
    'estudio-header',
    `
<div class="hdi-note"><span>Atendimento seg a sex, 9h às 18h</span><a href="#contato">(11) 90000-0000</a></div>
<header class="hdi-bar">
  <a class="hdi-mark esb-d" href="#">{{brand}}</a>
  <nav class="hd-desk hdi-links">${LINKS}</nav>
  <a class="esb-btn hd-desk" href="#comecar">{{cta}}</a>
  ${MENU('<a href="#comecar">{{cta}}</a>')}
</header>`,
    `${HEAD_CSS('head-info')}
.esb-head-info{padding:0;background:var(--esb-bg);box-shadow:0 1px 0 var(--esb-tone2)}
.esb-head-info .hdi-note{display:flex;justify-content:space-between;gap:16px;padding:8px clamp(20px,4vw,48px);background:var(--esb-accent);color:var(--esb-accent-ink);font-size:13px}
.esb-head-info .hdi-bar{display:flex;align-items:center;gap:32px;min-height:72px;padding:0 clamp(20px,4vw,48px)}
.esb-head-info .hdi-mark{font-size:20px;font-weight:700;margin-right:auto}
.esb-head-info .hdi-links{display:flex;gap:28px;font-size:15px}
.esb-head-info .esb-btn{min-height:42px;padding:0 18px;font-size:15px}
@media (max-width:760px){.esb-head-info .hdi-note span{display:none}.esb-head-info .hdi-note{justify-content:center}}
`
  ),

  b(
    'head-editorial',
    'header',
    'Marca grande, links em coluna',
    'estudio-header',
    `
<header class="hde-bar">
  <a class="hde-mark esb-d" href="#">{{brand}}</a>
  <p class="hd-desk hde-tag esb-soft">Uma frase curta<br>sobre o que você faz.</p>
  <nav class="hd-desk hde-links">${LINKS}</nav>
  ${MENU('<a href="#comecar">{{cta}}</a>')}
</header>`,
    `${HEAD_CSS('head-editorial')}
.esb-head-editorial{position:relative}
.esb-head-editorial .hde-bar{display:grid;grid-template-columns:6fr 3fr 3fr;align-items:start;gap:24px;padding:24px 0 20px;border-bottom:2px solid var(--esb-ink)}
.esb-head-editorial .hde-mark{font-size:clamp(40px,5.6vw,88px);line-height:.85;font-weight:800;letter-spacing:-.04em}
.esb-head-editorial .hde-tag{font-size:15px}
.esb-head-editorial .hde-links{display:grid;gap:2px;font-size:15px}
.esb-head-editorial .hde-links a:hover{color:var(--esb-accent)}
@media (max-width:760px){.esb-head-editorial .hde-bar{grid-template-columns:1fr auto;align-items:center}.esb-head-editorial .hde-mark{font-size:40px}}
`
  ),
];
