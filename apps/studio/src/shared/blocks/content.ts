import { b } from './base';

export const FEATURES = [
  b(
    'feat-poster-list',
    'features',
    'Recursos em letras de cartaz',
    'features-capabilities-at-poster-scale',
    `
<div class="fpl-list">
  <div class="fpl-row fpl-head"><h2 class="esb-d esb-soft">O que você ganha</h2><span></span></div>
  <div class="fpl-row"><h3 class="esb-d">Clareza</h3><p>Uma frase que explica este benefício em linguagem de gente, sem jargão.</p></div>
  <div class="fpl-row"><h3 class="esb-d">Rapidez</h3><p>Uma frase sobre quanto tempo a pessoa economiza ou quão rápido vê resultado.</p></div>
  <div class="fpl-row"><h3 class="esb-d">Segurança</h3><p>Uma frase sobre o risco que some quando ela usa o seu produto.</p></div>
  <div class="fpl-row"><h3 class="esb-d">Suporte</h3><p>Uma frase sobre quem responde, como e em quanto tempo.</p></div>
  <div class="fpl-row"><h3 class="esb-d">Sem amarras</h3><p>Uma frase sobre cancelar, trocar ou sair quando quiser.</p></div>
</div>`,
    `
.esb-feat-poster-list{padding-block:clamp(96px,20vh,200px)}
.esb-feat-poster-list .fpl-row{display:grid;grid-template-columns:8fr 4fr;align-items:first baseline;gap:32px;padding-bottom:.35em;transition:opacity .25s}
.esb-feat-poster-list h2,.esb-feat-poster-list h3{font-size:clamp(36px,5.2vw,84px);line-height:1;font-weight:700;letter-spacing:-.03em}
.esb-feat-poster-list p{font-size:17px;color:var(--esb-soft);max-width:34ch}
.esb-feat-poster-list .fpl-list:hover .fpl-row:not(.fpl-head){opacity:.35}
.esb-feat-poster-list .fpl-list .fpl-row:not(.fpl-head):hover{opacity:1}
@media (max-width:760px){.esb-feat-poster-list .fpl-row{grid-template-columns:1fr;gap:8px;padding-bottom:28px}}
`
  ),

  b(
    'feat-mosaic',
    'features',
    'Mosaico de peças diferentes',
    'features-mosaic-of-unlike-tiles',
    `
<div class="fmo-grid">
  <div class="fmo-t fmo-head"><h2 class="esb-d">Tudo num lugar só</h2></div>
  <div class="fmo-t fmo-photo"><img class="esb-ph" src="{{img:produto em uso}}" alt=""></div>
  <div class="fmo-t fmo-fig"><strong class="esb-d">3 min</strong><span>para configurar na primeira vez</span></div>
  <div class="fmo-t fmo-list"><ul><li>Item que vem incluso</li><li>Outro item incluso</li><li>Mais um diferencial</li><li>E o último detalhe</li></ul></div>
  <div class="fmo-t fmo-say1"><p>Uma frase forte sobre o principal benefício.</p></div>
  <div class="fmo-t fmo-say2"><p>Outra frase, sobre um detalhe que só você tem.</p></div>
</div>`,
    `
.esb-feat-mosaic{padding-block:clamp(72px,12vh,140px)}
.esb-feat-mosaic .fmo-grid{display:grid;grid-template-columns:repeat(12,1fr);grid-auto-rows:96px;gap:8px}
.esb-feat-mosaic .fmo-t{padding:24px;border-radius:min(var(--esb-radius),8px);overflow:hidden;background:var(--esb-tone)}
.esb-feat-mosaic .fmo-head{grid-column:1/7;grid-row:span 3;background:transparent;padding-left:0}
.esb-feat-mosaic .fmo-head h2{font-size:clamp(36px,4vw,64px);line-height:1;letter-spacing:-.03em}
.esb-feat-mosaic .fmo-photo{grid-column:7/13;grid-row:span 5;padding:0}
.esb-feat-mosaic .fmo-fig{grid-column:1/4;grid-row:span 3;background:var(--esb-accent);color:var(--esb-accent-ink);display:flex;flex-direction:column;justify-content:space-between}
.esb-feat-mosaic .fmo-fig strong{font-size:clamp(40px,6vw,88px);line-height:1}
.esb-feat-mosaic .fmo-list{grid-column:4/7;grid-row:span 3;font-size:20px;line-height:1.5}
.esb-feat-mosaic .fmo-say1{grid-column:1/7;grid-row:span 2;background:var(--esb-tone2)}
.esb-feat-mosaic .fmo-say2{grid-column:7/13;grid-row:span 2;background:var(--esb-accent-soft)}
.esb-feat-mosaic .fmo-say1 p,.esb-feat-mosaic .fmo-say2 p{font-size:clamp(22px,2.2vw,32px);line-height:1.15;max-width:22ch}
@media (max-width:760px){.esb-feat-mosaic .fmo-grid{grid-template-columns:1fr;grid-auto-rows:auto}.esb-feat-mosaic .fmo-t{grid-column:1/-1!important;grid-row:auto!important}.esb-feat-mosaic .fmo-photo{height:260px}}
`
  ),

  b(
    'feat-menu',
    'features',
    'Recursos como um cardápio',
    'features-capabilities-as-a-menu',
    `
<div class="fmn-sheet">
  <h2 class="esb-d">O que está incluso</h2>
  <div class="fmn-group"><h3>Para começar</h3>
    <div class="fmn-item"><div class="fmn-row"><span>Configuração guiada</span><i></i><span>incluso</span></div><p class="esb-soft">Uma linha explicando o que a pessoa recebe aqui.</p></div>
    <div class="fmn-item"><div class="fmn-row"><span>Modelos prontos</span><i></i><span>12</span></div><p class="esb-soft">Uma linha explicando o que a pessoa recebe aqui.</p></div>
  </div>
  <div class="fmn-group"><h3>No dia a dia</h3>
    <div class="fmn-item"><div class="fmn-row"><span>Relatório semanal</span><i></i><span>toda segunda</span></div><p class="esb-soft">Uma linha explicando o que a pessoa recebe aqui.</p></div>
    <div class="fmn-item"><div class="fmn-row"><span>Suporte por mensagem</span><i></i><span>em até 2h</span></div><p class="esb-soft">Uma linha explicando o que a pessoa recebe aqui.</p></div>
  </div>
</div>`,
    `
.esb-feat-menu{background:var(--esb-accent);padding-block:clamp(72px,14vh,140px)}
.esb-feat-menu .fmn-sheet{width:min(100%,580px);margin:0 auto;background:var(--esb-bg);color:var(--esb-ink);padding:56px clamp(24px,4vw,48px);clip-path:polygon(0 12px,4% 0,8% 12px,12% 0,16% 12px,20% 0,24% 12px,28% 0,32% 12px,36% 0,40% 12px,44% 0,48% 12px,52% 0,56% 12px,60% 0,64% 12px,68% 0,72% 12px,76% 0,80% 12px,84% 0,88% 12px,92% 0,96% 12px,100% 0,100% calc(100% - 12px),96% 100%,92% calc(100% - 12px),88% 100%,84% calc(100% - 12px),80% 100%,76% calc(100% - 12px),72% 100%,68% calc(100% - 12px),64% 100%,60% calc(100% - 12px),56% 100%,52% calc(100% - 12px),48% 100%,44% calc(100% - 12px),40% 100%,36% calc(100% - 12px),32% 100%,28% calc(100% - 12px),24% 100%,20% calc(100% - 12px),16% 100%,12% calc(100% - 12px),8% 100%,4% calc(100% - 12px),0 100%)}
.esb-feat-menu h2{text-align:center;font-size:clamp(34px,4vw,52px);line-height:1;margin-bottom:40px}
.esb-feat-menu .fmn-group+.fmn-group{margin-top:44px}
.esb-feat-menu h3{font-size:20px;margin-bottom:14px}
.esb-feat-menu .fmn-item+.fmn-item{margin-top:18px}
.esb-feat-menu .fmn-row{display:flex;align-items:baseline;gap:8px;font-size:19px}
.esb-feat-menu .fmn-row i{flex:1;border-bottom:4px dotted var(--esb-tone2);transform:translateY(-4px)}
.esb-feat-menu .fmn-item p{font-size:15px;max-width:34ch;margin-top:2px}
`
  ),
];

