import { b } from './base';

// Listas/agenda and Galeria shelves (taste-skill blueprints, MIT). No scripts: selection with
// :hover/:focus/:has and radios, motion with CSS keyframes or scroll timelines (static fallback).

const SR = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
const IMG = (label: string, cls = '', style = '') => `<img class="esb-ph${cls ? ' ' + cls : ''}" src="{{img:${label}}}" alt=""${style ? ` style="${style}"` : ''}>`;
const SCALLOP = (n: number) =>
  `radial-gradient(circle at 50% 0,transparent 9px,#000 10px) top/calc(100% / ${n}) 20px repeat-x,radial-gradient(circle at 50% 100%,transparent 9px,#000 10px) bottom/calc(100% / ${n}) 20px repeat-x,linear-gradient(#000,#000) 0 19px/100% calc(100% - 38px) no-repeat`;

export const LISTS = [
  b(
    'list-lineup',
    'list',
    'Programação numa tabela de um tamanho só',
    'list-lineup-one-size',
    `
${[
  ['Sábado, 14 de março', [['Abertura', 'Conversa', 'Sala 1', '09:00–09:30'], ['Oficina de cerâmica', 'Prática', 'Ateliê', '09:30–11:00'], ['INTERVALO', '', '', '11:00–11:20'], ['Mesa redonda', 'Debate', 'Sala 1', '11:20–12:30'], ['Almoço coletivo', 'Encontro', 'Pátio', '12:30–14:00']]],
  ['Domingo, 15 de março', [['Caminhada guiada', 'Passeio', 'Entrada', '08:00–09:30'], ['Oficina de pão', 'Prática', 'Cozinha', '10:00–12:00'], ['Encerramento', 'Conversa', 'Sala 1', '12:00–12:30']]],
]
  .map(
    ([day, rows]) =>
      `<h2 class="llu-day esb-d">${day}</h2><div class="llu-t">${(rows as string[][])
        .map((r) => `<p class="llu-r${r[0] === r[0].toUpperCase() ? ' llu-brk' : ''}"><span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span><span>${r[3]}</span></p>`)
        .join('')}</div>`
  )
  .join('')}`,
    `
.esb-list-lineup{overflow:clip;padding:0 24px 96px}
.esb-list-lineup .llu-day{position:sticky;top:0;z-index:1;padding:72px 0 20px;background:var(--esb-bg);color:var(--esb-accent);font-size:clamp(20px,2.1vw,30px);font-weight:400}
.esb-list-lineup .llu-t{font-size:clamp(20px,2.1vw,30px)}
.esb-list-lineup .llu-r{display:grid;grid-template-columns:33% 33% 1fr auto;line-height:1.5;font-variant-numeric:tabular-nums}
.esb-list-lineup .llu-r span:last-child{text-align:right}
.esb-list-lineup .llu-brk{color:var(--esb-soft);letter-spacing:.04em}
@media (max-width:640px){.esb-list-lineup{padding:0 20px 64px}.esb-list-lineup .llu-day{font-size:20px;padding-top:48px}.esb-list-lineup .llu-r{grid-template-columns:auto auto 1fr;gap:0 10px;margin-bottom:18px;font-size:14px;color:var(--esb-soft);line-height:1.4}.esb-list-lineup .llu-r span:first-child{grid-column:1/-1;font-size:22px;color:var(--esb-ink)}}
`
  ),

  b(
    'list-photo-menu',
    'list',
    'Cardápio com fotinha no lugar do marcador',
    'list-menu-photo-bullets',
    `
<nav class="lpm-jump"><a href="#lpm-{{uid}}-1">Salgados</a><a href="#lpm-{{uid}}-2">Doces</a></nav>
${[
  ['Salgados', ['Pão de queijo', 'Coxinha de frango', 'Empada de palmito', 'Quiche de alho-poró']],
  ['Doces', ['Bolo de fubá', 'Brigadeiro de colher', 'Torta de limão', 'Pudim de leite']],
]
  .map(
    ([cat, items], ci) =>
      `<div class="lpm-cat" id="lpm-{{uid}}-${ci + 1}"><h2 class="esb-d">${cat}<small>${(items as string[]).length} itens</small></h2><ul>${(items as string[])
        .map((n, i) => `<li>${IMG('item em fundo branco')}<div><p><b>${n}</b><span>R$ ${(8 + i * 3).toFixed(2).replace('.', ',')}</span></p><span class="lpm-d">Uma descrição curta de duas linhas: do que é feito e como é servido.</span>${i === 1 ? '<em>Contém glúten</em>' : ''}</div></li>`)
        .join('')}</ul></div>`
  )
  .join('')}`,
    `
.esb-list-photo-menu{display:flow-root;padding-bottom:96px;overflow:clip}
.esb-list-photo-menu .lpm-jump{display:none}
.esb-list-photo-menu .lpm-cat h2{display:flex;justify-content:space-between;align-items:baseline;margin:96px 0 40px;font-size:clamp(32px,3.4vw,50px);line-height:1}
.esb-list-photo-menu .lpm-cat h2 small{font-family:var(--esb-body);font-size:16px;font-weight:400}
.esb-list-photo-menu ul{display:grid;grid-template-columns:1fr 1fr;gap:36px 64px}
.esb-list-photo-menu li{display:grid;grid-template-columns:64px 1fr;gap:20px;align-items:start}
.esb-list-photo-menu li img{width:64px;height:64px;mix-blend-mode:multiply;border-radius:50%}
.esb-list-photo-menu li p{display:flex;justify-content:space-between;gap:12px;font-size:18px;font-variant-numeric:tabular-nums}
.esb-list-photo-menu .lpm-d{display:block;margin-top:4px;max-width:38ch;font-size:15px;color:var(--esb-soft)}
.esb-list-photo-menu em{display:block;margin-top:4px;font-style:normal;font-size:14px;color:var(--esb-accent)}
@media (max-width:640px){.esb-list-photo-menu .lpm-jump{position:sticky;top:0;z-index:1;display:flex;gap:20px;padding:12px 0;background:var(--esb-bg);font-weight:600}.esb-list-photo-menu .lpm-cat h2{font-size:8.5vw;margin:56px 0 28px}.esb-list-photo-menu ul{grid-template-columns:1fr}.esb-list-photo-menu li{grid-template-columns:52px 1fr;gap:14px}.esb-list-photo-menu li img{width:52px;height:52px}}
`
  ),

  b(
    'list-bars',
    'list',
    'Palavra gigante e barras que abrem',
    'list-giant-word-bar-rows',
    `
<div class="lbr-col">
  <h2 class="lbr-h esb-d">Menu</h2>
  ${['Cafés', 'Chás', 'Sucos', 'Salgados', 'Doces', 'Pratos do dia']
    .map((c, i) => `<details class="lbr-b"${i === 0 ? ' open' : ''}><summary>${c}<i></i></summary><ul><li><span>Item da categoria</span><span>R$ 8,00</span></li><li><span>Outro item</span><span>R$ 12,50</span></li><li><span>Mais um item</span><span>R$ 14,00</span></li></ul></details>`)
    .join('')}
</div>`,
    `
.esb-list-bars{padding-block:clamp(80px,14vh,140px)}
.esb-list-bars .lbr-col{width:min(100%,600px);margin:0 auto;container-type:inline-size}
.esb-list-bars .lbr-h{font-size:36cqw;line-height:.8;font-weight:900;text-transform:uppercase;letter-spacing:-.04em;margin-bottom:20px;white-space:nowrap}
.esb-list-bars .lbr-b{background:var(--esb-tone);border-radius:6px}
.esb-list-bars .lbr-b+.lbr-b{margin-top:6px}
.esb-list-bars summary{list-style:none;display:flex;justify-content:space-between;align-items:center;height:56px;padding:0 18px;font-size:16px;font-weight:500;cursor:pointer}
.esb-list-bars summary::-webkit-details-marker{display:none}
.esb-list-bars summary i{position:relative;width:14px;height:14px}
.esb-list-bars summary i::before,.esb-list-bars summary i::after{content:"";position:absolute;left:0;top:6px;width:14px;height:2px;background:currentColor;transition:rotate .2s}
.esb-list-bars summary i::after{rotate:90deg}
.esb-list-bars details[open] summary i::after{rotate:0deg}
.esb-list-bars .lbr-b ul{display:grid;gap:14px;padding:4px 20px 20px;font-size:16px}
.esb-list-bars .lbr-b li{display:flex;justify-content:space-between;font-variant-numeric:tabular-nums}
@media (max-width:640px){.esb-list-bars{padding-inline:16px}.esb-list-bars summary{height:54px}}
`
  ),

  b(
    'list-agenda',
    'list',
    'Agenda com abas de dia e faixas',
    'list-day-tabs-banded-agenda',
    `
<div class="lag-top"><h2 class="esb-d"><span class="esb-soft">Programação</span><br>da semana</h2><a class="esb-btn" href="#comecar">{{cta}}</a></div>
<div class="lag-grid">
  <div class="lag-tabs" role="radiogroup" aria-label="Dia">${['Seg|10 mar', 'Ter|11 mar', 'Qua|12 mar', 'Qui|13 mar']
    .map((d, i) => {
      const [w, dt] = d.split('|');
      return `<label><input type="radio" name="lag-{{uid}}"${i === 0 ? ' checked' : ''}><b>${w}</b><small>${dt}</small></label>`;
    })
    .join('')}</div>
  <div class="lag-days">${[0, 1, 2, 3]
    .map(
      (d) =>
        `<div class="lag-day">${['08:00|Abertura do dia', '09:30|Oficina prática', '11:00|Conversa aberta', '14:00|Estudo de caso', '16:00|Encerramento']
          .map((s, i) => {
            const [t, title] = s.split('|');
            return `<div class="lag-band"><span class="lag-t">${t}</span><div class="lag-ti"><b>${title}${d ? ' ' + (d + 1) : ''}</b><small>Uma nota curta sobre esta sessão</small></div><div class="lag-who"><span>Ana e Bruno</span><i>AS</i><i>BL</i>${i % 2 ? '<i>CD</i>' : ''}</div></div>`;
          })
          .join('')}</div>`
    )
    .join('')}</div>
</div>`,
    `
.esb-list-agenda{padding-block:clamp(80px,14vh,140px)}
.esb-list-agenda .lag-top{display:flex;justify-content:space-between;align-items:flex-end;gap:24px}
.esb-list-agenda h2{font-size:clamp(36px,4vw,60px);line-height:1}
.esb-list-agenda .lag-grid{display:grid;grid-template-columns:150px 1fr;gap:40px;margin-top:56px;align-items:start}
.esb-list-agenda .lag-tabs{display:grid;gap:6px}
.esb-list-agenda .lag-tabs label{display:grid;align-content:center;height:64px;padding:0 16px;border-radius:8px;background:var(--esb-tone);cursor:pointer}
.esb-list-agenda .lag-tabs input{${SR}}
.esb-list-agenda .lag-tabs b{font-size:16px}
.esb-list-agenda .lag-tabs small{font-size:13px;opacity:.7}
.esb-list-agenda .lag-tabs label:has(input:checked){background:var(--esb-ink);color:var(--esb-bg)}
.esb-list-agenda .lag-tabs label:has(input:focus-visible){outline:2px solid var(--esb-accent);outline-offset:2px}
.esb-list-agenda .lag-day{display:none;gap:4px}
${[1, 2, 3, 4].map((n) => `.esb-list-agenda .lag-grid:has(.lag-tabs label:nth-child(${n}) input:checked) .lag-day:nth-child(${n}){display:grid}`).join('\n')}
.esb-list-agenda .lag-band{display:grid;grid-template-columns:22% 1fr auto;align-items:center;min-height:76px;padding:0 20px;border-radius:8px;background:var(--esb-tone)}
.esb-list-agenda .lag-band:nth-child(even){background:var(--esb-tone2)}
.esb-list-agenda .lag-t{font-size:20px;font-variant-numeric:tabular-nums}
.esb-list-agenda .lag-ti{display:grid}
.esb-list-agenda .lag-ti b{font-size:18px;font-weight:500}
.esb-list-agenda .lag-ti small{font-size:13px;color:var(--esb-soft)}
.esb-list-agenda .lag-who{display:flex;align-items:center;font-size:14px}
.esb-list-agenda .lag-who span{margin-right:12px}
.esb-list-agenda .lag-who i{display:grid;place-items:center;width:32px;height:32px;margin-left:-8px;border-radius:50%;border:2px solid var(--esb-bg);background:var(--esb-accent);color:var(--esb-accent-ink);font-style:normal;font-size:11px;font-weight:700}
@media (max-width:760px){.esb-list-agenda .lag-top{flex-direction:column;align-items:stretch}.esb-list-agenda .lag-grid{grid-template-columns:1fr;gap:16px}.esb-list-agenda .lag-tabs{position:sticky;top:0;z-index:1;grid-template-columns:repeat(4,1fr);padding:8px 0;background:var(--esb-bg)}.esb-list-agenda .lag-tabs label{height:56px;padding:0 10px}.esb-list-agenda .lag-band{position:relative;grid-template-columns:1fr;gap:6px;padding:16px}.esb-list-agenda .lag-who{position:absolute;top:16px;right:16px}.esb-list-agenda .lag-who span{display:none}}
`
  ),

  b(
    'list-poster',
    'list',
    'Lista em letras de cartaz',
    'list-poster-lines',
    `
<ul class="lps-list">${[
      ['Cortes', 'a partir de R$ 60'],
      ['Coloração', 'a partir de R$ 180'],
      ['Escova', 'R$ 70'],
      ['Tratamentos', 'a partir de R$ 90'],
      ['Noivas', 'sob consulta'],
    ]
      .map(([t, d]) => `<li><span class="esb-d">${t}</span><small>${d}</small></li>`)
      .join('')}</ul>`,
    `
.esb-list-poster{padding:80px 20px;background:var(--esb-tone)}
.esb-list-poster li{display:flex;justify-content:space-between;align-items:baseline;gap:24px;transition:color .2s}
.esb-list-poster li:hover{color:var(--esb-accent)}
.esb-list-poster li span{font-size:clamp(56px,10vw,150px);line-height:.92;font-weight:800;letter-spacing:-.04em;text-transform:uppercase;white-space:nowrap}
.esb-list-poster li small{font-size:clamp(16px,1.4vw,20px);font-variant-numeric:tabular-nums;white-space:nowrap}
@media (max-width:640px){.esb-list-poster{padding:56px 16px}.esb-list-poster li{display:block;margin-bottom:22px}.esb-list-poster li span{display:block;font-size:12vw}.esb-list-poster li small{display:block;margin-top:6px;font-size:15px}}
`
  ),

  b(
    'list-sticky-photo',
    'list',
    'Foto parada e lista que acende',
    'list-sticky-photo-active-list',
    `
<div class="lsp-grid">
  <div class="lsp-ph">${[1, 2, 3, 4, 5, 6].map((i) => IMG('serviço ' + i)).join('')}</div>
  <div class="lsp-col">
    <h2 class="esb-d">Nossos tratamentos</h2>
    <ul class="lsp-list">${['Massagem relaxante|60 min', 'Drenagem|50 min', 'Limpeza de pele|75 min', 'Pedras quentes|80 min', 'Reflexologia|40 min', 'Dia de spa|4 h']
      .map((r) => {
        const [n, v] = r.split('|');
        return `<li tabindex="0"><p><span>${n}</span><small>${v}</small></p><span class="lsp-d">Três linhas curtas sobre este tratamento: para quem é, como funciona e como a pessoa sai depois.</span></li>`;
      })
      .join('')}</ul>
  </div>
</div>`,
    `
.esb-list-sticky-photo{overflow:clip;padding-block:clamp(80px,14vh,140px)}
.esb-list-sticky-photo .lsp-grid{display:grid;grid-template-columns:5fr 1fr 5fr 1fr;align-items:start}
.esb-list-sticky-photo .lsp-ph{position:sticky;top:12vh;display:grid;width:34vw;max-width:100%}
.esb-list-sticky-photo .lsp-ph img{grid-area:1/1;aspect-ratio:4/5;height:auto;opacity:0;transition:opacity .3s}
.esb-list-sticky-photo .lsp-col{grid-column:3}
.esb-list-sticky-photo h2{font-size:clamp(30px,3.4vw,48px);line-height:1;margin-bottom:48px}
.esb-list-sticky-photo li{opacity:.4;outline:none;cursor:default;transition:opacity .2s}
.esb-list-sticky-photo li p{display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:58px;font-size:clamp(20px,1.6vw,24px)}
.esb-list-sticky-photo li small{font-size:15px;color:var(--esb-soft)}
.esb-list-sticky-photo .lsp-d{display:none;max-width:34ch;padding-bottom:16px;font-size:15px}
.esb-list-sticky-photo li:is(:hover,:focus),.esb-list-sticky-photo .lsp-list:not(:hover):not(:focus-within) li:first-child{opacity:1}
.esb-list-sticky-photo li:is(:hover,:focus) .lsp-d,.esb-list-sticky-photo .lsp-list:not(:hover):not(:focus-within) li:first-child .lsp-d{display:block}
.esb-list-sticky-photo .lsp-grid:not(:has(.lsp-list li:is(:hover,:focus))) .lsp-ph img:first-child{opacity:1}
${[1, 2, 3, 4, 5, 6].map((n) => `.esb-list-sticky-photo .lsp-grid:has(.lsp-list li:nth-child(${n}):is(:hover,:focus)) .lsp-ph img:nth-child(${n}){opacity:1}`).join('\n')}
@media (max-width:760px){.esb-list-sticky-photo .lsp-grid{display:block}.esb-list-sticky-photo .lsp-ph{z-index:1;top:0;width:auto;height:38svh;margin:0 calc(-1 * clamp(20px,4vw,48px)) 32px;overflow:hidden}.esb-list-sticky-photo .lsp-ph img{aspect-ratio:auto;height:38svh}.esb-list-sticky-photo li p{min-height:56px}}
`
  ),

  b(
    'list-two-ends',
    'list',
    'Lista estreita com duas pontas',
    'list-two-ended-rows',
    `
<div class="lte-col">
  <h2>Quem passou por aqui</h2>
  ${[
    ['Clientes', ['Padaria do Bairro|2025', 'Studio Norte|2025', 'Clínica Mar|2024', 'Café Prado|2024', 'Loja Terra|2023']],
    ['Parceiros', ['Grupo Lima|desde 2022', 'Rede Vida|desde 2021', 'Escola Viva|desde 2020']],
  ]
    .map(
      ([g, rows]) =>
        `<p class="lte-g esb-soft">${g}</p><ul>${(rows as string[])
          .map((r, i) => {
            const [n, v] = r.split('|');
            return `<li><span><i style="background:${['var(--esb-accent)', 'var(--esb-ink)', 'var(--esb-deep)', 'var(--esb-tone2)'][i % 4]}"></i>${n}</span><small>${v}</small></li>`;
          })
          .join('')}</ul>`
    )
    .join('')}
</div>`,
    `
.esb-list-two-ends{padding-block:clamp(80px,14vh,140px)}
.esb-list-two-ends .lte-col{width:min(100%,520px);margin-left:22%}
.esb-list-two-ends h2{font-size:clamp(24px,2vw,28px);font-weight:500;margin-bottom:32px}
.esb-list-two-ends .lte-g{font-size:16px;margin:40px 0 6px}
.esb-list-two-ends .lte-g:first-of-type{margin-top:0}
.esb-list-two-ends li{display:flex;justify-content:space-between;align-items:baseline;gap:16px;min-height:36px;padding-top:8px;font-size:16px}
.esb-list-two-ends li span{display:flex;align-items:center;gap:8px}
.esb-list-two-ends li i{width:16px;height:16px;border-radius:50%;flex:none}
.esb-list-two-ends li small{font-size:13px;color:var(--esb-soft);font-variant-numeric:tabular-nums;white-space:nowrap}
@media (max-width:640px){.esb-list-two-ends .lte-col{margin-left:0}.esb-list-two-ends li{min-height:44px}.esb-list-two-ends .lte-g{margin-top:32px}}
`
  ),

  b(
    'list-menu-sheet',
    'list',
    'Cardápio impresso numa folha',
    'list-printed-menu-sheet',
    `
<div class="lms-sheet">
  <h2 class="esb-d">{{brand}}</h2>
  <p class="lms-note esb-soft">Cozinha de estação, feita no dia</p>
  ${[
    ['Entradas', ['Pão da casa com manteiga|18', 'Salada de folhas e figo|32', 'Caldo de mandioquinha|28']],
    ['Pratos', ['Peixe do dia com purê|64', 'Risoto de cogumelos|58', 'Frango assado com ervas|52']],
    ['Sobremesas', ['Pudim de tapioca|22', 'Bolo de laranja|18']],
  ]
    .map(
      ([g, items]) =>
        `<div class="lms-g"><h3>${g}</h3>${(items as string[])
          .map((r) => {
            const [n, p] = r.split('|');
            return `<div class="lms-i"><p><span>${n}</span><span>${p}</span></p><small class="esb-soft">Uma linha sobre o prato.</small></div>`;
          })
          .join('')}</div>`
    )
    .join('')}
  <p class="lms-hours">Terça a sábado, 12h às 15h e 19h às 23h<br>Domingo, 12h às 16h</p>
</div>`,
    `
.esb-list-menu-sheet{background:var(--esb-accent);padding-block:96px}
.esb-list-menu-sheet .lms-sheet{width:min(100%,640px);margin:0 auto;padding:64px;text-align:center;background:var(--esb-bg);color:var(--esb-ink);-webkit-mask:${SCALLOP(16)};mask:${SCALLOP(16)}}
.esb-list-menu-sheet h2{font-size:clamp(32px,3.2vw,48px);line-height:1}
.esb-list-menu-sheet .lms-note{margin-top:8px;font-size:15px}
.esb-list-menu-sheet .lms-g{width:min(100%,420px);margin:56px auto 0}
.esb-list-menu-sheet h3{font-size:22px;font-weight:500;margin-bottom:20px}
.esb-list-menu-sheet .lms-i{text-align:left}
.esb-list-menu-sheet .lms-i+.lms-i{margin-top:16px}
.esb-list-menu-sheet .lms-i p{display:flex;justify-content:space-between;gap:16px;font-size:17px;font-variant-numeric:tabular-nums}
.esb-list-menu-sheet .lms-i small{font-size:14px}
.esb-list-menu-sheet .lms-hours{margin-top:56px;font-size:15px}
@media (max-width:640px){.esb-list-menu-sheet{padding:48px 10px}.esb-list-menu-sheet .lms-sheet{padding:48px 28px}.esb-list-menu-sheet h3{font-size:20px}.esb-list-menu-sheet .lms-i p{font-size:16px}}
`
  ),

  b(
    'list-table-right',
    'list',
    'Título largo e tabela empurrada à direita',
    'list-statement-table-pushed-right',
    `
<h2 class="ltr-h esb-d"><span>Onde e quando</span><br>você encontra a gente</h2>
<div class="ltr-grid">
  ${IMG('foto 4:5', 'ltr-ph')}
  <p class="ltr-w esb-soft">Endereços</p>
  <div class="ltr-t">${[
    ['Loja', 'Centro', 'Rua Exemplo, 123'],
    ['Loja', 'Zona Sul', 'Av. Modelo, 456'],
    ['Ateliê', 'Vila Nova', 'Rua Teste, 78'],
    ['Seg a sex', 'Todas as lojas', '9h às 19h'],
    ['Sábado', 'Todas as lojas', '9h às 14h'],
    ['Domingo', 'Só o Centro', '10h às 14h'],
    ['Online', 'WhatsApp', '(11) 90000-0000'],
  ]
    .map(([k, p, v], i) => `<p class="ltr-r${i === 3 || i === 6 ? ' ltr-g' : ''}"><span class="esb-soft">${k}</span><span>${p}</span><a href="#">${v} →</a></p>`)
    .join('')}</div>
</div>`,
    `
.esb-list-table-right{padding-block:clamp(80px,14vh,140px)}
.esb-list-table-right .ltr-h{font-size:clamp(40px,4.5vw,68px);line-height:.98;letter-spacing:-.03em}
.esb-list-table-right .ltr-h span{padding-left:3vw}
.esb-list-table-right .ltr-grid{display:grid;grid-template-columns:4fr 2fr 1fr 5fr;margin-top:96px;align-items:end}
.esb-list-table-right .ltr-ph{width:22vw;aspect-ratio:4/5;height:auto}
.esb-list-table-right .ltr-w{grid-column:3;align-self:start;font-size:14px}
.esb-list-table-right .ltr-t{grid-column:4;display:grid;gap:26px;font-size:16px}
.esb-list-table-right .ltr-r{display:grid;grid-template-columns:30% 1fr auto;gap:12px}
.esb-list-table-right .ltr-g{margin-top:18px}
.esb-list-table-right .ltr-r a{text-decoration:none;text-align:right}
.esb-list-table-right .ltr-r a:hover{color:var(--esb-accent)}
@media (max-width:760px){.esb-list-table-right .ltr-h{font-size:9.5vw}.esb-list-table-right .ltr-h span{padding:0}.esb-list-table-right .ltr-grid{display:flex;flex-direction:column;align-items:stretch;margin-top:48px}.esb-list-table-right .ltr-w{display:none}.esb-list-table-right .ltr-t{order:1;gap:20px}.esb-list-table-right .ltr-r{grid-template-columns:1fr auto}.esb-list-table-right .ltr-r span:first-child{grid-column:1}.esb-list-table-right .ltr-r span:nth-child(2){grid-column:1;grid-row:2}.esb-list-table-right .ltr-r a{grid-row:1;grid-column:2}.esb-list-table-right .ltr-ph{order:2;width:60%;margin:40px 0 0 auto}}
`
  ),

  b(
    'list-object-schedule',
    'list',
    'Agenda com o objeto descendo junto',
    'list-object-rides-the-schedule',
    `
<div class="los-wrap">
  <h2 class="los-h esb-d"><span>Calendário</span><span class="los-gap"></span><span>{{year}}</span></h2>
  <div class="los-rail" aria-hidden="true"><div class="los-obj">${IMG('objeto visto de cima, fundo liso')}</div></div>
  <ol class="los-rows">${[
      ['Abertura da temporada', '15 mar · Sua cidade'],
      ['Etapa regional', '12 abr · Cidade vizinha'],
      ['Festival de outono', '03 mai · Centro'],
      ['Corrida noturna', '21 jun · Orla'],
      ['Etapa estadual', '19 jul · Capital'],
      ['Encontro de equipes', '23 ago · Sede'],
      ['Desafio da serra', '27 set · Serra'],
      ['Final da temporada', '08 nov · Sua cidade'],
    ]
      .map(([n, d], i) => `<li class="${i === 2 ? 'los-next' : ''}"><div><b class="esb-d">${n}</b><small>Uma nota curta sobre o evento.</small></div><span>${d}</span></li>`)
      .join('')}</ol>
</div>`,
    `
.esb-list-object-schedule{background:#141414;color:#f2f0ec;--esb-soft:#9a978f;padding:80px 0 120px;overflow:clip}
.esb-list-object-schedule .los-wrap{position:relative}
.esb-list-object-schedule .los-h{display:grid;grid-template-columns:1fr 22vw 1fr;align-items:center;padding:0 clamp(20px,4vw,48px);font-size:clamp(40px,3.6vw,56px);text-transform:uppercase;letter-spacing:.02em;font-stretch:condensed}
.esb-list-object-schedule .los-h span:first-child{text-align:right}.esb-list-object-schedule .los-gap{width:22vw;height:min(64svh,520px)}
.esb-list-object-schedule .los-rail{position:absolute;top:0;bottom:0;left:50%;width:22vw;translate:-50% 0;z-index:2;pointer-events:none}
.esb-list-object-schedule .los-obj{position:sticky;top:8svh;height:min(64svh,520px)}
.esb-list-object-schedule .los-obj img{height:100%;object-fit:contain;background:transparent}
.esb-list-object-schedule .los-rows{margin-top:24px}
.esb-list-object-schedule .los-rows li{display:grid;grid-template-columns:1fr auto;align-items:end;min-height:84px;padding:12px clamp(20px,4vw,48px)}
.esb-list-object-schedule .los-rows li:nth-child(even){background:#1f1f1f}
.esb-list-object-schedule .los-rows li.los-next{background:var(--esb-accent);color:var(--esb-accent-ink);--esb-soft:currentColor}
.esb-list-object-schedule .los-rows b{display:block;font-size:26px;text-transform:uppercase;line-height:1.1;font-stretch:condensed}
.esb-list-object-schedule .los-rows small{font-size:16px;color:var(--esb-soft)}
.esb-list-object-schedule .los-rows span{font-size:16px;text-align:right}
@media (max-width:760px){.esb-list-object-schedule .los-rail{display:none}.esb-list-object-schedule .los-gap{display:none}.esb-list-object-schedule .los-h{gap:.3em}.esb-list-object-schedule .los-h{display:flex;justify-content:center;flex-wrap:wrap}.esb-list-object-schedule .los-rows li{grid-template-columns:1fr;padding:14px 20px}.esb-list-object-schedule .los-rows b{font-size:22px}.esb-list-object-schedule .los-rows span{text-align:left;margin-top:4px}}
`
  ),

  b(
    'list-spines',
    'list',
    'Cartões que viram lombadas de livro',
    'list-cards-fold-into-spines',
    `
<h2 class="lsn-h esb-d">Do nosso caderno</h2>
<div class="lsn-deck" role="radiogroup" aria-label="Textos">${[
      'Como escolhemos cada fornecedor',
      'O que aprendemos no primeiro ano',
      'Por que a gente não faz entrega no domingo',
      'Um dia inteiro na oficina',
      'Cinco erros que não repetimos',
    ]
      .map((t, i) => `<label class="lsn-c"><input type="radio" name="lsn-{{uid}}"${i === 4 ? ' checked' : ''}><h3 class="esb-d">${t}</h3><p>Duas linhas de resumo do texto, para a pessoa saber se quer ler o resto agora.</p><span class="lsn-foot"><small>${12 - i * 2} de março</small><a href="#">Ler →</a></span></label>`)
      .join('')}</div>
<p class="lsn-more">5 textos · <a href="#">Ver todos</a></p>`,
    `
.esb-list-spines{padding-block:120px 80px}
.esb-list-spines .lsn-h{font-size:clamp(40px,4.2vw,64px);line-height:1;margin-bottom:40px}
.esb-list-spines .lsn-deck{display:flex;height:360px;overflow:hidden}
.esb-list-spines .lsn-c{position:relative;flex:0 0 120px;min-width:0;display:flex;flex-direction:column;padding:32px;overflow:hidden;cursor:pointer;transition:flex-basis .45s cubic-bezier(.22,1,.36,1);background:var(--esb-accent-soft)}
.esb-list-spines .lsn-c:nth-child(3n+2){background:color-mix(in srgb,var(--esb-accent) 35%,var(--esb-bg))}
.esb-list-spines .lsn-c:nth-child(3n){background:color-mix(in srgb,var(--esb-accent) 55%,var(--esb-bg))}
.esb-list-spines .lsn-c:has(input:checked){flex-basis:620px;cursor:default}
.esb-list-spines .lsn-c:has(input:focus-visible){outline:2px solid var(--esb-ink);outline-offset:-4px}
.esb-list-spines .lsn-c input{${SR}}
.esb-list-spines .lsn-c h3{width:556px;font-size:30px;line-height:1.1}
.esb-list-spines .lsn-c p{width:480px;margin-top:16px;font-size:16px;opacity:0;transition:opacity .2s}
.esb-list-spines .lsn-foot{width:556px;margin-top:auto;display:flex;justify-content:space-between;font-size:16px;opacity:0;transition:opacity .2s}
.esb-list-spines .lsn-c:has(input:checked) :is(p,.lsn-foot){opacity:1;transition-delay:.2s}
.esb-list-spines .lsn-more{margin-top:48px;font-size:17px}
@media (max-width:760px){.esb-list-spines .lsn-h{font-size:10vw}.esb-list-spines .lsn-deck{display:grid;gap:12px;height:auto}.esb-list-spines .lsn-c{padding:24px;cursor:default}.esb-list-spines .lsn-c h3,.esb-list-spines .lsn-c p,.esb-list-spines .lsn-foot{width:auto;opacity:1}.esb-list-spines .lsn-c h3{font-size:24px}.esb-list-spines .lsn-foot{margin-top:24px}}
`
  ),
];

