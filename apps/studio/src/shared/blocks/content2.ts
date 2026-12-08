import { b } from './base';

// Second batch of content sections (taste-skill blueprints, MIT).

export const FEATURES2 = [
  b(
    'feat-zigzag-dark',
    'features',
    'Título em zigue-zague e linhas escuras',
    'features-statement-cell-dark-rows',
    `
<div class="fzd-grid">
  <div class="fzd-light">
    <h2 class="esb-d"><span>Tudo que</span><span>você precisa</span><span>num lugar</span></h2>
    <div class="fzd-foot"><p>Duas frases sobre o conjunto. O que a pessoa resolve sem precisar de mais nada.</p><a class="esb-btn" href="#comecar">{{cta}}</a></div>
  </div>
  <div class="fzd-dark">
    <div class="fzd-row"><h3>Organização</h3><p>Uma frase curta explicando este recurso na prática.</p><ul><li>Pastas</li><li>Etiquetas</li><li>Busca</li></ul></div>
    <div class="fzd-row"><h3>Agenda</h3><p>Uma frase curta explicando este recurso na prática.</p><ul><li>Lembretes</li><li>Horários</li><li>Fila</li></ul></div>
    <div class="fzd-row"><h3>Pagamentos</h3><p>Uma frase curta explicando este recurso na prática.</p><ul><li>Pix</li><li>Cartão</li><li>Boleto</li></ul></div>
    <div class="fzd-row"><h3>Relatórios</h3><p>Uma frase curta explicando este recurso na prática.</p><ul><li>Semanal</li><li>Mensal</li><li>Exportar</li></ul></div>
  </div>
</div>`,
    `
.esb-feat-zigzag-dark{padding:0}
.esb-feat-zigzag-dark .fzd-grid{display:grid;grid-template-columns:1fr 1fr;min-height:90svh}
.esb-feat-zigzag-dark .fzd-light{background:var(--esb-tone);display:flex;flex-direction:column;justify-content:space-between;gap:48px;padding:48px clamp(20px,4vw,48px)}
.esb-feat-zigzag-dark h2{display:flex;flex-direction:column;font-size:clamp(36px,4.2vw,68px);line-height:1;letter-spacing:-.03em}
.esb-feat-zigzag-dark h2 span:nth-child(2){text-align:right}
.esb-feat-zigzag-dark .fzd-foot{display:flex;justify-content:space-between;align-items:flex-end;gap:24px}
.esb-feat-zigzag-dark .fzd-foot p{max-width:30ch}
.esb-feat-zigzag-dark .fzd-dark{display:grid;grid-auto-rows:1fr;background:#121212;color:#f2f0ec}
.esb-feat-zigzag-dark .fzd-row{display:grid;grid-template-columns:5fr 4fr 3fr;gap:20px;align-items:start;padding:28px}
.esb-feat-zigzag-dark .fzd-row:nth-child(even){background:#1c1c1c}
.esb-feat-zigzag-dark .fzd-row h3{font-size:28px;line-height:1.1;font-weight:600}
.esb-feat-zigzag-dark .fzd-row p{font-size:16px;opacity:.75}
.esb-feat-zigzag-dark .fzd-row ul{font-size:15px;line-height:1.6;opacity:.75}
@media (max-width:760px){.esb-feat-zigzag-dark .fzd-grid{grid-template-columns:1fr}.esb-feat-zigzag-dark .fzd-light{min-height:70svh}.esb-feat-zigzag-dark h2{font-size:10vw}.esb-feat-zigzag-dark .fzd-foot{flex-direction:column;align-items:flex-start}.esb-feat-zigzag-dark .fzd-row{grid-template-columns:1fr;gap:8px}.esb-feat-zigzag-dark .fzd-row ul{display:flex;flex-wrap:wrap}.esb-feat-zigzag-dark .fzd-row li:not(:last-child)::after{content:",\\00a0"}}
`
  ),

  b(
    'feat-compare',
    'features',
    'Comparação escrita, sem tiques',
    'features-comparison-set-as-text',
    `
<h2 class="fcp-h esb-d">Lado a lado</h2>
<div class="fcp-wrap">
  <div class="fcp-hl" aria-hidden="true"></div>
  <div class="fcp-t" role="table">
    <div class="fcp-r fcp-head" role="row"><span role="columnheader"></span><span role="columnheader">Planilha</span><span role="columnheader" class="fcp-on">{{brand}}</span><span role="columnheader">Agência</span></div>
    <div class="fcp-r" role="row"><span role="rowheader">Tempo para começar</span><span>Uma tarde</span><span class="fcp-on">3 minutos</span><span>Duas semanas</span></div>
    <div class="fcp-r" role="row"><span role="rowheader">Custo por mês</span><span>Grátis, mas dá trabalho</span><span class="fcp-on">R$ 49</span><span>A partir de R$ 900</span></div>
    <div class="fcp-r" role="row"><span role="rowheader">Funciona no celular</span><span>Mais ou menos</span><span class="fcp-on">Sim, inteiro</span><span>Depende</span></div>
    <div class="fcp-r" role="row"><span role="rowheader">Suporte</span><span>Não tem</span><span class="fcp-on">Em até 2 horas</span><span>Em horário comercial</span></div>
    <div class="fcp-r" role="row"><span role="rowheader">Relatórios</span><span>Você monta</span><span class="fcp-on">Prontos, toda semana</span><span>Uma vez por mês</span></div>
    <div class="fcp-r" role="row"><span role="rowheader">Cancelar</span><span>Não se aplica</span><span class="fcp-on">Quando quiser</span><span>Multa de contrato</span></div>
    <div class="fcp-r" role="row"><span role="rowheader">Seus dados</span><span>No seu computador</span><span class="fcp-on">Salvos e com cópia</span><span>Com a agência</span></div>
  </div>
</div>`,
    `
.esb-feat-compare{padding-block:clamp(80px,14vh,150px)}
.esb-feat-compare .fcp-h{font-size:clamp(34px,3.4vw,48px);line-height:1;margin-bottom:48px}
.esb-feat-compare .fcp-wrap{position:relative;--c:minmax(0,7fr) repeat(3,minmax(0,4.33fr))}
.esb-feat-compare .fcp-hl{position:absolute;top:-24px;bottom:0;left:calc(7 / 20 * 100% + 4.33 / 20 * 100%);width:calc(4.33 / 20 * 100%);background:var(--esb-accent);border-radius:min(var(--esb-radius),8px)}
.esb-feat-compare .fcp-t{position:relative}
.esb-feat-compare .fcp-r{display:grid;grid-template-columns:var(--c);min-height:68px;font-size:17px}
.esb-feat-compare .fcp-r>span{display:flex;align-items:center}
.esb-feat-compare .fcp-r:nth-child(odd):not(.fcp-head)>span:not(.fcp-on){background:var(--esb-tone)}
.esb-feat-compare .fcp-r:nth-child(odd):not(.fcp-head)>span.fcp-on{background:color-mix(in srgb,#000 8%,transparent)}
.esb-feat-compare .fcp-r>span{padding:12px 20px}
.esb-feat-compare .fcp-r>span:first-child{font-size:clamp(18px,1.6vw,23px);font-weight:500;padding-left:0}
.esb-feat-compare .fcp-head{font-weight:700;min-height:56px}
.esb-feat-compare .fcp-on{color:var(--esb-accent-ink);position:relative}
@media (max-width:760px){.esb-feat-compare .fcp-hl,.esb-feat-compare .fcp-head{display:none}.esb-feat-compare .fcp-r{grid-template-columns:1fr;padding:20px 0;gap:4px}.esb-feat-compare .fcp-r>span{padding:0 20px}.esb-feat-compare .fcp-r>span:first-child{font-size:20px;font-weight:700;padding-left:20px}.esb-feat-compare .fcp-r>span:nth-child(2)::before{content:"Planilha: "}.esb-feat-compare .fcp-r>span:nth-child(3)::before{content:"Aqui: "}.esb-feat-compare .fcp-r>span:nth-child(4)::before{content:"Agência: "}.esb-feat-compare .fcp-r>span.fcp-on{background:var(--esb-accent)!important;padding-block:8px}.esb-feat-compare .fcp-r>span::before{margin-right:.3em;color:inherit;opacity:.7}.esb-feat-compare .fcp-r>span{background:transparent!important}.esb-feat-compare .fcp-r:nth-child(odd){background:var(--esb-tone)}}
`
  ),

  b(
    'feat-margin-photos',
    'features',
    'Benefícios num eixo, fotos na margem',
    'features-rows-with-margin-photographs',
    `
<h2 class="fmp-h esb-d">Pensado para o seu dia</h2>
<div class="fmp-rows">
  <div class="fmp-r"><div><h3 class="esb-d">Menos tempo na tela</h3><p>Uma frase sobre o benefício e o que ele resolve, em linguagem de gente.</p></div><img class="esb-ph fmp-a" src="{{img:foto 4:5}}" alt=""></div>
  <div class="fmp-r"><div><h3 class="esb-d">Tudo à mão</h3><p>Uma frase sobre o benefício e o que ele resolve, em linguagem de gente.</p></div><img class="esb-ph fmp-b" src="{{img:foto 3:2}}" alt=""></div>
  <div class="fmp-r"><div><h3 class="esb-d">Sem surpresa</h3><p>Uma frase sobre o benefício e o que ele resolve, em linguagem de gente.</p></div><img class="esb-ph fmp-c" src="{{img:foto quadrada}}" alt=""></div>
  <div class="fmp-r"><div><h3 class="esb-d">Gente de verdade</h3><p>Uma frase sobre o benefício e o que ele resolve, em linguagem de gente.</p></div><img class="esb-ph fmp-a" src="{{img:foto 4:5}}" alt=""></div>
</div>`,
    `
.esb-feat-margin-photos{padding-bottom:clamp(96px,16vh,160px)}
.esb-feat-margin-photos .fmp-h{min-height:70svh;display:flex;align-items:center;margin-left:33%;max-width:14ch;font-size:clamp(40px,5vw,80px);line-height:1;letter-spacing:-.03em}
.esb-feat-margin-photos .fmp-rows{display:grid;gap:108px}
.esb-feat-margin-photos .fmp-r{display:flex;justify-content:space-between;align-items:flex-start;gap:40px;margin-left:33%}
.esb-feat-margin-photos h3{font-size:clamp(28px,3vw,48px);line-height:1.05;letter-spacing:-.02em}
.esb-feat-margin-photos .fmp-r p{margin-top:12px;max-width:34ch;font-size:17px;color:var(--esb-soft)}
.esb-feat-margin-photos img{flex:none;height:auto}
.esb-feat-margin-photos .fmp-a{width:240px;aspect-ratio:4/5}
.esb-feat-margin-photos .fmp-b{width:320px;aspect-ratio:3/2}
.esb-feat-margin-photos .fmp-c{width:180px;aspect-ratio:1}
@media (max-width:760px){.esb-feat-margin-photos .fmp-h{min-height:50svh;margin-left:0;font-size:9vw}.esb-feat-margin-photos .fmp-rows{gap:64px}.esb-feat-margin-photos .fmp-r{flex-direction:column;margin-left:0;gap:20px}.esb-feat-margin-photos h3{font-size:26px}.esb-feat-margin-photos .fmp-r:nth-child(3n+1) img{width:100%}.esb-feat-margin-photos .fmp-r:nth-child(3n+2) img{width:70%;align-self:flex-end}.esb-feat-margin-photos .fmp-r:nth-child(3n) img{width:55%}}
`
  ),

  b(
    'feat-sheets',
    'features',
    'Folhas coloridas que se empilham',
    'features-stacking-colour-sheets',
    `
<h2 class="fsh-h esb-d">Como a gente ajuda</h2>
<div class="fsh-stack">
  <article class="fsh-s"><h3 class="esb-d">Planejamento</h3><p>Uma frase sobre este recurso: o que faz, para quem e o que muda no dia a dia.</p><img class="esb-ph" src="{{img:foto 1}}" alt=""></article>
  <article class="fsh-s"><h3 class="esb-d">Execução</h3><p>Uma frase sobre este recurso: o que faz, para quem e o que muda no dia a dia.</p><img class="esb-ph" src="{{img:foto 2}}" alt=""></article>
  <article class="fsh-s"><h3 class="esb-d">Acompanhamento</h3><p>Uma frase sobre este recurso: o que faz, para quem e o que muda no dia a dia.</p><img class="esb-ph" src="{{img:foto 3}}" alt=""></article>
  <article class="fsh-s"><h3 class="esb-d">Resultado</h3><p>Uma frase sobre este recurso: o que faz, para quem e o que muda no dia a dia.</p><img class="esb-ph" src="{{img:foto 4}}" alt=""></article>
</div>`,
    `
.esb-feat-sheets{overflow:clip;padding-top:clamp(80px,14vh,150px)}
.esb-feat-sheets .fsh-h{font-size:clamp(40px,5vw,80px);line-height:1;letter-spacing:-.03em;margin-bottom:48px}
.esb-feat-sheets .fsh-stack{margin-inline:calc(-1 * clamp(20px,4vw,48px))}
.esb-feat-sheets .fsh-s{position:sticky;height:86svh;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:72px 1fr;border-radius:28px 28px 0 0;overflow:hidden}
.esb-feat-sheets .fsh-s:nth-child(1){top:0;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-feat-sheets .fsh-s:nth-child(2){top:72px;background:var(--esb-deep);color:#fff}
.esb-feat-sheets .fsh-s:nth-child(3){top:144px;background:var(--esb-tone2);color:var(--esb-ink)}
.esb-feat-sheets .fsh-s:nth-child(4){top:216px;background:var(--esb-ink);color:var(--esb-bg)}
.esb-feat-sheets h3{grid-column:1;grid-row:1;align-self:center;padding:0 clamp(20px,4vw,48px);font-size:clamp(24px,3vw,44px);line-height:1}
.esb-feat-sheets .fsh-s p{grid-column:1;grid-row:2;align-self:end;padding:0 clamp(20px,4vw,48px) 48px;max-width:40ch;font-size:18px}
.esb-feat-sheets .fsh-s img{grid-column:2;grid-row:2;border-radius:0}
@media (max-width:760px){.esb-feat-sheets .fsh-s{height:auto;min-height:70svh;grid-template-columns:1fr;grid-template-rows:52px auto auto}.esb-feat-sheets .fsh-s:nth-child(2){top:52px}.esb-feat-sheets .fsh-s:nth-child(3){top:104px}.esb-feat-sheets .fsh-s:nth-child(4){top:156px}.esb-feat-sheets h3{font-size:22px;padding:0 20px}.esb-feat-sheets .fsh-s img{grid-column:1;grid-row:2;aspect-ratio:4/3;height:auto}.esb-feat-sheets .fsh-s p{grid-row:3;padding:20px;font-size:17px}}
`
  ),
];