export const HOW = [
  b(
    'how-stairs',
    'how',
    'Passos em escada',
    'how-it-works-lines-that-step-across',
    `
<ol class="hws-list">
  <li><h2 class="esb-d">Primeiro, você conta o que precisa.</h2><p class="esb-soft">Uma frase sobre o primeiro passo, curta e concreta.</p></li>
  <li><h3 class="esb-d">Depois, a gente monta a proposta.</h3><p class="esb-soft">Uma frase sobre o que acontece nos bastidores.</p></li>
  <li><h3 class="esb-d">Você aprova o que quiser.</h3><p class="esb-soft">Uma frase sobre a escolha que fica com a pessoa.</p></li>
  <li><h3 class="esb-d hws-last">Pronto na sexta-feira.</h3><p class="esb-soft">Uma frase sobre a entrega e o que vem depois.</p></li>
</ol>`,
    `
.esb-how-stairs{padding-block:clamp(80px,16vh,160px)}
.esb-how-stairs .hws-list{display:grid;grid-template-columns:repeat(12,1fr);row-gap:56px}
.esb-how-stairs li{grid-column:1/-1}
.esb-how-stairs li:nth-child(2){grid-column-start:3}
.esb-how-stairs li:nth-child(3){grid-column-start:5}
.esb-how-stairs li:nth-child(4){grid-column-start:7}
.esb-how-stairs h2,.esb-how-stairs h3{font-size:clamp(30px,4.6vw,76px);line-height:1;font-weight:600;letter-spacing:-.03em}
.esb-how-stairs .hws-last{color:var(--esb-accent)}
.esb-how-stairs p{margin-top:12px;max-width:34ch;font-size:17px}
@media (max-width:760px){.esb-how-stairs li{grid-column:1/-1!important}}
`
  ),

  b(
    'how-bar',
    'how',
    'Etapas como uma barra de progresso',
    'how-it-works-stages-as-one-bar',
    `
<h2 class="hwb-ttl esb-d">Do cadastro ao resultado</h2>
<div class="hwb-bar">
  <div class="hwb-seg" style="flex-grow:1"><b>2 minutos</b><p>Primeiro, você cria a conta.</p></div>
  <div class="hwb-seg" style="flex-grow:2"><b>Um dia</b><p>Depois, a gente organiza tudo.</p></div>
  <div class="hwb-seg" style="flex-grow:5"><b>Todo mês</b><p>Então você só acompanha o resultado.</p></div>
</div>`,
    `
.esb-how-bar{padding-block:clamp(80px,16vh,160px)}
.esb-how-bar .hwb-ttl{font-size:clamp(40px,6.4vw,104px);line-height:.95;letter-spacing:-.04em;margin-bottom:64px;max-width:14ch}
.esb-how-bar .hwb-bar{display:flex;gap:6px}
.esb-how-bar .hwb-seg{flex-basis:12%;min-width:12%;display:flex;flex-direction:column}
.esb-how-bar .hwb-seg b{display:block;height:22vh;min-height:140px;padding:20px;font-size:clamp(18px,2vw,30px);font-weight:600;background:var(--esb-accent);color:var(--esb-accent-ink);border-radius:min(var(--esb-radius),6px)}
.esb-how-bar .hwb-seg:nth-child(2) b{background:var(--esb-deep);color:#fff}
.esb-how-bar .hwb-seg:nth-child(3) b{background:var(--esb-tone2);color:var(--esb-ink)}
.esb-how-bar .hwb-seg p{margin-top:14px;font-size:17px;max-width:22ch}
@media (max-width:760px){.esb-how-bar .hwb-bar{flex-direction:column}.esb-how-bar .hwb-seg b{height:auto;min-height:96px}}
`
  ),
];