export const GALLERY = [
  b(
    'gal-staggered',
    'gallery',
    'Fotos em pares desencontrados',
    'gallery-staggered-pairs',
    `
<div class="gst-grid">${[
      ['3/4', '1 / 5', 0],
      ['5/4', '7 / 13', 30],
      ['3/2', '6 / 12', 0],
      ['4/5', '2 / 5', 24],
      ['3/4', '9 / 13', 0],
      ['5/4', '1 / 7', 30],
    ]
      .map(([r, c, off], i) => `<figure style="grid-column:${c};aspect-ratio:auto;margin-top:${off}vh">${IMG('foto ' + (i + 1), '', `aspect-ratio:${r}`)}<figcaption>Legenda curta da foto ${i + 1}</figcaption></figure>`)
      .join('')}</div>`,
    `
.esb-gal-staggered{padding-block:clamp(80px,14vh,140px)}
.esb-gal-staggered .gst-grid{display:grid;grid-template-columns:repeat(12,1fr);column-gap:20px;row-gap:24vh;align-items:start}
.esb-gal-staggered figure{margin:0}
.esb-gal-staggered figure img{height:auto;border-radius:0}
.esb-gal-staggered figure:nth-child(odd){grid-row:span 1}
.esb-gal-staggered figcaption{margin-top:10px;font-size:13px;color:var(--esb-soft)}
@supports (animation-timeline:view()){.esb-gal-staggered figure img{animation:esb-gst linear both;animation-timeline:view();animation-range:entry 0% entry 60%}}
@keyframes esb-gst{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0)}}
@media (max-width:640px){.esb-gal-staggered .gst-grid{display:flex;flex-direction:column;gap:64px}.esb-gal-staggered figure{margin:0!important}.esb-gal-staggered figure:nth-child(4n+1){width:70%}.esb-gal-staggered figure:nth-child(4n+2){width:84%;align-self:flex-end}.esb-gal-staggered figure:nth-child(4n+3){width:56%}.esb-gal-staggered figure:nth-child(4n){width:calc(100% + 2 * clamp(20px,4vw,48px));margin-inline:calc(-1 * clamp(20px,4vw,48px))!important}}
`
  ),

  b(
    'gal-drag-row',
    'gallery',
    'Fileira de fotos que arrasta',
    'gallery-drag-row-mixed-modules',
    `
<div class="gdr-top"><h2 class="esb-d">Por dentro</h2><span class="esb-soft">9 fotos</span></div>
<div class="gdr-row">
  <div class="gdr-m gdr-tall">${IMG('foto 1')}</div>
  <div class="gdr-m gdr-pair">${IMG('foto 2')}${IMG('foto 3')}</div>
  <div class="gdr-m gdr-wide">${IMG('foto 4')}</div>
  <div class="gdr-m gdr-pair">${IMG('foto 5')}${IMG('foto 6')}</div>
  <div class="gdr-m gdr-tall">${IMG('foto 7')}</div>
  <div class="gdr-m gdr-wide">${IMG('foto 8')}</div>
  <div class="gdr-m gdr-tall">${IMG('foto 9')}</div>
</div>`,
    `
.esb-gal-drag-row{padding:clamp(64px,10vh,120px) 0}
.esb-gal-drag-row .gdr-top{display:flex;justify-content:space-between;align-items:baseline;padding:0 clamp(20px,4vw,48px) 0 6vw;margin-bottom:32px}
.esb-gal-drag-row h2{font-size:clamp(28px,2.6vw,36px)}
.esb-gal-drag-row .gdr-row{display:flex;gap:12px;height:68svh;padding-left:6vw;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none}
.esb-gal-drag-row .gdr-row::-webkit-scrollbar{display:none}
.esb-gal-drag-row .gdr-m{flex:none;height:100%;scroll-snap-align:start}
.esb-gal-drag-row .gdr-tall{aspect-ratio:3/4}
.esb-gal-drag-row .gdr-wide{aspect-ratio:16/10}
.esb-gal-drag-row .gdr-pair{display:grid;grid-template-rows:1fr 1fr;gap:12px;aspect-ratio:3/4.4}
.esb-gal-drag-row .gdr-m img{border-radius:0}
@media (max-width:640px){.esb-gal-drag-row .gdr-top{padding:0 20px}.esb-gal-drag-row .gdr-row{height:62svh;gap:8px;padding-left:20px;scroll-snap-type:x mandatory}.esb-gal-drag-row .gdr-tall{aspect-ratio:auto;width:72vw}.esb-gal-drag-row .gdr-pair{aspect-ratio:auto;width:64vw;gap:8px}.esb-gal-drag-row .gdr-wide{aspect-ratio:auto;width:88vw;height:60%;align-self:center}}
`
  ),

  b(
    'gal-curtain',
    'gallery',
    'Fotos de tela cheia que cobrem uma à outra',
    'gallery-full-bleed-sequence',
    `
<p class="gcu-note">Um parágrafo pequeno que entra por cima da primeira foto: onde as fotos foram feitas, quando e por quem. Ele ajuda a ligar esta seção com a de cima.</p>
<div class="gcu-wrap">${[1, 2, 3].map((i) => `<figure class="gcu-f">${IMG('foto de tela cheia ' + i)}<figcaption>Legenda da foto ${i}, em uma linha</figcaption></figure>`).join('')}</div>`,
    `
.esb-gal-curtain{padding:0;overflow:clip}
.esb-gal-curtain .gcu-note{position:relative;z-index:4;width:220px;margin:0 0 -4.6em 58%;padding-top:80px;font-size:14px;line-height:1.15;color:#fff;mix-blend-mode:difference}
.esb-gal-curtain .gcu-f{position:sticky;top:0;height:100svh;margin:0}
.esb-gal-curtain .gcu-f::after{content:"";position:absolute;inset:auto 0 0;height:120px;background:linear-gradient(transparent,rgba(0,0,0,.5))}
.esb-gal-curtain .gcu-f img{border-radius:0}
.esb-gal-curtain figcaption{position:absolute;z-index:1;left:clamp(20px,4vw,48px);bottom:28px;font-size:15px;color:#fff}
@media (max-width:640px){.esb-gal-curtain .gcu-note{width:60%;margin-left:20px;margin-bottom:-3.5em}.esb-gal-curtain .gcu-f{height:88svh}.esb-gal-curtain figcaption{font-size:14px;left:20px}}
`
  ),

  b(
    'gal-small-frames',
    'gallery',
    'Molduras pequenas com muito espaço',
    'gallery-small-frames-wide-space',
    `
<div class="gsf-wrap"><p class="gsf-t"><span class="esb-d">Pequenos momentos</span> <small class="esb-soft">14 fotos</small></p><div class="gsf-row">${Array.from({ length: 14 }, (_, i) => IMG('foto ' + (i + 1))).join('')}</div></div>`,
    `
.esb-gal-small-frames{height:100svh;min-height:560px;display:grid;align-items:center;padding:0}
.esb-gal-small-frames .gsf-wrap{position:relative}
.esb-gal-small-frames .gsf-t{position:absolute;z-index:1;left:5vw;top:-12px;transform:translateY(-60%);font-size:clamp(20px,1.6vw,24px)}
.esb-gal-small-frames .gsf-t small{font-size:15px}
.esb-gal-small-frames .gsf-row{display:flex;gap:5vw;padding:24px 5vw;overflow-x:auto;scrollbar-width:none}
.esb-gal-small-frames .gsf-row::-webkit-scrollbar{display:none}
.esb-gal-small-frames .gsf-row img{flex:none;width:11vw;height:24svh;border-radius:0;transition:transform .25s}
.esb-gal-small-frames .gsf-row img:hover{transform:scale(1.1)}
@media (max-width:640px){.esb-gal-small-frames{height:80svh}.esb-gal-small-frames .gsf-t{position:static;transform:none;margin:0 20px 20px}.esb-gal-small-frames .gsf-row{scroll-snap-type:x mandatory;padding:0 20px}.esb-gal-small-frames .gsf-row img{width:34vw;height:auto;aspect-ratio:2/3;scroll-snap-align:start}}
`
  ),

  b(
    'gal-prints',
    'gallery',
    'Fotos impressas por cima do título',
    'gallery-prints-over-headline',
    `
<h2 class="gpr-h esb-d">Dias<br>bons</h2>
${IMG('retrato 1', 'gpr-p gpr-1')}${IMG('retrato 2', 'gpr-p gpr-2')}${IMG('foto pequena', 'gpr-p gpr-3')}
<p class="gpr-s">Uma frase simples sobre de onde vêm estas fotos.</p>`,
    `
.esb-gal-prints{height:100svh;min-height:640px;display:grid;place-items:center;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-gal-prints .gpr-h{text-align:center;font-size:clamp(120px,14vw,210px);line-height:.85;font-weight:900;text-transform:uppercase;letter-spacing:-.04em}
.esb-gal-prints .gpr-p{position:absolute;z-index:1;width:26vw;aspect-ratio:3/4;height:auto;border:8px solid #fff;border-radius:0;box-shadow:0 12px 30px rgba(0,0,0,.18);transition:rotate .2s,z-index 0s}
.esb-gal-prints .gpr-1{left:calc(50% - 22vw);top:50%;translate:0 -50%;rotate:-8deg}
.esb-gal-prints .gpr-2{left:calc(50% - 5vw);top:50%;translate:0 -44%;rotate:6deg}
.esb-gal-prints .gpr-3{width:16vw;right:6vw;bottom:-6vw;rotate:-3deg}
.esb-gal-prints .gpr-p:hover{z-index:3;rotate:0deg}
.esb-gal-prints .gpr-s{position:absolute;left:24px;bottom:24px;font-size:16px}
@media (max-width:640px){.esb-gal-prints{height:78svh;min-height:0}.esb-gal-prints .gpr-h{font-size:30vw}.esb-gal-prints .gpr-p{width:52vw}.esb-gal-prints .gpr-1{left:4vw;rotate:-6deg}.esb-gal-prints .gpr-2{left:auto;right:4vw;rotate:5deg}.esb-gal-prints .gpr-3{display:none}.esb-gal-prints .gpr-s{font-size:15px}}
`
  ),

  b(
    'gal-masonry',
    'gallery',
    'Mural denso de fotos',
    'gallery-dense-masonry-sheet',
    `
<p class="gms-s">Três linhas curtas sobre o que está nesta parede de imagens e por que ela existe.</p>
<figure class="gms-feat">${IMG('destaque')}<figcaption>Destaque, foto</figcaption></figure>
<div class="gms-cols">${Array.from({ length: 20 }, (_, i) => {
      const r = ['1/1', '3/4', '4/3', '2/3', '1/1', '3/2', '4/5'][i % 7];
      return `<figure>${IMG('imagem ' + (i + 1), '', `aspect-ratio:${r}`)}<figcaption>Nome ${i + 1}, ${['foto', 'cartaz', 'detalhe', 'textura'][i % 4]}</figcaption></figure>`;
    }).join('')}</div>`,
    `
.esb-gal-masonry{padding:clamp(80px,12vh,120px) 12px}
.esb-gal-masonry .gms-s{width:30ch;margin:0 0 64px 66%;font-size:22px;line-height:1.25}
.esb-gal-masonry figure{margin:0 0 14px;break-inside:avoid}
.esb-gal-masonry figure img{height:auto;border-radius:0}
.esb-gal-masonry figcaption{margin-top:6px;font-size:12px;color:var(--esb-soft)}
.esb-gal-masonry .gms-feat{width:calc(2 * (100% - 20px) / 6 + 4px)}
.esb-gal-masonry .gms-feat img{aspect-ratio:280/160}
.esb-gal-masonry .gms-cols{columns:6;column-gap:4px}
@media (max-width:640px){.esb-gal-masonry{padding:64px 10px}.esb-gal-masonry .gms-s{width:auto;margin:0 0 32px;font-size:19px}.esb-gal-masonry .gms-feat{width:100%}.esb-gal-masonry .gms-cols{columns:3}}
`
  ),

  b(
    'gal-word-tiles',
    'gallery',
    'Parede de blocos com palavras',
    'gallery-wall-of-word-tiles',
    `
<div class="gwt-grid">${[
      ['Feito', 'à mão'],
      ['24h', 'de fermentação'],
      ['IMG', 'o forno'],
      ['3', 'gerações'],
      ['Sal', 'e farinha'],
      ['◐', 'meia lua'],
      ['IMG', 'a massa'],
      ['7h', 'abre cedo'],
      ['Pão', 'todo dia'],
      ['IMG', 'a vitrine'],
      ['12', 'receitas'],
      ['♥', 'do bairro'],
    ]
      .map(([w, c], i) => `<figure class="gwt-c">${w === 'IMG' ? IMG(c) : `<span class="esb-d">${w}</span>`}<figcaption>${i === 0 ? '<h2 style="font:inherit;display:inline">' + c + '</h2>' : c}</figcaption></figure>`)
      .join('')}</div>`,
    `
.esb-gal-word-tiles{padding:8px}
.esb-gal-word-tiles .gwt-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.esb-gal-word-tiles .gwt-c{position:relative;margin:0;aspect-ratio:1;display:grid;place-items:center;overflow:hidden;border-radius:min(var(--esb-radius),6px)}
.esb-gal-word-tiles .gwt-c:nth-child(4n+1){background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-gal-word-tiles .gwt-c:nth-child(4n+2){background:var(--esb-ink);color:var(--esb-bg)}
.esb-gal-word-tiles .gwt-c:nth-child(4n+3){background:var(--esb-tone2)}
.esb-gal-word-tiles .gwt-c:nth-child(4n){background:var(--esb-accent-soft)}
.esb-gal-word-tiles .gwt-c span{font-size:clamp(56px,9vw,150px);line-height:1;font-weight:800;letter-spacing:-.04em}
.esb-gal-word-tiles .gwt-c img{position:absolute;inset:0;border-radius:0;filter:grayscale(1)}
.esb-gal-word-tiles figcaption{position:absolute;left:0;right:0;bottom:18px;text-align:center;font-size:14px}
.esb-gal-word-tiles .gwt-c:has(img) figcaption{color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.5)}
@media (max-width:640px){.esb-gal-word-tiles{padding:6px}.esb-gal-word-tiles .gwt-grid{grid-template-columns:1fr 1fr;gap:6px}.esb-gal-word-tiles .gwt-c span{font-size:22vw}.esb-gal-word-tiles figcaption{font-size:13px}}
`
  ),

  b(
    'gal-one-frame',
    'gallery',
    'Uma moldura só, as fotos se revezam',
    'gallery-one-frame-changing',
    `
<div class="gof-wrap"><div class="gof-frame">${[1, 2, 3, 4, 5].map((i) => IMG('foto ' + i + ', mesmo enquadramento', '', `animation-delay:${(i - 1) * 3 - 1}s`)).join('')}</div>
<p class="gof-cap">${[1, 2, 3, 4, 5].map((i) => `<span style="animation-delay:${(i - 1) * 3 - 1}s">Legenda da foto ${i}</span>`).join('')}</p></div>`,
    `
.esb-gal-one-frame{padding-block:20vh}
.esb-gal-one-frame .gof-wrap{width:300px;margin:0 auto}
.esb-gal-one-frame .gof-frame{display:grid;aspect-ratio:1}
.esb-gal-one-frame .gof-frame img,.esb-gal-one-frame .gof-cap span{grid-area:1/1;opacity:0;animation:esb-gof 15s infinite}
.esb-gal-one-frame .gof-frame img{mix-blend-mode:multiply;border-radius:0}
.esb-gal-one-frame .gof-cap{display:grid;margin-top:16px;text-align:center;font-size:14px}
@keyframes esb-gof{0%{opacity:0}4%,20%{opacity:1}24%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.esb-gal-one-frame .gof-frame img:first-child,.esb-gal-one-frame .gof-cap span:first-child{opacity:1}}
@media (max-width:640px){.esb-gal-one-frame{min-height:70svh;padding-block:15svh}.esb-gal-one-frame .gof-wrap{width:72vw}}
`
  ),

  b(
    'gal-tags',
    'gallery',
    'Fotos com etiqueta embaixo',
    'gallery-tiles-with-label-strips',
    `
<h2 class="gtg-h esb-d">Arquivo</h2>
<div class="gtg-grid">${Array.from({ length: 8 }, (_, i) => `<figure>${IMG('foto ' + (i + 1))}<figcaption><p><span>f/2.8</span><span>1/250</span><span>ISO 200</span><span>35mm</span></p><p><span>${String(i + 3).padStart(2, '0')}.03.2025</span><span>Sua cidade</span></p><p>Câmera ou autor</p></figcaption></figure>`).join('')}</div>`,
    `
.esb-gal-tags{padding-block:clamp(80px,12vh,120px)}
.esb-gal-tags .gtg-h{font-size:32px;margin-bottom:40px}
.esb-gal-tags .gtg-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:28px 12px}
.esb-gal-tags figure{margin:0}
.esb-gal-tags figure img{aspect-ratio:4/5;height:auto;border-radius:0}
.esb-gal-tags figcaption{min-height:88px;display:grid;gap:4px;align-content:start;padding:12px;font-size:12px;font-variant-numeric:tabular-nums}
.esb-gal-tags figcaption p{display:flex;justify-content:space-between;gap:8px}
.esb-gal-tags figure:nth-child(4n+1) figcaption{background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-gal-tags figure:nth-child(4n+2) figcaption{background:var(--esb-ink);color:var(--esb-bg)}
.esb-gal-tags figure:nth-child(4n+3) figcaption{background:var(--esb-tone2)}
.esb-gal-tags figure:nth-child(4n) figcaption{background:var(--esb-deep);color:#fff}
@media (max-width:640px){.esb-gal-tags .gtg-h{font-size:24px}.esb-gal-tags .gtg-grid{grid-template-columns:1fr 1fr;gap:20px 8px}.esb-gal-tags figcaption p:first-child{flex-wrap:wrap}.esb-gal-tags figcaption p:nth-child(2){display:none}}
`
  ),

  b(
    'gal-triptych',
    'gallery',
    'Três fotos que sobem ao rolar',
    'gallery-rising-triptych',
    `
<div class="gtr-wrap"><div class="gtr-stage">
  <div class="gtr-copy"><h2 class="esb-d">Luz de fim<br>de tarde</h2><p>Uma frase sobre o lugar e a hora em que as fotos foram feitas.</p></div>
  <div class="gtr-row">${IMG('foto lateral', 'gtr-side')}${IMG('retrato central 4:5', 'gtr-mid')}${IMG('foto lateral', 'gtr-side')}</div>
</div></div>`,
    `
.esb-gal-triptych{padding:0;overflow:clip}
.esb-gal-triptych .gtr-wrap{height:200svh;view-timeline:--gtr block}
.esb-gal-triptych .gtr-stage{position:sticky;top:0;height:100svh;overflow:hidden}
.esb-gal-triptych .gtr-copy{position:relative;z-index:1;padding-top:8svh;text-align:center}
.esb-gal-triptych h2{font-size:clamp(32px,2.8vw,44px);line-height:1.05}
.esb-gal-triptych .gtr-copy p{margin-top:12px;font-size:17px}
.esb-gal-triptych .gtr-row{position:absolute;left:50%;top:calc(8svh + 160px);translate:-50% 0;display:flex;align-items:flex-start;gap:10px}
.esb-gal-triptych .gtr-mid{width:760px;aspect-ratio:4/5;height:auto;flex:none;border-radius:0}
.esb-gal-triptych .gtr-side{width:360px;height:530px;flex:none;margin-top:55px;border-radius:0}
@supports (animation-timeline:view()){.esb-gal-triptych .gtr-row{animation:esb-gtr linear both;animation-timeline:--gtr;animation-range:contain 0% contain 100%}.esb-gal-triptych .gtr-side{animation:esb-gtr-s linear both;animation-timeline:--gtr;animation-range:contain 0% contain 100%}}
@keyframes esb-gtr{from{transform:translateY(calc(100svh - 8svh - 160px - 25%)) scale(.82)}to{transform:none}}
@keyframes esb-gtr-s{from{transform:translateY(20%)}to{transform:none}}
@media (prefers-reduced-motion:reduce){.esb-gal-triptych .gtr-wrap{height:auto}.esb-gal-triptych .gtr-stage{position:relative}}
@media (max-width:640px){.esb-gal-triptych .gtr-mid{width:86vw}.esb-gal-triptych .gtr-side{width:40px;height:60svh}.esb-gal-triptych .gtr-row{top:calc(8svh + 140px)}}
`
  ),

  b(
    'gal-around-heading',
    'gallery',
    'Fotos espalhadas em volta do título',
    'gallery-photographs-around-a-heading',
    `
<div class="gah-band">
  <div class="gah-copy"><h2 class="esb-d">Um sábado<br>na oficina</h2><p>Uma frase sobre o dia em que estas fotos foram feitas.</p><a class="esb-link" href="#galeria">Ver todas</a></div>
  ${[
    [24, 6, 180, -8],
    [52, 2, 160, 6],
    [70, 14, 200, -5],
    [26, 64, 170, 10],
    [62, 70, 190, -12],
    [40, 82, 160, 7],
    [74, 46, 170, -6],
    [22, 38, 180, 9],
  ]
    .map(([x, y, w, d], i) => IMG('foto ' + (i + 1), 'gah-p', `left:${x}%;top:${y}%;width:${w}px;--d:${d}%`))
    .join('')}
</div>`,
    `
.esb-gal-around-heading{padding:0}
.esb-gal-around-heading .gah-band{position:relative;height:110svh;min-height:760px}
.esb-gal-around-heading .gah-copy{position:absolute;z-index:1;left:50%;top:50%;translate:-50% -50%;width:320px;text-align:center;display:grid;gap:12px;justify-items:center}
.esb-gal-around-heading h2{font-size:clamp(32px,2.6vw,40px);line-height:1.05;font-weight:300}
.esb-gal-around-heading .gah-copy p{font-size:17px}
.esb-gal-around-heading .gah-p{position:absolute;aspect-ratio:9/10;height:auto;translate:-50% 0;border-radius:0}
@supports (animation-timeline:view()){.esb-gal-around-heading .gah-p{animation:esb-gah linear both;animation-timeline:view()}}
@keyframes esb-gah{from{transform:translateY(calc(var(--d) * -1))}to{transform:translateY(var(--d))}}
@media (max-width:640px){.esb-gal-around-heading .gah-band{height:auto;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:24px;padding:64px 20px}.esb-gal-around-heading .gah-copy{position:static;translate:none;width:auto;grid-column:1/-1;grid-row:2}.esb-gal-around-heading h2{font-size:7vw}.esb-gal-around-heading .gah-p{position:static;translate:none;width:100%!important;animation:none!important}.esb-gal-around-heading .gah-p:nth-of-type(odd){margin-top:24px}.esb-gal-around-heading .gah-p:nth-of-type(n+6){display:none}}
`
  ),
];