export const HOW2 = [
  b(
    'how-accordion',
    'how',
    'Etapas em sanfona, do escuro ao claro',
    'how-it-works-accordion-of-tinted-panels',
    `
<div class="hac-intro"><h2 class="esb-d">Como funciona</h2><p>Um parágrafo curto que explica o caminho todo, do primeiro contato até a entrega. Clique em cada etapa para ver o que acontece.</p></div>
<div class="hac-row">
  <label class="hac-p"><input type="radio" name="hac-{{uid}}" checked><b>1. Conversa</b><span class="hac-body"><strong class="esb-d">1. Conversa</strong><span>Uma frase sobre esta etapa: o que a pessoa faz e o que recebe em troca.</span></span></label>
  <label class="hac-p"><input type="radio" name="hac-{{uid}}"><b>2. Proposta</b><span class="hac-body"><strong class="esb-d">2. Proposta</strong><span>Uma frase sobre esta etapa: o que a pessoa faz e o que recebe em troca.</span></span></label>
  <label class="hac-p"><input type="radio" name="hac-{{uid}}"><b>3. Execução</b><span class="hac-body"><strong class="esb-d">3. Execução</strong><span>Uma frase sobre esta etapa: o que a pessoa faz e o que recebe em troca.</span></span></label>
  <label class="hac-p"><input type="radio" name="hac-{{uid}}"><b>4. Ajustes</b><span class="hac-body"><strong class="esb-d">4. Ajustes</strong><span>Uma frase sobre esta etapa: o que a pessoa faz e o que recebe em troca.</span></span></label>
  <label class="hac-p"><input type="radio" name="hac-{{uid}}"><b>5. Entrega</b><span class="hac-body"><strong class="esb-d">5. Entrega</strong><span>Uma frase sobre esta etapa: o que a pessoa faz e o que recebe em troca.</span></span></label>
</div>`,
    `
.esb-how-accordion{padding-block:clamp(80px,14vh,150px)}
.esb-how-accordion .hac-intro{display:grid;grid-template-columns:5fr 1fr 5fr;margin-bottom:64px}
.esb-how-accordion .hac-intro h2{font-size:clamp(36px,4vw,60px);line-height:1;letter-spacing:-.03em}
.esb-how-accordion .hac-intro p{grid-column:3;font-size:18px;max-width:44ch}
.esb-how-accordion .hac-row{display:flex;height:520px;border-radius:var(--esb-radius);overflow:hidden}
.esb-how-accordion .hac-p{position:relative;flex:1 1 0;min-width:64px;cursor:pointer;transition:flex-grow .45s cubic-bezier(.22,1,.36,1);color:#fff}
.esb-how-accordion .hac-p:nth-child(1){background:color-mix(in srgb,var(--esb-accent) 45%,#000)}
.esb-how-accordion .hac-p:nth-child(2){background:color-mix(in srgb,var(--esb-accent) 75%,#000)}
.esb-how-accordion .hac-p:nth-child(3){background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-how-accordion .hac-p:nth-child(4){background:color-mix(in srgb,var(--esb-accent) 60%,#fff);color:#161616}
.esb-how-accordion .hac-p:nth-child(5){background:color-mix(in srgb,var(--esb-accent) 30%,#fff);color:#161616}
.esb-how-accordion .hac-p:has(input:checked){flex-grow:7}
.esb-how-accordion input{position:absolute;opacity:0;pointer-events:none}
.esb-how-accordion .hac-p:has(input:focus-visible){outline:2px solid currentColor;outline-offset:-6px}
.esb-how-accordion .hac-p>b{position:absolute;left:22px;bottom:24px;writing-mode:vertical-rl;rotate:180deg;font-size:20px;white-space:nowrap;transition:opacity .2s}
.esb-how-accordion .hac-body{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:32px;opacity:0;pointer-events:none;transition:opacity .2s;min-width:320px}
.esb-how-accordion .hac-body strong{font-size:40px;line-height:1}
.esb-how-accordion .hac-body span{font-size:18px;max-width:36ch}
.esb-how-accordion .hac-p:has(input:checked)>b{opacity:0}
.esb-how-accordion .hac-p:has(input:checked) .hac-body{opacity:1;transition-delay:.2s}
@media (max-width:760px){.esb-how-accordion .hac-intro{grid-template-columns:1fr;gap:20px}.esb-how-accordion .hac-intro p{grid-column:1}.esb-how-accordion .hac-row{flex-direction:column;height:auto}.esb-how-accordion .hac-p{min-height:64px}.esb-how-accordion .hac-p>b{writing-mode:horizontal-tb;rotate:none;left:20px;top:20px;bottom:auto;font-size:18px}.esb-how-accordion .hac-body{position:relative;display:none;min-width:0;padding:20px}.esb-how-accordion .hac-p:has(input:checked) .hac-body{display:flex;gap:16px}.esb-how-accordion .hac-body strong{font-size:22px}.esb-how-accordion .hac-body span{font-size:17px}}
`
  ),

  b(
    'how-itinerary',
    'how',
    'Passo a passo num recibo',
    'how-it-works-itinerary-on-a-slip',
    `
<div class="hit-grid">
  <div class="hit-copy"><h2 class="esb-d">Sua semana com a gente</h2><p class="esb-soft">Um parágrafo curto sobre o que acontece em cada dia, sem jargão.</p></div>
  <div class="hit-slip">
    <h3>Segunda</h3>
    <p><span>Conversa inicial</span><i></i><span>30 min</span></p>
    <p><span>Lista do que precisa</span><i></i><span>1 dia</span></p>
    <h3>Quarta</h3>
    <p><span>Primeira versão</span><i></i><span>2 dias</span></p>
    <p><span>Seus ajustes</span><i></i><span>1 dia</span></p>
    <h3>Sexta</h3>
    <p><span>Revisão final</span><i></i><span>2 h</span></p>
    <p><span>Tudo no ar</span><i></i><span>10 min</span></p>
    <p class="hit-total"><span>Pronto e funcionando</span><span>5 dias</span></p>
  </div>
</div>`,
    `
.esb-how-itinerary{background:var(--esb-accent);color:var(--esb-accent-ink);padding-block:clamp(80px,14vh,140px)}
.esb-how-itinerary .hit-grid{display:grid;grid-template-columns:5fr 1fr 5fr 1fr;align-items:start}
.esb-how-itinerary .hit-copy h2{font-size:clamp(40px,4.4vw,68px);line-height:1;letter-spacing:-.03em}
.esb-how-itinerary .hit-copy p{margin-top:20px;max-width:30ch;font-size:18px;color:inherit;opacity:.8}
.esb-how-itinerary .hit-slip{grid-column:3;max-width:480px;background:var(--esb-bg);color:var(--esb-ink);padding:24px 28px 52px;font-size:16px;font-variant-numeric:tabular-nums;clip-path:polygon(0 0,100% 0,100% calc(100% - 10px),95% 100%,90% calc(100% - 10px),85% 100%,80% calc(100% - 10px),75% 100%,70% calc(100% - 10px),65% 100%,60% calc(100% - 10px),55% 100%,50% calc(100% - 10px),45% 100%,40% calc(100% - 10px),35% 100%,30% calc(100% - 10px),25% 100%,20% calc(100% - 10px),15% 100%,10% calc(100% - 10px),5% 100%,0 calc(100% - 10px))}
.esb-how-itinerary h3{font-size:16px;font-weight:700;margin:28px 0 10px}
.esb-how-itinerary h3:first-child{margin-top:4px}
.esb-how-itinerary .hit-slip p{display:flex;align-items:baseline;gap:8px;padding:5px 0}
.esb-how-itinerary .hit-slip p i{flex:1;min-width:20px;height:4px;background:radial-gradient(circle,currentColor 1.6px,transparent 2px) 0 0/10px 4px repeat-x;opacity:.45}
.esb-how-itinerary .hit-total{justify-content:space-between;margin:28px -28px 0;padding:0 28px!important;min-height:44px;align-items:center!important;background:var(--esb-ink);color:var(--esb-bg);font-weight:600}
@media (max-width:760px){.esb-how-itinerary .hit-grid{grid-template-columns:1fr;gap:40px}.esb-how-itinerary .hit-slip{grid-column:1;max-width:none;margin-inline:-4px}}
`
  ),

  b(
    'how-call-response',
    'how',
    'Você pede, a gente responde',
    'how-it-works-call-and-response-column',
    `
<div class="hcr2-col">
  <h2 class="esb-d">Na prática</h2>
  <div class="hcr2-x"><p class="hcr2-say">Primeiro, conte o que você precisa.</p><div class="hcr2-call">Quero um site para a minha padaria, com cardápio e pedido pelo WhatsApp.</div><div class="hcr2-resp" data-ui><b>Recebido</b><span>Vamos montar: página inicial, cardápio e botão de pedido.</span></div></div>
  <div class="hcr2-x"><p class="hcr2-say">Depois, aprove a primeira versão.</p><div class="hcr2-call">Pode deixar o cardápio com fotos maiores?</div><div class="hcr2-resp" data-ui><b>Ajustado</b><span>Fotos maiores no cardápio. Nova versão pronta para você ver.</span></div></div>
  <div class="hcr2-x"><p class="hcr2-say">Então, é só publicar.</p><div class="hcr2-call">Tudo certo, pode colocar no ar.</div><div class="hcr2-resp hcr2-final" data-ui><b>No ar</b><div class="hcr2-sum"><span><small>Endereço</small>suapadaria.com.br</span><span><small>Prazo</small>5 dias</span><span><small>Pedidos hoje</small>12</span></div></div></div>
</div>`,
    `
.esb-how-call-response{padding-block:clamp(80px,14vh,150px)}
.esb-how-call-response .hcr2-col{width:min(100%,560px);margin-left:25%}
.esb-how-call-response h2{font-size:28px;margin-bottom:56px}
.esb-how-call-response .hcr2-x+.hcr2-x{margin-top:88px}
.esb-how-call-response .hcr2-say{font-size:20px;font-weight:500}
.esb-how-call-response .hcr2-call{margin-top:16px;padding:20px;border-radius:8px;background:var(--esb-tone);font-size:16px}
.esb-how-call-response .hcr2-call::after{content:"";display:inline-block;width:2px;height:1.1em;margin-left:2px;vertical-align:text-bottom;background:currentColor;opacity:.5}
.esb-how-call-response .hcr2-resp{margin:16px 0 0 56px;padding:16px 20px;border-radius:8px;border:1px solid var(--esb-tone2);background:var(--esb-bg);display:grid;gap:4px;font-size:15px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.esb-how-call-response .hcr2-resp b{font-size:13px;color:var(--esb-accent)}
.esb-how-call-response .hcr2-final{width:min(760px,calc(100vw - 25vw - 56px - 48px))}
.esb-how-call-response .hcr2-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:8px}
.esb-how-call-response .hcr2-sum span{display:grid;font-size:20px;font-weight:600}
.esb-how-call-response .hcr2-sum small{font-size:13px;font-weight:400;color:var(--esb-soft)}
@media (max-width:760px){.esb-how-call-response .hcr2-col{margin-left:0}.esb-how-call-response .hcr2-resp{margin-left:0;margin-top:24px;background:var(--esb-tone)}.esb-how-call-response .hcr2-final{width:auto}.esb-how-call-response .hcr2-sum{grid-template-columns:1fr}}
`
  ),
];

