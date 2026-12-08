import { b } from './base';

// Trabalhos (work/portfolio) shelf: 15 taste-skill blueprints (MIT). No scripts: hover/focus with :has(),
// scroll effects with CSS scroll timelines (static fallback where unsupported).

const IMG = (label: string, cls = '', style = '') => `<img class="esb-ph${cls ? ' ' + cls : ''}" src="{{img:${label}}}" alt=""${style ? ` style="${style}"` : ''}>`;
const PROJ = [
  ['Casa Azul', 'Identidade', '2025'],
  ['Studio Norte', 'Site', '2025'],
  ['Padaria Sol', 'Embalagem', '2024'],
  ['Clínica Mar', 'Interiores', '2024'],
  ['Café Prado', 'Identidade', '2023'],
  ['Loja Terra', 'Site', '2023'],
  ['Escola Viva', 'Sinalização', '2022'],
  ['Ateliê Rosa', 'Fotografia', '2021'],
];
const HL = ['var(--esb-accent-soft)', 'var(--esb-tone2)', 'color-mix(in srgb,var(--esb-accent) 40%,var(--esb-bg))', 'color-mix(in srgb,var(--esb-deep) 25%,var(--esb-bg))'];

export const WORK = [
  b(
    'work-big-names',
    'work',
    'Nomes grandes e foto fixa ao lado',
    'work-big-names-fixed-preview',
    `
<div class="wbn-grid">
  <div><h2 class="wbn-h esb-d">Trabalhos recentes</h2><ul class="wbn-list">${PROJ.slice(0, 6)
    .map(([n, k, y], i) => `<li>${IMG('projeto ' + (i + 1), 'wbn-m')}<a href="#"><span class="esb-d">${n}</span><small>${k} · ${y}</small></a></li>`)
    .join('')}</ul></div>
  <div class="wbn-frame">${PROJ.slice(0, 6).map((_, i) => IMG('projeto ' + (i + 1))).join('')}</div>
</div>`,
    `
.esb-work-big-names{overflow:clip;padding-block:clamp(80px,14vh,140px)}
.esb-work-big-names .wbn-grid{display:grid;grid-template-columns:8fr 4fr;gap:24px;align-items:start}
.esb-work-big-names .wbn-h{font-size:28px;margin-bottom:48px}
.esb-work-big-names .wbn-m{display:none}
.esb-work-big-names .wbn-list a{display:flex;align-items:baseline;gap:20px;padding:10px 0;text-decoration:none;opacity:.35;transition:opacity .2s;outline:none}
.esb-work-big-names .wbn-list a span{font-size:clamp(44px,5.4vw,80px);line-height:1;letter-spacing:-.03em;font-weight:600}
.esb-work-big-names .wbn-list a small{font-size:14px}
.esb-work-big-names .wbn-list a:is(:hover,:focus-visible),.esb-work-big-names .wbn-list:not(:has(a:is(:hover,:focus-visible))) li:first-child a{opacity:1}
.esb-work-big-names .wbn-frame{position:sticky;top:15vh;display:grid;width:26vw;max-width:100%;justify-self:end}
.esb-work-big-names .wbn-frame img{grid-area:1/1;aspect-ratio:4/5;height:auto;border-radius:0;opacity:0;transition:opacity .2s}
.esb-work-big-names .wbn-grid:not(:has(.wbn-list a:is(:hover,:focus-visible))) .wbn-frame img:first-child{opacity:1}
${[1, 2, 3, 4, 5, 6].map((n) => `.esb-work-big-names .wbn-grid:has(.wbn-list li:nth-child(${n}) a:is(:hover,:focus-visible)) .wbn-frame img:nth-child(${n}){opacity:1}`).join('\n')}
@media (max-width:760px){.esb-work-big-names .wbn-grid{display:block}.esb-work-big-names .wbn-frame{display:none}.esb-work-big-names .wbn-m{display:block;aspect-ratio:16/10;height:auto;margin-top:40px}.esb-work-big-names .wbn-list a{opacity:1!important;flex-direction:column;gap:4px}.esb-work-big-names .wbn-list a span{font-size:9.5vw}.esb-work-big-names .wbn-list a small{font-size:13px}}
`
  ),

  b(
    'work-strips',
    'work',
    'Uma faixa de fotos por projeto',
    'work-one-strip-per-project',
    `
<div class="wst-grid">
  <div class="wst-rail"><h2 class="esb-d">Projetos</h2><p><a class="on" href="#">Todos</a><a href="#">Recentes</a></p></div>
  <div class="wst-list">${PROJ.slice(0, 5)
    .map(
      ([n, k, y]) =>
        `<div class="wst-p"><div class="wst-strip">${['3/2', '4/5', '1/1', '16/9', '3/4', '3/2'].map((r, j) => IMG(`${n} ${j + 1}`, '', `aspect-ratio:${r}`)).join('')}</div><p><span>${n}</span><span>${k.toLowerCase()} para marca local</span><span>${y}</span></p></div>`
    )
    .join('')}</div>
</div>`,
    `
.esb-work-strips{padding:clamp(64px,10vh,120px) 0 clamp(64px,10vh,120px) clamp(20px,4vw,48px);overflow:clip}
.esb-work-strips .wst-grid{display:grid;grid-template-columns:13% 1fr;gap:24px;align-items:start}
.esb-work-strips .wst-rail{position:sticky;top:24px}
.esb-work-strips .wst-rail h2{font-size:28px}
.esb-work-strips .wst-rail p{display:grid;margin-top:12px;font-size:15px}
.esb-work-strips .wst-rail a{text-decoration:none;color:var(--esb-soft)}
.esb-work-strips .wst-rail a.on{color:var(--esb-ink)}
.esb-work-strips .wst-list{display:grid;gap:45px;min-width:0}
.esb-work-strips .wst-p{transition:opacity .2s}
.esb-work-strips .wst-list:hover .wst-p:not(:hover){opacity:.4}
.esb-work-strips .wst-strip{display:flex;gap:8px;overflow:hidden}
.esb-work-strips .wst-strip img{flex:none;height:190px;width:auto;border-radius:0}
.esb-work-strips .wst-p>p{display:flex;justify-content:space-between;gap:12px;margin-top:8px;padding-right:clamp(20px,4vw,48px);font-size:13px}
@media (max-width:760px){.esb-work-strips{padding-left:20px}.esb-work-strips .wst-grid{display:block}.esb-work-strips .wst-rail{position:static;display:flex;justify-content:space-between;align-items:baseline;padding-right:20px;margin-bottom:24px}.esb-work-strips .wst-rail p{display:flex;gap:12px;margin:0}.esb-work-strips .wst-strip{overflow-x:auto;scroll-snap-type:x mandatory}.esb-work-strips .wst-strip img{height:120px;scroll-snap-align:start}.esb-work-strips .wst-p>p span:nth-child(2){display:none}}
`
  ),

  b(
    'work-wall',
    'work',
    'Título gigante e parede irregular de fotos',
    'work-giant-title-uneven-wall',
    `
<div class="wwl-top"><h2 class="esb-d">Arquivo</h2><a class="esb-link" href="#">Ver tudo</a></div>
<div class="wwl-wall">${[
      [240, ['3/2', '4/5', '16/9']],
      [360, ['4/5', '3/2']],
      [200, ['1/1', '16/9', '3/4', '3/2']],
      [300, ['16/9', '4/5']],
    ]
      .map(
        ([h, rs], ri) =>
          `<div class="wwl-row" style="height:${h}px">${(rs as string[])
            .map((r, i) => {
              const [n, , y] = PROJ[(ri * 3 + i) % PROJ.length];
              const [a, c] = r.split('/').map(Number);
              return `<figure style="flex-grow:${(a / c).toFixed(2)}">${IMG(n)}<figcaption><span>${n}</span><span>${y}</span></figcaption></figure>`;
            })
            .join('')}</div>`
      )
      .join('')}</div>`,
    `
.esb-work-wall{padding:clamp(64px,10vh,120px) 16px;background:#151515;color:#f2f0ec;--esb-soft:#8e8b84}
.esb-work-wall .wwl-top{display:flex;justify-content:space-between;align-items:baseline;gap:16px}
.esb-work-wall h2{font-size:clamp(72px,9vw,136px);line-height:.9;text-transform:uppercase;letter-spacing:-.04em}
.esb-work-wall .wwl-top a{font-size:15px}
.esb-work-wall .wwl-wall{display:grid;gap:28px;margin-top:32px}
.esb-work-wall .wwl-row{display:flex;gap:8px}
.esb-work-wall figure{flex-basis:0;min-width:0;margin:0;display:flex;flex-direction:column;transition:opacity .2s}
.esb-work-wall figure img{flex:1;min-height:0;border-radius:0}
.esb-work-wall .wwl-wall:hover figure:not(:hover){opacity:.55}
.esb-work-wall figcaption{display:flex;justify-content:space-between;gap:8px;padding-top:6px;font-size:12px}
.esb-work-wall figcaption span:last-child{color:var(--esb-soft)}
@media (max-width:640px){.esb-work-wall h2{font-size:17vw}.esb-work-wall .wwl-row{height:auto!important;flex-wrap:wrap;gap:6px}.esb-work-wall figure{flex:1 1 38%!important}.esb-work-wall figure:first-child{flex-basis:100%!important}.esb-work-wall figure img{height:150px;flex:none}.esb-work-wall figure:first-child img{height:220px}}
`
  ),

  b(
    'work-scatter',
    'work',
    'Projetos soltos pela página',
    'work-loose-scatter',
    `
<h2 class="wsc-h esb-d">Trabalhos</h2>
<div class="wsc-list">${PROJ.slice(0, 6)
      .map(
        ([n, k], i) =>
          `<figure class="wsc-f wsc-${i % 3}"><small>${n}</small>${IMG(n)}<figcaption>${k} feita do zero, do primeiro rascunho à entrega.</figcaption></figure>${i === 1 ? '<p class="wsc-note">Uma observação de duas linhas<br>que só cabe aqui, entre as fotos.</p>' : ''}`
      )
      .join('')}</div>`,
    `
.esb-work-scatter{padding-block:clamp(64px,10vh,120px)}
.esb-work-scatter .wsc-h{font-size:clamp(32px,2.8vw,40px)}
.esb-work-scatter .wsc-list{display:grid;grid-template-columns:repeat(12,1fr);column-gap:20px;row-gap:26vh;margin-top:12vh}
.esb-work-scatter .wsc-f{margin:0}
.esb-work-scatter .wsc-f small{display:block;margin-bottom:6px;font-size:13px;color:var(--esb-soft)}
.esb-work-scatter .wsc-f img{height:auto;border-radius:0}
.esb-work-scatter .wsc-f figcaption{margin-top:8px;font-size:clamp(15px,1.1vw,17px)}
.esb-work-scatter .wsc-0{grid-column:1/7}.esb-work-scatter .wsc-0 img{aspect-ratio:3/2}
.esb-work-scatter .wsc-1{grid-column:9/13;margin-top:calc(-26vh - 80px)}.esb-work-scatter .wsc-1 img{aspect-ratio:4/5}
.esb-work-scatter .wsc-2{grid-column:3/10}.esb-work-scatter .wsc-2 img{aspect-ratio:16/9}
.esb-work-scatter .wsc-note{grid-column:2/6;margin-top:-26vh;align-self:center;font-size:20px;line-height:1.3}
@media (max-width:640px){.esb-work-scatter .wsc-list{display:flex;flex-direction:column;gap:72px;margin-top:40px}.esb-work-scatter .wsc-f{margin:0!important}.esb-work-scatter .wsc-0{width:100%}.esb-work-scatter .wsc-1{width:68%;align-self:flex-end}.esb-work-scatter .wsc-2{width:82%}.esb-work-scatter .wsc-note{margin:0}}
`
  ),

  b(
    'work-plates',
    'work',
    'Pranchas de tela cheia com legenda no meio',
    'work-panels-midline-row',
    `
${PROJ.slice(0, 4)
  .map(([n, k, y], i) => `<div class="wpl-p">${IMG('detalhe de ' + n)}<div class="wpl-row"><span>${y}</span>${i === 0 ? `<h2 class="esb-d">${n}</h2>` : `<b class="esb-d">${n}</b>`}<span>${k} · Sua cidade</span></div></div>`)
  .join('')}`,
    `
.esb-work-plates{padding:0;overflow:clip}
.esb-work-plates .wpl-p{position:sticky;top:0;height:100svh;overflow:hidden}
.esb-work-plates .wpl-p img{position:absolute;inset:-15%;width:130%;height:130%;border-radius:0}
.esb-work-plates .wpl-row{position:absolute;left:0;right:0;top:50%;translate:0 -50%;display:grid;grid-template-columns:10% 1fr auto;align-items:center;height:90px;padding:0 clamp(20px,4vw,48px);background:rgba(0,0,0,.4);color:#fff;font-size:15px}
.esb-work-plates .wpl-row h2,.esb-work-plates .wpl-row b{font-size:clamp(22px,2vw,30px);text-transform:uppercase;letter-spacing:.02em;font-weight:600}
@media (max-width:640px){.esb-work-plates .wpl-p{height:82svh}.esb-work-plates .wpl-row{top:auto;bottom:20px;translate:none;height:auto;grid-template-columns:1fr auto;gap:4px 12px;padding:12px 20px;font-size:13px}.esb-work-plates .wpl-row :is(h2,b){grid-column:1/-1;grid-row:1;font-size:22px}}
`
  ),

  b(
    'work-folders',
    'work',
    'Projetos arquivados em pastas com aba',
    'work-stacked-folders-tabs',
    `
<h2 class="wfd-h esb-d">Pastas de projeto</h2>
<div class="wfd-stack">${PROJ.slice(0, 4)
      .map(
        ([n, k], i) =>
          `<article class="wfd-b" style="--i:${i}"><div class="wfd-tabs"><span class="wfd-tab">${n}</span></div><span class="wfd-cat">${k}</span><div class="wfd-body">${IMG(n)}<div><p>Um parágrafo de até 60 palavras sobre o projeto: qual era o problema, o que foi feito e o que mudou para o cliente depois da entrega.</p><a class="esb-link" href="#">Ver projeto</a></div></div></article>`
      )
      .join('')}</div>`,
    `
.esb-work-folders{overflow:clip;padding-top:clamp(64px,10vh,120px)}
.esb-work-folders .wfd-h{font-size:32px;margin-bottom:56px}
.esb-work-folders .wfd-stack{margin-inline:calc(-1 * clamp(20px,4vw,48px))}
.esb-work-folders .wfd-b{--c:var(--esb-tone2);position:sticky;top:calc(var(--i) * 64px + 44px);min-height:80svh;margin-top:44px;padding:0 clamp(20px,4vw,48px) 40px;background:var(--c)}
.esb-work-folders .wfd-b:nth-child(2){--c:var(--esb-accent-soft)}
.esb-work-folders .wfd-b:nth-child(3){--c:color-mix(in srgb,var(--esb-accent) 40%,var(--esb-bg))}
.esb-work-folders .wfd-b:nth-child(4){--c:var(--esb-tone)}
.esb-work-folders .wfd-tabs{position:absolute;left:clamp(20px,4vw,48px);bottom:100%;display:flex;gap:6px}
.esb-work-folders .wfd-tab{display:flex;align-items:center;height:44px;min-width:220px;padding:0 28px 0 18px;background:var(--c);font-size:clamp(20px,1.9vw,28px);font-weight:600;clip-path:polygon(0 100%,0 10px,10px 0,calc(100% - 22px) 0,100% 100%)}
.esb-work-folders .wfd-cat{position:absolute;right:clamp(20px,4vw,48px);top:20px;font-size:15px}
.esb-work-folders .wfd-body{display:grid;grid-template-columns:7fr 1fr 4fr;padding-top:64px;align-items:start}
.esb-work-folders .wfd-body img{aspect-ratio:16/10;height:auto;border-radius:0}
.esb-work-folders .wfd-body>div{grid-column:3;display:grid;gap:16px;justify-items:start;font-size:16px}
@media (max-width:760px){.esb-work-folders .wfd-b{position:relative;top:auto;min-height:0;margin-top:52px;padding:0 20px 28px}.esb-work-folders .wfd-tabs{left:20px}.esb-work-folders .wfd-tab{height:40px;min-width:0;font-size:20px}.esb-work-folders .wfd-cat{top:auto;bottom:calc(100% + 12px)}.esb-work-folders .wfd-body{display:block;padding-top:20px}.esb-work-folders .wfd-body img{aspect-ratio:4/3}.esb-work-folders .wfd-body>div{margin-top:20px}}
`
  ),

  b(
    'work-spines',
    'work',
    'Índice de projetos como lombadas',
    'work-book-spine-index',
    `
<div class="wsp-top"><h2 class="esb-d">Todos os projetos</h2><p>Trinta projetos desde 2015, por ordem de entrega.</p></div>
<div class="wsp-shelf">${Array.from({ length: 30 }, (_, i) => {
      const [n, k] = PROJ[i % PROJ.length];
      const ki = ['Identidade', 'Site', 'Embalagem', 'Interiores', 'Sinalização', 'Fotografia'].indexOf(k);
      return `<a href="#" class="wsp-s"><span>${n}${i >= PROJ.length ? ' ' + (Math.floor(i / PROJ.length) + 1) : ''}</span><em style="background:${HL[Math.max(0, ki) % 4]}">${k}</em></a>`;
    }).join('')}</div>`,
    `
.esb-work-spines{padding-block:clamp(64px,10vh,120px) 96px}
.esb-work-spines .wsp-top{display:flex;align-items:baseline;gap:32px;margin-bottom:32px}
.esb-work-spines h2{font-size:28px}
.esb-work-spines .wsp-top p{font-size:15px;color:var(--esb-soft)}
.esb-work-spines .wsp-shelf{display:flex;gap:6px;height:420px}
.esb-work-spines .wsp-s{flex:1 1 32px;min-width:0;display:flex;align-items:center;gap:12px;writing-mode:vertical-rl;padding:12px 0;text-decoration:none;font-size:18px;white-space:nowrap;overflow:hidden;transition:opacity .2s;outline:none}
.esb-work-spines .wsp-s em{font-style:normal;padding:6px 0;font-size:14px}
.esb-work-spines .wsp-shelf:has(.wsp-s:is(:hover,:focus-visible)) .wsp-s:not(:hover):not(:focus-visible){opacity:.4}
@media (max-width:760px){.esb-work-spines .wsp-top{display:block}.esb-work-spines .wsp-top p{margin-top:8px}.esb-work-spines .wsp-shelf{height:auto;flex-wrap:wrap;gap:14px 10px}.esb-work-spines .wsp-s{flex:none;writing-mode:horizontal-tb;padding:0;gap:6px;font-size:17px}.esb-work-spines .wsp-s em{padding:0 6px;font-size:13px}}
`
  ),

  b(
    'work-staggered',
    'work',
    'Blocos desencontrados com espaços vazios',
    'work-staggered-tiles-empty-cells',
    `
<div class="wsg-grid">
  <figure class="wsg-f" style="grid-column:1/3">${IMG(PROJ[0][0], '', 'aspect-ratio:3/2')}<figcaption><span>${PROJ[0][0]}</span><span>${PROJ[0][2]} · ${PROJ[0][1]}</span></figcaption></figure>
  <h2 class="wsg-h esb-d" style="grid-column:3">Trabalho<br>selecionado</h2>
  <figure class="wsg-f wsg-pad" style="grid-column:4">${IMG(PROJ[1][0], '', 'aspect-ratio:4/5')}<figcaption><span>${PROJ[1][0]}</span><span>${PROJ[1][2]} · ${PROJ[1][1]}</span></figcaption></figure>
  <figure class="wsg-f" style="grid-column:2">${IMG(PROJ[2][0], '', 'aspect-ratio:4/5')}<figcaption><span>${PROJ[2][0]}</span><span>${PROJ[2][2]} · ${PROJ[2][1]}</span></figcaption></figure>
  <figure class="wsg-f wsg-pad" style="grid-column:3">${IMG(PROJ[3][0], '', 'aspect-ratio:4/5')}<figcaption><span>${PROJ[3][0]}</span><span>${PROJ[3][2]} · ${PROJ[3][1]}</span></figcaption></figure>
  <figure class="wsg-f" style="grid-column:1">${IMG(PROJ[4][0], '', 'aspect-ratio:4/5')}<figcaption><span>${PROJ[4][0]}</span><span>${PROJ[4][2]} · ${PROJ[4][1]}</span></figcaption></figure>
  <figure class="wsg-f" style="grid-column:3/5">${IMG(PROJ[5][0], '', 'aspect-ratio:3/2')}<figcaption><span>${PROJ[5][0]}</span><span>${PROJ[5][2]} · ${PROJ[5][1]}</span></figcaption></figure>
</div>`,
    `
.esb-work-staggered{padding:clamp(64px,10vh,120px) 5vw}
.esb-work-staggered .wsg-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:56px 16px;align-items:start}
.esb-work-staggered .wsg-h{font-size:clamp(40px,4.5vw,68px);line-height:1;letter-spacing:-.03em;align-self:center}
.esb-work-staggered .wsg-f{margin:0}
.esb-work-staggered .wsg-f img{height:auto;border-radius:0 0 40px 0}
.esb-work-staggered .wsg-pad img{padding:12%;background:var(--esb-accent-soft);object-fit:contain}
.esb-work-staggered figcaption{display:flex;justify-content:space-between;gap:8px;margin-top:10px;font-size:14px}
.esb-work-staggered figcaption span:last-child{color:var(--esb-soft)}
@media (max-width:640px){.esb-work-staggered .wsg-grid{grid-template-columns:1fr 1fr;gap:32px 10px}.esb-work-staggered .wsg-h{grid-column:1/-1!important;grid-row:1;font-size:10vw}.esb-work-staggered .wsg-f[style*="/3"],.esb-work-staggered .wsg-f[style*="/5"]{grid-column:1/-1!important}.esb-work-staggered .wsg-f:nth-of-type(2){grid-column:2!important}.esb-work-staggered .wsg-f:nth-of-type(3){grid-column:1!important}.esb-work-staggered .wsg-f:nth-of-type(4){grid-column:2!important}.esb-work-staggered .wsg-f:nth-of-type(5){grid-column:1!important}.esb-work-staggered figcaption{flex-direction:column;gap:2px}}
`
  ),

  b(
    'work-ledger',
    'work',
    'Lista discreta com prévia ao passar o mouse',
    'work-quiet-ledger-preview',
    `
<div class="wld-col">
  <h2>Projetos</h2>
  <ul class="wld-list">${PROJ.map(
    ([n, k, y], i) => `<li tabindex="0"${i === 2 || i === 4 || i === 6 ? ' class="wld-g"' : ''}>${i < 3 ? IMG(n, 'wld-m') : ''}<span>${n}</span><span>${k}</span><span>${y}</span>${IMG(n, 'wld-pv')}</li>`
  ).join('')}</ul>
</div>`,
    `
.esb-work-ledger{padding-block:clamp(80px,14vh,140px)}
.esb-work-ledger .wld-col{position:relative;width:min(100%,560px);margin-left:22%}
.esb-work-ledger h2{font-size:clamp(24px,2vw,28px);font-weight:500;margin-bottom:32px}
.esb-work-ledger li{position:relative;display:grid;grid-template-columns:55% 1fr auto;align-items:center;height:44px;font-size:16px;font-variant-numeric:tabular-nums;outline:none;cursor:default;transition:color .15s}
.esb-work-ledger li.wld-g{margin-top:28px}
.esb-work-ledger li span:nth-of-type(2){font-size:14px;color:var(--esb-soft)}
.esb-work-ledger .wld-list:has(li:is(:hover,:focus)) li:not(:hover):not(:focus){color:var(--esb-soft)}
.esb-work-ledger .wld-m{display:none}
.esb-work-ledger .wld-pv{position:absolute;left:calc(100% + 64px);top:0;width:300px;aspect-ratio:4/3;height:auto;opacity:0;pointer-events:none;transition:opacity .15s;z-index:2}
.esb-work-ledger li:is(:hover,:focus) .wld-pv{opacity:1}
@media (max-width:760px){.esb-work-ledger .wld-col{margin-left:0}.esb-work-ledger li{grid-template-columns:1fr auto;grid-template-areas:'m m' 'n y' 'k k';height:auto;min-height:52px;padding:8px 0}.esb-work-ledger li span:nth-of-type(1){grid-area:n}.esb-work-ledger li span:nth-of-type(2){grid-area:k;font-size:13px}.esb-work-ledger li span:nth-of-type(3){grid-area:y}.esb-work-ledger .wld-pv{display:none}.esb-work-ledger .wld-m{display:block;grid-area:m;aspect-ratio:16/10;height:auto;margin:16px 0 8px}}
`
  ),

  b(
    'work-oversized',
    'work',
    'Imagem enorme e um grupinho de texto',
    'work-oversized-visual-small-cluster',
    `
${PROJ.slice(0, 3)
  .map(
    ([n, k], i) =>
      `<article class="wov-b" style="--h:${[80, 60, 90][i]}svh"><div class="wov-big">${IMG('objeto de ' + n)}</div><div class="wov-cl">${IMG(n + ' em uso', 'wov-sm')}<div class="wov-tx"><h3 class="esb-d">${n}</h3><p>Cinco linhas curtas sobre o projeto de ${k.toLowerCase()}: o pedido, a ideia, o material escolhido e como ficou.</p></div></div></article>`
  )
  .join('')}`,
    `
.esb-work-oversized{padding-block:clamp(64px,10vh,120px);overflow:hidden}
.esb-work-oversized .wov-b{display:grid;grid-template-columns:7fr 1fr 4fr;align-items:end}
.esb-work-oversized .wov-b+.wov-b{margin-top:140px}
.esb-work-oversized .wov-big{height:var(--h);margin-left:calc(-1 * clamp(20px,4vw,48px));overflow:hidden}
.esb-work-oversized .wov-big img{width:120%;height:120%;margin:-10% 0 0 -20%;mix-blend-mode:multiply;border-radius:0}
.esb-work-oversized .wov-cl{grid-column:3;display:grid;gap:28px}
.esb-work-oversized .wov-sm{aspect-ratio:16/10;height:auto;border-radius:6px}
.esb-work-oversized .wov-tx{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}
.esb-work-oversized .wov-tx h3{font-size:clamp(28px,3vw,44px);line-height:1}
.esb-work-oversized .wov-tx p{font-size:14px}
@media (max-width:640px){.esb-work-oversized .wov-b{display:block}.esb-work-oversized .wov-b+.wov-b{margin-top:88px}.esb-work-oversized .wov-big{width:110vw;height:auto;aspect-ratio:4/5}.esb-work-oversized .wov-cl{display:flex;flex-direction:column;margin-top:24px;gap:16px}.esb-work-oversized .wov-tx{display:block;order:1}.esb-work-oversized .wov-tx h3{font-size:8vw}.esb-work-oversized .wov-tx p{font-size:15px;margin-top:8px}.esb-work-oversized .wov-sm{order:2;width:70%;align-self:flex-end}}
`
  ),

  b(
    'work-names-paragraph',
    'work',
    'Nomes dos clientes num parágrafo só',
    'work-names-as-paragraph',
    `
<p class="wnp-p esb-d"><b>Clientes recentes:</b> ${PROJ.map(([n], i) => `<a href="#">${n}${IMG(n, 'wnp-f' + (i >= 3 ? ' wnp-late' : ''))}</a>`).join(', ')}.</p>
<p class="wnp-c">8 clientes · 2019 a 2025</p>`,
    `
.esb-work-names-paragraph{padding:clamp(80px,14vh,140px) 24px}
.esb-work-names-paragraph .wnp-p{font-size:clamp(40px,5.2vw,78px);line-height:1.1;letter-spacing:-.03em;color:var(--esb-soft)}
.esb-work-names-paragraph .wnp-p b{color:var(--esb-ink);font-weight:inherit}
.esb-work-names-paragraph .wnp-p a{text-decoration:none;transition:color .2s}
.esb-work-names-paragraph .wnp-p a:hover{color:var(--esb-ink)}
.esb-work-names-paragraph .wnp-f{display:inline-block;width:1.2em;height:.8em;margin-left:.12em;vertical-align:baseline;border-radius:.08em;transform-origin:left center;transition:transform .25s}
.esb-work-names-paragraph .wnp-p a:hover .wnp-f{transform:scale(1.6)}
.esb-work-names-paragraph .wnp-c{margin-top:32px;font-size:15px}
@media (max-width:640px){.esb-work-names-paragraph{padding-inline:20px}.esb-work-names-paragraph .wnp-p{font-size:9vw;color:var(--esb-ink);line-height:1.2}.esb-work-names-paragraph .wnp-late{display:none}.esb-work-names-paragraph .wnp-f{height:.7em}}
`
  ),

  b(
    'work-held-square',
    'work',
    'Nomes passando por um quadro parado',
    'work-names-pass-a-held-square',
    `
<div class="whs-wrap">
  <div class="whs-pin"><div class="whs-frame">${PROJ.map(([n]) => IMG(n)).join('')}</div><div class="whs-facts"><p>${PROJ.map(([, k]) => `<span>${k}</span>`).join('')}</p><p>${PROJ.map(([, , y]) => `<span>${y}</span>`).join('')}</p></div></div>
  <ol class="whs-list esb-d"><li class="whs-h"><h2>Nosso trabalho</h2></li>${PROJ.map(([n]) => `<li><a href="#">${n}</a></li>`).join('')}</ol>
</div>`,
    `
.esb-work-held-square{padding-block:20svh;overflow:clip;timeline-scope:${PROJ.map((_, i) => `--whs${i}`).join(',')}}
.esb-work-held-square .whs-wrap{position:relative}
.esb-work-held-square .whs-pin{position:sticky;top:calc(50svh - min(225px,15.5vw));z-index:0;height:min(450px,31vw);margin-bottom:calc(-1 * min(450px,31vw))}
.esb-work-held-square .whs-frame{position:relative;width:min(450px,31vw);height:100%;margin:0 auto}
.esb-work-held-square .whs-frame img{position:absolute;inset:0;border-radius:0;opacity:0;transition:opacity .2s}
.esb-work-held-square .whs-frame::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.3)}
.esb-work-held-square .whs-frame img:first-child{opacity:1}
.esb-work-held-square .whs-facts{position:absolute;inset:50% 0 auto;translate:0 -50%;display:flex;justify-content:space-between;width:calc(min(450px,31vw) + 2 * 48px + 2 * 160px);margin:0 auto;font-size:16px}
.esb-work-held-square .whs-facts p{display:grid;width:160px}
.esb-work-held-square .whs-facts p:last-child{text-align:right}
.esb-work-held-square .whs-facts span{grid-area:1/1;opacity:0}
.esb-work-held-square .whs-facts span:first-child{opacity:1}
.esb-work-held-square .whs-list{position:relative;z-index:1;display:grid;gap:12svh;text-align:center;font-size:clamp(72px,14vw,200px);line-height:.85;text-transform:uppercase;font-weight:800;letter-spacing:-.03em;font-stretch:condensed}
.esb-work-held-square .whs-list a{text-decoration:none;color:var(--esb-ink);mix-blend-mode:normal}
.esb-work-held-square .whs-h h2{font:inherit;color:var(--esb-soft)}
${PROJ.map((_, i) => `.esb-work-held-square .whs-list li:nth-child(${i + 2}){view-timeline:--whs${i} block}`).join('\n')}
@supports (animation-timeline:view()){
  .esb-work-held-square .whs-frame img:first-child,.esb-work-held-square .whs-facts span:first-child{opacity:0}
${PROJ.map(
  (_, i) =>
    `  .esb-work-held-square .whs-frame img:nth-child(${i + 1}),.esb-work-held-square .whs-facts span:nth-child(${i + 1}){animation:esb-whs linear both;animation-timeline:--whs${i};animation-range:cover 30% cover 70%}`
).join('\n')}
}
@keyframes esb-whs{0%,100%{opacity:0}15%,85%{opacity:1}}
@media (max-width:640px){.esb-work-held-square .whs-pin{top:calc(50svh - 30vw);height:60vw;margin-bottom:-60vw}.esb-work-held-square .whs-frame{width:60vw}.esb-work-held-square .whs-facts{inset:auto 0 -32px;translate:none;width:60vw;font-size:14px}.esb-work-held-square .whs-facts p{width:auto}.esb-work-held-square .whs-list{font-size:15vw}}
`
  ),

  b(
    'work-torn',
    'work',
    'Título rasgado entre duas fotos',
    'work-title-torn-at-the-seam',
    `
<h2 class="wtn-sec esb-d">Projetos escolhidos</h2>
${PROJ.slice(0, 3)
  .map(
    ([n, k, y]) =>
      `<div class="wtn-p"><div class="wtn-l">${IMG(n + ' inteiro')}</div><div class="wtn-r">${IMG(n + ' detalhe')}</div><div class="wtn-t"><h3 class="esb-d"><span class="wtn-a">${n}</span><span class="wtn-b" aria-hidden="true">${n}</span></h3><p>${k} · ${y}</p><a href="#">Ver projeto →</a></div></div>`
  )
  .join('')}`,
    `
.esb-work-torn{padding:0;overflow:clip;background:#151515}
.esb-work-torn .wtn-sec{position:sticky;top:32px;z-index:3;height:0;margin-left:32px;font-size:clamp(28px,2.4vw,36px);color:#f4f1ea;white-space:nowrap}
.esb-work-torn .wtn-p{position:relative;height:100svh;display:grid;grid-template-columns:1fr 1fr;overflow:hidden;view-timeline:--wtn block}
.esb-work-torn .wtn-l,.esb-work-torn .wtn-r{overflow:hidden}
.esb-work-torn .wtn-p img{height:140%;margin-top:-20%;border-radius:0}
.esb-work-torn .wtn-t{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:12px;color:#f4f1ea;text-align:center}
.esb-work-torn h3{display:grid;font-size:clamp(72px,11vw,160px);line-height:.8;letter-spacing:-.04em;text-transform:uppercase;font-weight:900}
.esb-work-torn h3 span{grid-area:1/1}
.esb-work-torn .wtn-a{clip-path:inset(0 50% 0 0)}
.esb-work-torn .wtn-b{clip-path:inset(0 0 0 50%)}
.esb-work-torn .wtn-t p,.esb-work-torn .wtn-t a{font-size:16px;text-decoration:none}
.esb-work-torn .wtn-t a{display:inline-flex;align-items:center;min-height:44px}
@supports (animation-timeline:view()){
  .esb-work-torn .wtn-l img,.esb-work-torn .wtn-a{animation:esb-wtn-up linear both;animation-timeline:--wtn}
  .esb-work-torn .wtn-r img,.esb-work-torn .wtn-b{animation:esb-wtn-dn linear both;animation-timeline:--wtn}
}
@keyframes esb-wtn-up{from{transform:translateY(20svh)}50%{transform:none}to{transform:translateY(-20svh)}}
@keyframes esb-wtn-dn{from{transform:translateY(-20svh)}50%{transform:none}to{transform:translateY(20svh)}}
@media (prefers-reduced-motion:reduce){.esb-work-torn *{animation:none!important}}
@media (max-width:640px){.esb-work-torn h3{font-size:12.5vw}}
`
  ),

  b(
    'work-filmstrip',
    'work',
    'Slide no meio com vizinhos aparecendo',
    'work-one-slide-two-neighbours',
    `
<h2 class="wfs-h esb-d">Projetos em destaque</h2>
${PROJ.slice(0, 2)
  .map(
    ([n, k, y], i) =>
      `<article class="wfs-p"><div class="wfs-strip">${[1, 2, 3, 4, 5].map((j) => IMG(`${n} ${j}`)).join('')}</div><div class="wfs-row"><p><b>${n}</b> <span class="esb-soft">${k}</span><a href="#">Ver projeto →</a></p><p>${i ? 'Menção honrosa' : 'Prêmio do Setor'}</p><p>${y}</p><p>Equipe de 4 pessoas</p></div></article>`
  )
  .join('')}`,
    `
.esb-work-filmstrip{padding:clamp(64px,10vh,120px) 0;overflow:clip}
.esb-work-filmstrip .wfs-h{margin:0 20px 96px;font-size:clamp(40px,4vw,60px)}
.esb-work-filmstrip .wfs-p+.wfs-p{margin-top:240px}
.esb-work-filmstrip .wfs-strip{display:flex;gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 13.5vw;scrollbar-width:none}
.esb-work-filmstrip .wfs-strip::-webkit-scrollbar{display:none}
.esb-work-filmstrip .wfs-strip img{flex:none;width:73vw;height:auto;aspect-ratio:1046/600;scroll-snap-align:center;border-radius:0}
.esb-work-filmstrip .wfs-row{display:grid;grid-template-columns:3fr 3fr 3fr 3fr;gap:20px;margin-top:26px;padding:0 20px;font-size:16px}
.esb-work-filmstrip .wfs-row a{display:block;margin-top:24px;text-decoration:none}
@media (max-width:640px){.esb-work-filmstrip .wfs-h{margin-bottom:40px}.esb-work-filmstrip .wfs-p+.wfs-p{margin-top:64px}.esb-work-filmstrip .wfs-strip{gap:10px;padding:0 11vw}.esb-work-filmstrip .wfs-strip img{width:78vw;aspect-ratio:4/5}.esb-work-filmstrip .wfs-row{grid-template-columns:1fr 1fr;gap:12px}}
`
  ),

  b(
    'work-index-picture',
    'work',
    'Índice pequeno e foto grande ao lado',
    'work-small-index-large-picture',
    `
<div class="wip-wrap"><div class="wip-stage">
  <div class="wip-left"><h2 class="esb-d">Coisas que<br>fizemos</h2><ul class="wip-idx">${PROJ.slice(0, 4).map(([n, k]) => `<li><span class="esb-d">${n}</span><small>${k}, foto</small></li>`).join('')}</ul></div>
  <div class="wip-pics">${PROJ.slice(0, 4).map(([n]) => IMG(n + ' em uso, num lugar real')).join('')}</div>
</div></div>`,
    `
.esb-work-index-picture{padding:0;overflow:clip}
.esb-work-index-picture .wip-wrap{height:400svh;view-timeline:--wip block}
.esb-work-index-picture .wip-stage{position:sticky;top:0;height:100svh;display:grid;grid-template-columns:38fr 62fr}
.esb-work-index-picture .wip-left{display:flex;flex-direction:column;justify-content:space-between;padding:40px 40px 32px 20px}
.esb-work-index-picture h2{font-size:clamp(64px,8.2vw,120px);line-height:.95;letter-spacing:-.04em}
.esb-work-index-picture .wip-idx li{display:flex;justify-content:space-between;align-items:center;gap:16px;height:44px;opacity:.4}
.esb-work-index-picture .wip-idx li:first-child{opacity:1}
.esb-work-index-picture .wip-idx span{font-size:28px}
.esb-work-index-picture .wip-idx small{font-size:16px;color:var(--esb-soft)}
.esb-work-index-picture .wip-pics{position:relative;overflow:hidden}
.esb-work-index-picture .wip-pics img{position:absolute;inset:0;border-radius:0}
@supports (animation-timeline:view()){
  .esb-work-index-picture .wip-idx li:first-child{opacity:.4}
  .esb-work-index-picture .wip-idx li{animation:esb-wip-row linear both;animation-timeline:--wip}
  .esb-work-index-picture .wip-idx li:first-child{animation-name:esb-wip-first}
  .esb-work-index-picture .wip-pics img:not(:first-child){animation:esb-wip-in linear both;animation-timeline:--wip}
${[0, 1, 2, 3].map((i) => `  .esb-work-index-picture .wip-idx li:nth-child(${i + 1}){animation-range:contain ${i * 25}% contain ${(i + 1) * 25}%}`).join('\n')}
${[1, 2, 3].map((i) => `  .esb-work-index-picture .wip-pics img:nth-child(${i + 1}){animation-range:contain ${i * 25 - 8}% contain ${i * 25}%}`).join('\n')}
}
@keyframes esb-wip-first{0%,90%{opacity:1}100%{opacity:.4}}
@keyframes esb-wip-row{0%,100%{opacity:.4}10%,90%{opacity:1}}
@keyframes esb-wip-in{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0)}}
@media (max-width:760px){.esb-work-index-picture .wip-wrap{height:auto}.esb-work-index-picture .wip-stage{position:static;height:auto;display:flex;flex-direction:column}.esb-work-index-picture .wip-left{display:contents}.esb-work-index-picture h2{order:0;padding:40px 20px 24px;font-size:14vw}.esb-work-index-picture .wip-pics{order:1;aspect-ratio:4/5}.esb-work-index-picture .wip-idx{order:2;padding:20px}.esb-work-index-picture .wip-idx li{opacity:1!important;animation:none!important}}
`
  ),
];