export const STATS = [
  b(
    'stats-sentence',
    'stats',
    'Números dentro de uma frase',
    'stats-figures-inside-a-sentence',
    `
<h2 class="sts-sr">Em números</h2>
<p class="sts-p esb-d">Desde <b>2019</b> ajudamos <b>1.240&nbsp;clientes</b> em <b>18&nbsp;cidades</b>, e <b>96%</b> deles continuam com a gente.</p>
<small class="sts-note esb-soft">Troque pelos seus números reais.</small>`,
    `
.esb-stats-sentence{min-height:80svh;display:grid;align-content:center;padding-block:96px}
.esb-stats-sentence .sts-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.esb-stats-sentence .sts-p{max-width:22ch;margin-inline:auto 8%;font-size:clamp(30px,4.4vw,72px);line-height:1.12;color:var(--esb-soft);font-weight:400;letter-spacing:-.02em;margin-left:8.3%}
.esb-stats-sentence .sts-p b{color:var(--esb-ink);font-weight:inherit;font-variant-numeric:lining-nums}
.esb-stats-sentence .sts-note{margin-left:8.3%;margin-top:24px;font-size:13px}
`
  ),

  b(
    'stats-tiles',
    'stats',
    'Três números em blocos desencontrados',
    'stats-stepped-figure-tiles',
    `
<div class="stt-grid">
  <div class="stt-t stt-a"><strong class="esb-d">96%</strong><span>dos clientes renovam no segundo ano</span></div>
  <h2 class="stt-h esb-d">Em números</h2>
  <div class="stt-t stt-b"><strong class="esb-d">3 min</strong><span>para começar</span></div>
  <div class="stt-t stt-c"><strong class="esb-d">24h</strong><span>de resposta no suporte</span></div>
</div>`,
    `
.esb-stats-tiles{padding-block:clamp(72px,12vh,140px)}
.esb-stats-tiles .stt-grid{display:grid;grid-template-columns:repeat(12,1fr);gap:8px;align-items:start;position:relative}
.esb-stats-tiles .stt-t{display:flex;flex-direction:column;justify-content:space-between;padding:28px;border-radius:min(var(--esb-radius),10px)}
.esb-stats-tiles strong{font-size:clamp(48px,5.4vw,92px);line-height:1;font-weight:700;letter-spacing:-.03em}
.esb-stats-tiles span{font-size:17px;max-width:24ch}
.esb-stats-tiles .stt-a{grid-column:1/7;grid-row:1/3;height:70vh;min-height:420px;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-stats-tiles .stt-h{grid-column:7/13;grid-row:1;font-size:clamp(26px,2.4vw,36px);align-self:end;padding-bottom:8px}
.esb-stats-tiles .stt-b{grid-column:7/10;grid-row:2;height:44vh;min-height:260px;background:var(--esb-ink);color:var(--esb-bg)}
.esb-stats-tiles .stt-c{grid-column:10/13;grid-row:2;height:34vh;min-height:220px;margin-top:12vh;background:var(--esb-tone2)}
@media (max-width:760px){.esb-stats-tiles .stt-grid>*{grid-column:1/-1!important;grid-row:auto!important;height:auto!important;min-height:180px!important;margin:0!important}.esb-stats-tiles .stt-h{min-height:0!important;order:-1}}
`
  ),
];