export const STATS2 = [
  b(
    'stats-one-figure',
    'stats',
    'Um número que ocupa a tela',
    'stats-one-figure-owns-the-screen',
    `
<h2 class="sof-h esb-d">Clientes que voltam</h2>
<div class="sof-fig"><p class="esb-d">96<sup>%</sup></p><span>dos clientes renovaram no segundo ano. Medido entre janeiro e dezembro de {{year}}, em 1.240 contas.</span></div>
<small class="sof-src esb-soft">Fonte: seus dados</small>`,
    `
.esb-stats-one-figure{min-height:90svh;display:flex;flex-direction:column;padding-block:64px 40px}
.esb-stats-one-figure .sof-h{font-size:clamp(28px,3vw,44px);line-height:1.1;max-width:20ch}
.esb-stats-one-figure .sof-fig{margin-top:auto;padding-top:24vh}
.esb-stats-one-figure .sof-fig p{font-size:clamp(150px,23vw,380px);line-height:.8;letter-spacing:-.05em;font-weight:700;font-variant-numeric:lining-nums}
.esb-stats-one-figure sup{font-size:.33em;vertical-align:top;position:relative;top:.06em;margin-left:.04em;letter-spacing:0}
.esb-stats-one-figure .sof-fig span{display:block;margin-top:24px;max-width:32ch;font-size:17px}
.esb-stats-one-figure .sof-src{align-self:flex-end;font-size:15px}
@media (max-width:640px){.esb-stats-one-figure{min-height:80svh}.esb-stats-one-figure .sof-fig p{font-size:46vw}.esb-stats-one-figure .sof-fig span{max-width:80%}}
`
  ),

  b(
    'stats-photo-tiles',
    'stats',
    'Foto grande e dois números coloridos',
    'stats-photograph-with-figure-tiles',
    `
<h2 class="spt-h esb-d">O que muda</h2>
<div class="spt-grid">
  <img class="esb-ph spt-ph" src="{{img:foto quadrada}}" alt="">
  <div class="spt-t spt-a"><strong class="esb-d">3x</strong><span>mais pedidos no primeiro trimestre de uso</span></div>
  <div class="spt-t spt-b"><strong class="esb-d">-40%</strong><span>de tempo gasto com tarefas repetidas</span></div>
</div>`,
    `
.esb-stats-photo-tiles{padding:clamp(64px,10vh,120px) 0 0}
.esb-stats-photo-tiles .spt-h{font-size:clamp(28px,2.8vw,40px);margin:0 clamp(20px,4vw,48px) 40px}
.esb-stats-photo-tiles .spt-grid{display:grid;grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr;height:66vw;max-height:960px}
.esb-stats-photo-tiles .spt-ph{grid-row:1/3;border-radius:0}
.esb-stats-photo-tiles .spt-t{padding:28px;display:flex;flex-direction:column;gap:12px}
.esb-stats-photo-tiles .spt-a{background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-stats-photo-tiles .spt-b{background:var(--esb-ink);color:var(--esb-bg)}
.esb-stats-photo-tiles strong{font-size:clamp(56px,5.6vw,96px);line-height:1;letter-spacing:-.03em}
.esb-stats-photo-tiles .spt-t span{font-size:17px;max-width:22ch}
@media (max-width:640px){.esb-stats-photo-tiles .spt-grid{grid-template-columns:1fr 1fr;grid-template-rows:auto 50vw;height:auto}.esb-stats-photo-tiles .spt-ph{grid-column:1/3;grid-row:1;aspect-ratio:4/3;height:auto}.esb-stats-photo-tiles .spt-t{padding:16px}.esb-stats-photo-tiles strong{font-size:13vw}.esb-stats-photo-tiles .spt-t span{font-size:15px}}
`
  ),
];

export const TESTIMONIALS2 = [
  b(
    'testi-over-photo',
    'testimonial',
    'Depoimento direto sobre a foto',
    'testimonial-quote-over-photograph',
    `
<img class="esb-ph top-bg" src="{{img:foto da cliente}}" alt="">
<figure class="top-fig"><blockquote class="esb-d">“Cole aqui um depoimento real, com as palavras do cliente. Concreto e curto.”</blockquote><figcaption><b>Nome da Pessoa</b><span>Cargo, cidade</span></figcaption></figure>`,
    `
.esb-testi-over-photo{min-height:90svh;display:flex;align-items:flex-end;color:#fff;padding-bottom:64px}
.esb-testi-over-photo .top-bg{position:absolute;inset:0;filter:brightness(.7)}
.esb-testi-over-photo .top-fig{position:relative;display:grid;grid-template-columns:9fr 3fr;align-items:last baseline;gap:24px;width:100%}
.esb-testi-over-photo blockquote{font-size:clamp(32px,5vw,80px);line-height:1;letter-spacing:-.02em;max-width:18ch}
.esb-testi-over-photo figcaption{text-align:right;font-size:16px;display:grid}
.esb-testi-over-photo figcaption b{font-weight:600}
@media (max-width:640px){.esb-testi-over-photo{min-height:80svh;padding-bottom:32px}.esb-testi-over-photo .top-fig{grid-template-columns:1fr}.esb-testi-over-photo blockquote{font-size:9vw}.esb-testi-over-photo figcaption{text-align:left;display:flex;gap:8px;font-size:15px}}
`
  ),

  b(
    'testi-letter',
    'testimonial',
    'Depoimento como uma carta',
    'testimonial-letter-reading-column',
    `
<div class="tlt-grid">
  <img class="esb-ph tlt-ph" src="{{img:retrato}}" alt="">
  <div class="tlt-col">
    <p class="tlt-open esb-d">A primeira frase do depoimento vai aqui, em destaque.</p>
    <p>Depois vem o resto, em parágrafos normais. Peça ao cliente que conte como era antes, o que fez ele procurar você e o que mudou.</p>
    <p>Detalhes concretos convencem mais que elogios: quanto tempo economizou, o que deixou de dar dor de cabeça, quem percebeu a diferença.</p>
    <p>Um fechamento simples, do jeito que a pessoa falaria.</p>
    <div class="tlt-sign"><b>Nome da Pessoa</b><span>Cargo, empresa ou cidade</span></div>
  </div>
</div>`,
    `
.esb-testi-letter{padding-block:140px}
.esb-testi-letter .tlt-grid{display:grid;grid-template-columns:4fr 8fr}
.esb-testi-letter .tlt-ph{width:120px;height:120px}
.esb-testi-letter .tlt-col{max-width:36ch;font-size:clamp(17px,1.3vw,19px);line-height:1.55}
.esb-testi-letter .tlt-col p+p{margin-top:20px}
.esb-testi-letter .tlt-open{font-size:clamp(24px,2.2vw,32px);line-height:1.2;font-weight:500}
.esb-testi-letter .tlt-sign{margin-top:40px;display:grid;font-size:16px}
.esb-testi-letter .tlt-sign span{color:var(--esb-soft)}
@media (max-width:640px){.esb-testi-letter{padding-block:96px}.esb-testi-letter .tlt-grid{grid-template-columns:1fr;gap:24px}.esb-testi-letter .tlt-ph{width:96px;height:96px}}
`
  ),
];