export const TESTIMONIALS = [
  b(
    'testi-blocks',
    'testimonial',
    'Nome num bloco, depoimento no outro',
    'testimonial-name-block-quote-block',
    `
<figure class="tsb-grid">
  <figcaption class="tsb-who"><strong>Nome da Pessoa</strong><span>Cargo, empresa ou cidade</span></figcaption>
  <blockquote class="tsb-q esb-d">“Cole aqui um depoimento real, com as palavras do cliente. Uma frase concreta vale mais que três elogios.”</blockquote>
</figure>`,
    `
.esb-testi-blocks{padding:0}
.esb-testi-blocks .tsb-grid{display:grid;grid-template-columns:5fr 7fr;min-height:70svh;margin:0}
.esb-testi-blocks .tsb-who{background:var(--esb-ink);color:var(--esb-bg);display:flex;flex-direction:column;justify-content:flex-end;padding:32px}
.esb-testi-blocks .tsb-who strong{font-size:20px;font-weight:500}
.esb-testi-blocks .tsb-who span{font-size:16px;opacity:.65}
.esb-testi-blocks .tsb-q{background:var(--esb-accent);color:var(--esb-accent-ink);padding:48px;font-size:clamp(26px,3vw,44px);line-height:1.15;text-indent:-.4em}
.esb-testi-blocks .tsb-q{max-width:none}
@media (max-width:760px){.esb-testi-blocks .tsb-grid{grid-template-columns:1fr}.esb-testi-blocks .tsb-who{order:2;min-height:120px}}
`
  ),

  b(
    'testi-slips',
    'testimonial',
    'Depoimentos em tiras de papel',
    'testimonial-paper-slips',
    `
<h2 class="tsl-h esb-d">Quem já usa</h2>
<div class="tsl-row">
  <article class="tsl-slip"><strong>Nome da Pessoa</strong><span class="esb-soft">Cargo ou cidade</span><img class="esb-ph" src="{{img:retrato}}" alt=""><p>“Depoimento real, curto e específico sobre o que mudou depois que começou a usar.”</p></article>
  <article class="tsl-slip"><strong>Nome da Pessoa</strong><span class="esb-soft">Cargo ou cidade</span><img class="esb-ph" src="{{img:retrato}}" alt=""><p>“Outro depoimento real. Fale do problema que existia antes e de como ficou depois.”</p></article>
  <article class="tsl-slip"><strong>Nome da Pessoa</strong><span class="esb-soft">Cargo ou cidade</span><img class="esb-ph" src="{{img:retrato}}" alt=""><p>“Mais um depoimento real. Números ajudam: tempo economizado, dinheiro, sossego.”</p></article>
</div>`,
    `
.esb-testi-slips{background:var(--esb-accent);color:var(--esb-accent-ink);padding-top:clamp(64px,10vh,120px)}
.esb-testi-slips .tsl-h{font-size:clamp(32px,3vw,52px);margin-bottom:48px}
.esb-testi-slips .tsl-row{display:flex;justify-content:center;align-items:flex-start;padding-inline:8%}
.esb-testi-slips .tsl-slip{width:300px;flex:none;display:flex;flex-direction:column;align-items:center;gap:6px;background:var(--esb-bg);color:var(--esb-ink);padding:40px 24px 64px;text-align:center;clip-path:polygon(0 8px,5% 0,10% 8px,15% 0,20% 8px,25% 0,30% 8px,35% 0,40% 8px,45% 0,50% 8px,55% 0,60% 8px,65% 0,70% 8px,75% 0,80% 8px,85% 0,90% 8px,95% 0,100% 8px,100% calc(100% - 8px),95% 100%,90% calc(100% - 8px),85% 100%,80% calc(100% - 8px),75% 100%,70% calc(100% - 8px),65% 100%,60% calc(100% - 8px),55% 100%,50% calc(100% - 8px),45% 100%,40% calc(100% - 8px),35% 100%,30% calc(100% - 8px),25% 100%,20% calc(100% - 8px),15% 100%,10% calc(100% - 8px),5% 100%,0 calc(100% - 8px))}
.esb-testi-slips .tsl-slip+.tsl-slip{margin-left:-40px}
.esb-testi-slips .tsl-slip:nth-child(1){min-height:440px;rotate:-4deg}
.esb-testi-slips .tsl-slip:nth-child(2){min-height:520px;rotate:2deg;margin-top:24px}
.esb-testi-slips .tsl-slip:nth-child(3){min-height:600px;rotate:5deg;margin-bottom:-120px}
.esb-testi-slips strong{font-size:18px}
.esb-testi-slips img{width:120px;height:120px;margin:14px 0;filter:grayscale(1)}
.esb-testi-slips p{text-align:left;font-size:16px}
@media (max-width:760px){.esb-testi-slips .tsl-row{flex-direction:column;align-items:center;padding:0}.esb-testi-slips .tsl-slip+.tsl-slip{margin:-24px 0 0}.esb-testi-slips .tsl-slip{min-height:0!important}}
`
  ),
];

export const PROOF = [
  b(
    'proof-row',
    'proof',
    'Linha de nomes de clientes',
    'proof-single-logo-row',
    `
<div class="prr-row"><span>Já confiam na gente:</span><b>Empresa Um</b><b>Empresa Dois</b><b>Empresa Três</b><b>Empresa Quatro</b><b>Empresa Cinco</b></div>`,
    `
.esb-proof-row{padding-block:clamp(96px,14vh,150px)}
.esb-proof-row .prr-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px}
.esb-proof-row span{font-size:18px;color:var(--esb-soft)}
.esb-proof-row b{font-family:var(--esb-display);font-size:22px;font-weight:600;letter-spacing:-.01em}
`
  ),
];