export const PROOF2 = [
  b(
    'proof-marquee',
    'proof',
    'Nomes correndo de ponta a ponta',
    'proof-names-off-both-edges',
    `
<div class="pmq-band" aria-hidden="true"><div class="pmq-track esb-d"><span>Empresa Um</span><span>Empresa Dois</span><span>Empresa Três</span><span>Empresa Quatro</span><span>Empresa Cinco</span><span>Empresa Um</span><span>Empresa Dois</span><span>Empresa Três</span><span>Empresa Quatro</span><span>Empresa Cinco</span></div></div>
<p class="pmq-note">Empresas que já confiam na gente: Empresa Um, Empresa Dois, Empresa Três, Empresa Quatro e Empresa Cinco.</p>`,
    `
.esb-proof-marquee{padding:0 0 40px}
.esb-proof-marquee .pmq-band{height:34vh;min-height:200px;display:flex;align-items:center;background:var(--esb-accent);color:var(--esb-accent-ink);overflow:hidden}
.esb-proof-marquee .pmq-track{display:flex;width:max-content;font-size:8vw;font-weight:700;letter-spacing:-.02em;white-space:nowrap;animation:esb-pmq 40s linear infinite}
.esb-proof-marquee .pmq-track span::after{content:"";display:inline-block;width:.24em;height:.24em;margin:0 .5em;border-radius:50%;background:currentColor;vertical-align:middle}
.esb-proof-marquee .pmq-note{margin:24px clamp(20px,4vw,48px) 0;font-size:18px;max-width:60ch}
@keyframes esb-pmq{to{transform:translateX(-50%)}}
@media (max-width:640px){.esb-proof-marquee .pmq-band{height:22vh;min-height:140px}.esb-proof-marquee .pmq-track{font-size:15vw}.esb-proof-marquee .pmq-note{font-size:16px;margin-inline:20px}}
`
  ),

  b(
    'proof-tiles',
    'proof',
    'Marcas grandes em blocos',
    'proof-large-marks-on-tiles',
    `
<div class="ptl-grid">
  <div class="ptl-t ptl-head"><h2 class="esb-d">Quem confia na gente</h2></div>
  <div class="ptl-t"><b>Empresa Um</b></div><div class="ptl-t"><b>Empresa Dois</b></div>
  <div class="ptl-t"><b>Empresa Três</b></div><div class="ptl-t"><b>Empresa Quatro</b></div><div class="ptl-t"><b>Empresa Cinco</b></div><div class="ptl-t"><b>Empresa Seis</b></div>
</div>`,
    `
.esb-proof-tiles{padding-block:clamp(72px,12vh,140px)}
.esb-proof-tiles .ptl-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.esb-proof-tiles .ptl-t{aspect-ratio:3/2;padding:24px;background:var(--esb-tone);border-radius:var(--esb-radius)}
.esb-proof-tiles .ptl-head{grid-column:span 2;aspect-ratio:auto;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-proof-tiles .ptl-head h2{font-size:clamp(28px,3vw,48px);line-height:1;letter-spacing:-.02em;max-width:12ch}
.esb-proof-tiles .ptl-t b{font-family:var(--esb-display);font-size:clamp(22px,2.2vw,32px);line-height:1.1}
@media (max-width:640px){.esb-proof-tiles .ptl-grid{grid-template-columns:1fr 1fr;gap:6px}.esb-proof-tiles .ptl-head{min-height:120px}.esb-proof-tiles .ptl-t{padding:16px}.esb-proof-tiles .ptl-t b{font-size:20px}}
`
  ),
];
