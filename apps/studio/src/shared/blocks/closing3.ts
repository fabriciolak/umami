import { b } from './base';

// Third batch: the rest of pricing, faq, proof, cta and footer (taste-skill blueprints, MIT).
// Interactive bits use radios/details + :has(), so they work on the published page with no script.

const SR = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
const ARROW = `<svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true"><path d="M12 36 36 12M16 12h20v20"/></svg>`;

export const PRICING3 = [
  b(
    'price-figure',
    'pricing',
    'Preço gigante, plano único',
    'pricing-price-as-display-figure',
    `
<div class="pfg-grid" id="precos">
  <div class="pfg-copy"><h2 class="esb-d">Um plano, tudo incluso</h2><p>Um parágrafo curto: para quem é, o que resolve e por que não precisa de mais nada.</p></div>
  <div class="pfg-fig">
    <p class="pfg-num esb-d"><sup>R$</sup>49<small>por mês</small></p>
    <img class="esb-ph pfg-obj" src="{{img:produto}}" alt="">
    <ul><li>Configuração no mesmo dia</li><li>Suporte em até 2 horas</li><li>Relatórios toda semana</li><li>Cancele quando quiser</li></ul>
    <a class="esb-btn" href="#comecar">{{cta}}</a>
  </div>
</div>`,
    `
.esb-price-figure{min-height:80svh;display:grid;align-items:center;padding-block:96px}
.esb-price-figure .pfg-grid{display:grid;grid-template-columns:4fr 1fr 7fr;align-items:start}
.esb-price-figure .pfg-copy h2{font-size:clamp(28px,2.6vw,36px);line-height:1.05;margin-bottom:16px}
.esb-price-figure .pfg-copy p{font-size:17px;max-width:34ch}
.esb-price-figure .pfg-fig{grid-column:3;position:relative;display:grid;justify-items:start;gap:28px}
.esb-price-figure .pfg-num{position:relative;z-index:0;font-size:clamp(120px,16vw,240px);line-height:.85;letter-spacing:-.05em;font-weight:700}
.esb-price-figure .pfg-num sup{font-size:.5em;vertical-align:top;position:relative;top:.05em;letter-spacing:-.02em}
.esb-price-figure .pfg-num small{font-size:18px;letter-spacing:0;font-weight:400;margin-left:8px}
.esb-price-figure .pfg-obj{position:absolute;z-index:1;top:-4%;left:min(48vw,520px);width:clamp(120px,14vw,220px);height:auto;aspect-ratio:1;border-radius:var(--esb-radius)}
.esb-price-figure ul{display:grid;gap:4px;font-size:18px}
.esb-price-figure .esb-btn{border-radius:0}
@media (max-width:760px){.esb-price-figure .pfg-grid{grid-template-columns:1fr;gap:40px}.esb-price-figure .pfg-fig{grid-column:1}.esb-price-figure .pfg-num{font-size:34vw}.esb-price-figure .pfg-obj{left:auto;right:0;width:33vw}.esb-price-figure ul{font-size:17px}.esb-price-figure .esb-btn{width:100%}}
`
  ),

  b(
    'price-sentence',
    'pricing',
    'O preço dentro de uma frase',
    'pricing-one-sentence-price',
    `
<h2 class="pst-s esb-d" id="precos">Tudo isso por <span class="pst-p">R$ 49</span> ao mês.</h2>
<div class="pst-row"><p>Inclui configuração, suporte em até 2 horas e relatórios toda semana. Sem taxa escondida.</p><div class="pst-act"><a class="esb-btn" href="#comecar">{{cta}}</a><a class="esb-link" href="#anual">Ou R$ 490 por ano</a></div></div>`,
    `
.esb-price-sentence{min-height:80svh;display:flex;flex-direction:column;justify-content:center;background:var(--esb-tone);padding-block:96px}
.esb-price-sentence .pst-s{font-size:clamp(48px,8.5vw,150px);line-height:.95;letter-spacing:-.04em;font-weight:700;max-width:12em}
.esb-price-sentence .pst-p{background:var(--esb-accent);color:var(--esb-accent-ink);padding:0 .15em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.esb-price-sentence .pst-row{display:flex;justify-content:space-between;align-items:flex-start;gap:32px;margin-top:64px}
.esb-price-sentence .pst-row p{font-size:20px;max-width:40ch}
.esb-price-sentence .pst-act{display:grid;gap:12px;justify-items:end}
.esb-price-sentence .esb-btn{border-radius:0}
@media (max-width:640px){.esb-price-sentence .pst-s{font-size:11vw}.esb-price-sentence .pst-p{display:inline-block}.esb-price-sentence .pst-row{flex-direction:column}.esb-price-sentence .pst-row p{font-size:17px}.esb-price-sentence .pst-act{justify-items:stretch;width:100%;text-align:center}}
`
  ),

  b(
    'price-menu',
    'pricing',
    'Preços como cardápio de restaurante',
    'pricing-menu-list',
    `
<div class="pmn-grid" id="precos">
  <div class="pmn-side"><h2 class="esb-d">Serviços e valores</h2><img class="esb-ph" src="{{img:foto 4:5}}" alt=""></div>
  <div class="pmn-cols">
    <div class="pmn-g"><h3>Para começar <small>R$</small></h3>
      <div class="pmn-i"><p><span>Consulta inicial</span><span>90</span></p><small>Uma linha sobre o que está incluso.</small></div>
      <div class="pmn-i"><p><span>Avaliação completa</span><span>180</span></p><small>Uma linha sobre o que está incluso.</small></div>
      <div class="pmn-i"><p><span>Plano personalizado</span><span>240</span></p><small>Uma linha sobre o que está incluso.</small></div>
    </div>
    <div class="pmn-g"><h3>Acompanhamento <small>R$</small></h3>
      <div class="pmn-i"><p><span>Sessão avulsa</span><span>120</span></p><small>Uma linha sobre o que está incluso.</small></div>
      <div class="pmn-i"><p><span>Pacote com 4</span><span>420</span></p><small>Uma linha sobre o que está incluso.</small></div>
      <div class="pmn-i"><p><span>Pacote com 10</span><span>950</span></p><small>Uma linha sobre o que está incluso.</small></div>
    </div>
  </div>
</div>`,
    `
.esb-price-menu{padding-block:clamp(80px,14vh,150px)}
.esb-price-menu .pmn-grid{display:grid;grid-template-columns:3fr 1fr 8fr;align-items:start}
.esb-price-menu h2{font-size:clamp(30px,3vw,40px);line-height:1.05}
.esb-price-menu .pmn-side img{margin-top:32px;aspect-ratio:4/5;height:auto}
.esb-price-menu .pmn-cols{grid-column:3;display:grid;grid-template-columns:1fr 1fr;gap:0 64px}
.esb-price-menu h3{font-size:24px;font-weight:500;margin:0 0 22px}
.esb-price-menu h3 small{font-size:15px;color:var(--esb-soft);font-weight:400}
.esb-price-menu .pmn-i+.pmn-i{margin-top:22px}
.esb-price-menu .pmn-i p{display:flex;justify-content:space-between;gap:16px;font-size:19px;font-variant-numeric:tabular-nums}
.esb-price-menu .pmn-i small{display:block;font-size:16px;color:var(--esb-soft);max-width:36ch}
@media (max-width:760px){.esb-price-menu .pmn-grid{grid-template-columns:1fr;gap:32px}.esb-price-menu h2{font-size:28px}.esb-price-menu .pmn-side img{width:60%}.esb-price-menu .pmn-cols{grid-column:1;grid-template-columns:1fr;gap:40px}.esb-price-menu h3{font-size:20px}.esb-price-menu .pmn-i p{font-size:17px}}
`
  ),

  b(
    'price-index',
    'pricing',
    'Lista de planos, o preço muda ao escolher',
    'pricing-plan-index-live-figure',
    `
<div class="pix-grid" id="precos">
  <div class="pix-names" role="radiogroup" aria-label="Planos">
    <label><input type="radio" name="pix-{{uid}}"><span class="esb-d">Básico</span></label>
    <label><input type="radio" name="pix-{{uid}}" checked><span class="esb-d">Completo</span></label>
    <label><input type="radio" name="pix-{{uid}}"><span class="esb-d">Equipe</span></label>
  </div>
  <div class="pix-stage">
    <div class="pix-s"><p class="pix-price esb-d">R$29<small>/mês</small></p><p>Para quem está começando: o painel completo, relatórios mensais e suporte por e-mail.</p><a class="esb-btn" href="#comecar">Escolher Básico</a></div>
    <div class="pix-s"><p class="pix-price esb-d">R$59<small>/mês</small></p><p>O mais escolhido: tudo do Básico, relatórios semanais, alertas e suporte em até 2 horas.</p><a class="esb-btn" href="#comecar">Escolher Completo</a></div>
    <div class="pix-s"><p class="pix-price esb-d">R$129<small>/mês</small></p><p>Para times: até 15 pessoas, permissões, integrações e um gerente dedicado.</p><a class="esb-btn" href="#comecar">Escolher Equipe</a></div>
  </div>
</div>`,
    `
.esb-price-index{padding-block:clamp(80px,14vh,150px)}
.esb-price-index .pix-grid{display:grid;grid-template-columns:6fr 1fr 5fr;align-items:start}
.esb-price-index .pix-names{display:grid}
.esb-price-index label{position:relative;cursor:pointer;font-size:clamp(40px,5vw,84px);line-height:1.1;font-weight:700;letter-spacing:-.03em;color:var(--esb-soft);padding-left:.5em;transition:color .2s}
.esb-price-index label input{${SR}}
.esb-price-index label:has(input:checked){color:var(--esb-ink)}
.esb-price-index label:has(input:checked)::before{content:"";position:absolute;left:0;top:.42em;width:.3em;height:.3em;border-radius:50%;background:var(--esb-accent)}
.esb-price-index label:has(input:focus-visible){outline:2px solid var(--esb-accent);outline-offset:4px}
.esb-price-index .pix-stage{grid-column:3;display:grid}
.esb-price-index .pix-s{grid-area:1/1;display:grid;gap:20px;justify-items:start;opacity:0;visibility:hidden;transition:opacity .2s,visibility .2s}
.esb-price-index .pix-grid:has(label:nth-child(1) input:checked) .pix-s:nth-child(1),.esb-price-index .pix-grid:has(label:nth-child(2) input:checked) .pix-s:nth-child(2),.esb-price-index .pix-grid:has(label:nth-child(3) input:checked) .pix-s:nth-child(3){opacity:1;visibility:visible}
.esb-price-index .pix-price{font-size:clamp(56px,9vw,150px);line-height:.9;letter-spacing:-.04em;font-weight:700}
.esb-price-index .pix-price small{font-size:18px;font-weight:400;letter-spacing:0;margin-left:6px}
.esb-price-index .pix-s p:not(.pix-price){font-size:18px;max-width:36ch}
.esb-price-index .esb-btn{border-radius:0}
@media (max-width:760px){.esb-price-index .pix-grid{grid-template-columns:1fr;gap:32px}.esb-price-index .pix-stage{grid-column:1}.esb-price-index label{font-size:10vw}.esb-price-index .pix-price{font-size:20vw}.esb-price-index .esb-btn{width:100%}}
`
  ),

  b(
    'price-steps',
    'pricing',
    'Três planos em degraus coloridos',
    'pricing-stepped-colour-tiles',
    `
<div class="psp-row" id="precos">
  <h2 class="psp-h esb-d">Escolha o tamanho certo</h2>
  <div class="psp-t"><b>Básico</b><strong class="esb-d">R$29</strong><ul><li>1 pessoa</li><li>5 projetos</li></ul><a href="#comecar">Escolher →</a></div>
  <div class="psp-t"><b>Completo</b><strong class="esb-d">R$59</strong><ul><li>3 pessoas</li><li>Projetos ilimitados</li><li>Relatório semanal</li><li>Suporte em 2 horas</li></ul><a href="#comecar">{{cta}} →</a></div>
  <div class="psp-t"><b>Equipe</b><strong class="esb-d">R$129</strong><ul><li>Até 15 pessoas</li><li>Projetos ilimitados</li><li>Relatório diário</li><li>Integrações</li><li>Permissões</li><li>Gerente dedicado</li></ul><a href="#comecar">Escolher →</a></div>
</div>`,
    `
.esb-price-steps{padding-block:clamp(80px,14vh,150px)}
.esb-price-steps .psp-row{position:relative;display:grid;grid-template-columns:repeat(3,1fr);align-items:end;gap:8px}
.esb-price-steps .psp-h{position:absolute;top:0;left:0;width:60%;font-size:clamp(34px,4vw,64px);line-height:1;letter-spacing:-.03em}
.esb-price-steps .psp-t{position:relative;display:flex;flex-direction:column;gap:6px;padding:28px 28px 92px;border-radius:var(--esb-radius);overflow:hidden;--c:var(--esb-tone2);background:var(--c);color:var(--esb-ink)}
.esb-price-steps .psp-t:nth-of-type(1){height:360px}
.esb-price-steps .psp-t:nth-of-type(2){height:480px;--c:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-price-steps .psp-t:nth-of-type(3){height:600px;--c:var(--esb-ink);color:var(--esb-bg)}
.esb-price-steps .psp-t b{font-size:28px}
.esb-price-steps .psp-t strong{font-size:56px;line-height:1;letter-spacing:-.03em;margin-bottom:12px}
.esb-price-steps .psp-t ul{font-size:17px;line-height:1.6}
.esb-price-steps .psp-t a{position:absolute;inset:auto 0 0;height:64px;display:flex;align-items:center;padding:0 28px;background:color-mix(in srgb,var(--c) 78%,#000);font-weight:600;text-decoration:none}
.esb-price-steps .psp-t a:hover{background:color-mix(in srgb,var(--c) 65%,#000)}
@media (max-width:760px){.esb-price-steps .psp-row{grid-template-columns:1fr}.esb-price-steps .psp-h{position:static;width:auto;font-size:9vw;margin-bottom:24px}.esb-price-steps .psp-t{height:auto!important}.esb-price-steps .psp-t strong{font-size:44px}}
`
  ),
];

export const FAQ3 = [
  b(
    'faq-reading',
    'faq',
    'Perguntas como texto corrido',
    'faq-open-two-column-reading',
    `
<div class="frd-grid" id="perguntas">
  <h2 class="esb-d">Dúvidas comuns</h2>
  <div class="frd-text">
    <p><b>Quanto tempo leva para começar?</b> Responda de forma direta, como você falaria no balcão. Uma ou duas frases.</p>
    <p><b>Posso cancelar quando quiser?</b> Sim. Diga como funciona e se há alguma condição.</p>
    <p><b>Tem período de teste?</b> Responda de forma direta, sem rodeio.</p>
    <p><b>Como funciona o suporte?</b> Por onde a pessoa fala, em que horário e em quanto tempo recebe resposta.</p>
    <p><b>Quais formas de pagamento?</b> Pix, cartão ou boleto. Diga se tem desconto em alguma.</p>
    <p><b>Funciona no celular?</b> Responda de forma direta, sem rodeio.</p>
    <p><b>Meus dados ficam seguros?</b> Explique em uma frase onde ficam e quem tem acesso.</p>
    <p><b>Emite nota fiscal?</b> Responda de forma direta, sem rodeio.</p>
    <p><b>Atende minha cidade?</b> Diga onde atende e se existe atendimento à distância.</p>
    <p><b>Posso trocar de plano?</b> Sim, a qualquer momento. Diga como fica a cobrança.</p>
  </div>
</div>`,
    `
.esb-faq-reading{padding-block:clamp(80px,14vh,140px)}
.esb-faq-reading .frd-grid{display:grid;grid-template-columns:3fr 1fr 8fr;align-items:start}
.esb-faq-reading h2{font-size:clamp(26px,2.4vw,32px);line-height:1.1}
.esb-faq-reading .frd-text{grid-column:3;columns:2;column-gap:56px;font-size:17px;line-height:1.55}
.esb-faq-reading .frd-text p{break-inside:avoid;margin-bottom:20px}
.esb-faq-reading .frd-text b{font-weight:600}
@media (max-width:760px){.esb-faq-reading .frd-grid{grid-template-columns:1fr;gap:24px}.esb-faq-reading h2{font-size:24px}.esb-faq-reading .frd-text{grid-column:1;columns:1;font-size:16px}.esb-faq-reading .frd-text p{margin-bottom:18px}}
`
  ),

  b(
    'faq-indented',
    'faq',
    'Título largo, perguntas recuadas',
    'faq-wide-heading-indented-list',
    `
<h2 class="fin-h esb-d" id="perguntas">Antes de você perguntar</h2>
<div class="fin-list">
  <details><summary>Quanto tempo leva para começar?<i></i></summary><p>Responda de forma direta, como você falaria pessoalmente. Duas ou três frases bastam.</p></details>
  <details><summary>Posso cancelar quando quiser?<i></i></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
  <details><summary>Tem período de teste?<i></i></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
  <details><summary>Como funciona o suporte?<i></i></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
  <details><summary>Quais formas de pagamento?<i></i></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
  <details><summary>Funciona no celular?<i></i></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
</div>`,
    `
.esb-faq-indented{padding-block:clamp(80px,14vh,150px)}
.esb-faq-indented .fin-h{font-size:clamp(40px,5.5vw,96px);line-height:1;letter-spacing:-.03em;max-width:14em}
.esb-faq-indented .fin-list{margin:80px 0 0 33.3%;display:grid;gap:12px}
.esb-faq-indented details{margin:0 -24px;padding:12px 24px;border-radius:var(--esb-radius);transition:background .25s}
.esb-faq-indented details[open]{background:var(--esb-tone)}
.esb-faq-indented summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:44px;font-size:clamp(19px,1.7vw,24px);cursor:pointer}
.esb-faq-indented summary::-webkit-details-marker{display:none}
.esb-faq-indented summary i{width:11px;height:11px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;rotate:45deg;translate:0 -3px;transition:rotate .25s;flex:none}
.esb-faq-indented details[open] summary i{rotate:225deg;translate:0 3px}
.esb-faq-indented details p{padding:8px 0 12px;font-size:17px;max-width:48ch}
@media (max-width:760px){.esb-faq-indented .fin-h{font-size:10vw}.esb-faq-indented .fin-list{margin:48px 0 0}.esb-faq-indented details{margin:0 calc(-1 * clamp(20px,4vw,48px));padding:8px clamp(20px,4vw,48px);border-radius:0}.esb-faq-indented details p{font-size:16px}}
`
  ),

  b(
    'faq-pane',
    'faq',
    'Perguntas à esquerda, resposta grande à direita',
    'faq-question-index-answer-pane',
    `
<div class="fpn-grid" id="perguntas">
  <div class="fpn-q" role="radiogroup" aria-label="Perguntas">
    <p class="esb-soft">Dúvidas comuns</p>
    <label><input type="radio" name="fpn-{{uid}}" checked><span>Quanto tempo leva para começar?</span></label>
    <label><input type="radio" name="fpn-{{uid}}"><span>Posso cancelar quando quiser?</span></label>
    <label><input type="radio" name="fpn-{{uid}}"><span>Tem período de teste?</span></label>
    <label><input type="radio" name="fpn-{{uid}}"><span>Como funciona o suporte?</span></label>
    <label><input type="radio" name="fpn-{{uid}}"><span>Quais formas de pagamento?</span></label>
    <label><input type="radio" name="fpn-{{uid}}"><span>Funciona no celular?</span></label>
  </div>
  <div class="fpn-a">
    <p>Em menos de três minutos. Você cria a conta, responde duas perguntas e já pode usar.</p>
    <p>Pode, a qualquer momento, direto no painel. Sem multa e sem precisar falar com ninguém.</p>
    <p>Sim: 14 dias com tudo liberado. Não pedimos cartão para testar.</p>
    <p>Por mensagem, de segunda a sábado. A primeira resposta chega em até 2 horas.</p>
    <p>Pix, cartão em até 12 vezes ou boleto. No Pix tem 5% de desconto.</p>
    <p>Funciona inteiro no celular, pelo navegador. Não precisa instalar nada.</p>
  </div>
</div>`,
    `
.esb-faq-pane{padding-block:clamp(80px,14vh,150px);overflow:clip}
.esb-faq-pane .fpn-grid{display:grid;grid-template-columns:5fr 1fr 6fr;align-items:start}
.esb-faq-pane .fpn-q{display:grid;gap:18px;font-size:18px}
.esb-faq-pane .fpn-q label{position:relative;display:flex;align-items:baseline;gap:14px;cursor:pointer;color:var(--esb-soft);transition:color .15s}
.esb-faq-pane .fpn-q label::before{content:"";flex:none;width:8px;height:8px;border-radius:50%;background:var(--esb-soft);translate:0 -2px;transition:background .15s}
.esb-faq-pane .fpn-q input{${SR}}
.esb-faq-pane .fpn-q label:hover,.esb-faq-pane .fpn-q label:has(input:checked){color:var(--esb-ink)}
.esb-faq-pane .fpn-q label:has(input:checked)::before{background:var(--esb-accent)}
.esb-faq-pane .fpn-q label:has(input:focus-visible){outline:2px solid var(--esb-accent);outline-offset:4px}
.esb-faq-pane .fpn-a{grid-column:3;position:sticky;top:120px;display:grid}
.esb-faq-pane .fpn-a p{grid-area:1/1;font-size:clamp(22px,2vw,28px);line-height:1.3;max-width:30ch;opacity:0;visibility:hidden;transition:opacity .15s,visibility .15s}
${[1, 2, 3, 4, 5, 6].map((i) => `.esb-faq-pane .fpn-grid:has(label:nth-of-type(${i}) input:checked) .fpn-a p:nth-child(${i})`).join(',')}{opacity:1;visibility:visible}
@media (max-width:760px){.esb-faq-pane .fpn-grid{grid-template-columns:1fr;gap:28px}.esb-faq-pane .fpn-a{grid-column:1;position:static;padding:20px;background:var(--esb-tone);border-radius:var(--esb-radius)}.esb-faq-pane .fpn-a p{font-size:19px}}
`
  ),

  b(
    'faq-cards',
    'faq',
    'Perguntas em fichas com abas',
    'faq-tabbed-index-cards',
    `
<h2 class="fcd-h esb-d" id="perguntas">Arquivo de dúvidas</h2>
<div class="fcd-stack">
  <details name="fcd-{{uid}}" open style="--i:0"><summary><span class="fcd-tab">Começo</span><span class="fcd-q">Quanto tempo leva para começar?</span></summary><p>Responda de forma direta, como você falaria pessoalmente. Duas ou três frases bastam.</p></details>
  <details name="fcd-{{uid}}" style="--i:1"><summary><span class="fcd-tab">Contrato</span><span class="fcd-q">Posso cancelar quando quiser?</span></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
  <details name="fcd-{{uid}}" style="--i:2"><summary><span class="fcd-tab">Teste</span><span class="fcd-q">Tem período de teste?</span></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
  <details name="fcd-{{uid}}" style="--i:3"><summary><span class="fcd-tab">Suporte</span><span class="fcd-q">Como funciona o suporte?</span></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
  <details name="fcd-{{uid}}" style="--i:4"><summary><span class="fcd-tab">Pagamento</span><span class="fcd-q">Quais formas de pagamento?</span></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
</div>`,
    `
.esb-faq-cards{padding-block:clamp(80px,14vh,150px)}
.esb-faq-cards .fcd-h,.esb-faq-cards .fcd-stack{margin-inline:16.6%}
.esb-faq-cards .fcd-h{font-size:clamp(34px,4vw,64px);line-height:1;letter-spacing:-.03em;margin-bottom:48px}
.esb-faq-cards details{--tw:200px;--tx:calc(var(--i) * 150px);position:relative;margin-top:-20px;padding:40px 28px 24px;background:var(--esb-tone2);clip-path:polygon(var(--tx) 0,calc(var(--tx) + var(--tw)) 0,calc(var(--tx) + var(--tw)) 40px,100% 40px,100% 100%,0 100%,0 40px,var(--tx) 40px);filter:drop-shadow(0 -1px 0 rgba(0,0,0,.06))}
.esb-faq-cards details:first-child{margin-top:0}
.esb-faq-cards details:nth-child(3n+2){background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-faq-cards details:nth-child(3n){background:var(--esb-tone)}
.esb-faq-cards summary{list-style:none;cursor:pointer;display:block;min-height:56px}
.esb-faq-cards summary::-webkit-details-marker{display:none}
.esb-faq-cards .fcd-tab{position:absolute;top:0;left:var(--tx);width:var(--tw);height:40px;display:flex;align-items:center;padding:0 18px;font-size:16px}
.esb-faq-cards .fcd-q{display:block;padding-top:16px;font-size:20px;font-weight:500}
.esb-faq-cards details p{font-size:17px;max-width:50ch;padding:8px 0 24px}
@media (max-width:760px){.esb-faq-cards .fcd-h,.esb-faq-cards .fcd-stack{margin-inline:0}.esb-faq-cards .fcd-h{font-size:9vw}.esb-faq-cards details{--tw:120px;--tx:calc(var(--i) * 48px);padding:40px 20px 16px}.esb-faq-cards .fcd-tab{padding:0 12px;font-size:14px}.esb-faq-cards .fcd-q{font-size:18px}.esb-faq-cards details p{font-size:16px}}
`
  ),
];

const NAMES = ['Empresa Um', 'Casa Azul', 'Studio Norte', 'Grupo Lima', 'Padaria Sol', 'Rede Vida', 'Clínica Mar', 'Café Prado', 'Loja Terra', 'Escola Viva', 'Ateliê Rosa', 'Banco Ponte'];

export const PROOF3 = [
  b(
    'proof-sentence',
    'proof',
    'Nomes numa frase só, um aceso por vez',
    'proof-names-run-on-sentence',
    `
<p class="prs-p esb-d"><b>Já trabalhamos com</b> ${NAMES.map((n, i) => `<span style="animation-delay:${i * 2}s">${n}</span>`).join(', ')}.</p>`,
    `
.esb-proof-sentence{padding-block:120px}
.esb-proof-sentence .prs-p{font-size:clamp(40px,5vw,76px);line-height:1;letter-spacing:-.02em;color:color-mix(in srgb,var(--esb-ink) 42%,var(--esb-bg))}
.esb-proof-sentence .prs-p b{color:var(--esb-ink);font-weight:inherit}
.esb-proof-sentence .prs-p span{animation:esb-prs ${NAMES.length * 2}s infinite}
@keyframes esb-prs{0%,1.5%{color:color-mix(in srgb,var(--esb-ink) 42%,var(--esb-bg))}3%,7%{color:var(--esb-ink)}9%,100%{color:color-mix(in srgb,var(--esb-ink) 42%,var(--esb-bg))}}
@media (max-width:640px){.esb-proof-sentence .prs-p{font-size:9vw}}
`
  ),

  b(
    'proof-columns',
    'proof',
    'Nomes em colunas de texto',
    'proof-plain-columns',
    `
<div class="esl-grid">
  <h2 class="esb-d">Quem confia</h2>
  <div class="esl-cols">
    <ul><li class="esb-soft">Clientes</li>${NAMES.slice(0, 7).map((n) => `<li>${n}</li>`).join('')}</ul>
    <ul><li class="esb-soft">Imprensa</li><li>Jornal da Cidade</li><li>Revista do Setor</li><li>Rádio Local</li><li>Portal de Notícias</li></ul>
    <ul><li class="esb-soft">Parceiros</li>${NAMES.slice(7).map((n) => `<li>${n}</li>`).join('')}</ul>
  </div>
</div>`,
    `
.esb-proof-columns{padding-block:120px}
.esb-proof-columns .esl-grid{display:grid;grid-template-columns:3fr 1fr 8fr;align-items:start}
.esb-proof-columns h2{font-size:clamp(26px,2.4vw,32px);line-height:1.1}
.esb-proof-columns .esl-cols{grid-column:3;display:grid;grid-template-columns:repeat(3,1fr);gap:32px;align-items:start;font-size:clamp(18px,1.5vw,22px);line-height:1.5}
@media (max-width:760px){.esb-proof-columns .esl-grid{grid-template-columns:1fr;gap:24px}.esb-proof-columns h2{font-size:26px}.esb-proof-columns .esl-cols{grid-column:1;grid-template-columns:1fr 1fr;gap:32px 20px;font-size:17px}}
`
  ),

  b(
    'proof-awards',
    'proof',
    'Prêmios e menções numa tabela limpa',
    'proof-recognition-table',
    `
<h2 class="paw-h esb-d"><span>Prêmios e</span><span>menções</span></h2>
<table class="paw-t">
  <tbody>
    <tr><td class="paw-y">2025</td><td>Projeto de exemplo</td><td>Prêmio do Setor</td><td>Ouro</td></tr>
    <tr><td></td><td>Campanha de exemplo</td><td>Revista Nacional</td><td>Destaque</td></tr>
    <tr class="paw-gap"><td colspan="4"></td></tr>
    <tr><td class="paw-y">2024</td><td>Serviço de exemplo</td><td>Associação Regional</td><td>Finalista</td></tr>
    <tr><td></td><td>Produto de exemplo</td><td>Jornal da Cidade</td><td>Matéria</td></tr>
    <tr><td></td><td>Loja de exemplo</td><td>Guia Local</td><td>Recomendado</td></tr>
    <tr class="paw-gap"><td colspan="4"></td></tr>
    <tr><td class="paw-y">2023</td><td>Projeto de exemplo</td><td>Prêmio do Setor</td><td>Prata</td></tr>
  </tbody>
</table>`,
    `
.esb-proof-awards{padding-block:clamp(80px,14vh,150px)}
.esb-proof-awards .paw-h{font-size:clamp(40px,5vw,84px);line-height:1;letter-spacing:-.03em;margin-bottom:72px}
.esb-proof-awards .paw-h span{display:block}
.esb-proof-awards .paw-h span+span{padding-left:16.6%}
.esb-proof-awards .paw-t{width:100%;border-collapse:collapse;font-size:17px}
.esb-proof-awards .paw-t td{padding:14px 12px;vertical-align:top}
.esb-proof-awards .paw-t td:first-child{width:16.6%;padding-left:0}
.esb-proof-awards .paw-t td:nth-child(2){width:33.3%}
.esb-proof-awards .paw-t td:last-child{text-align:right;width:16.6%}
.esb-proof-awards .paw-t tr:not(.paw-gap):nth-child(odd) td{background:var(--esb-tone)}
.esb-proof-awards .paw-gap td{height:28px;padding:0}
@media (max-width:640px){.esb-proof-awards .paw-h{font-size:11vw}.esb-proof-awards .paw-t,.esb-proof-awards .paw-t tbody,.esb-proof-awards .paw-t tr{display:block}.esb-proof-awards .paw-t tr{display:grid;grid-template-columns:1fr 1fr;padding:10px 12px}.esb-proof-awards .paw-t td{display:block;padding:0!important;width:auto!important;text-align:left!important;background:none!important}.esb-proof-awards .paw-t tr:not(.paw-gap):nth-child(odd){background:var(--esb-tone)}.esb-proof-awards .paw-t td:first-child{grid-column:1/-1;font-size:22px}.esb-proof-awards .paw-t td:first-child:empty{display:none}.esb-proof-awards .paw-t td:nth-child(2){grid-column:1/-1}.esb-proof-awards .paw-t td:nth-child(n+3){color:var(--esb-soft)}}
`
  ),

  b(
    'proof-guest-list',
    'proof',
    'Nomes impressos num cartão',
    'proof-printed-guest-list',
    `
<div class="pgl-card"><h2 class="esb-d">Com a confiança de</h2><img class="esb-ph" src="{{img:foto 16:9}}" alt=""><p>${NAMES.join(' · ').replace(/ · /g, '&nbsp;·&nbsp; ')}</p></div>`,
    `
.esb-proof-guest-list{background:var(--esb-accent);height:min(90svh,820px);padding-top:80px}
.esb-proof-guest-list .pgl-card{width:56vw;aspect-ratio:5/7;margin:0 auto;padding:56px;background:var(--esb-bg);color:var(--esb-ink);rotate:-1.5deg;text-align:center}
.esb-proof-guest-list h2{font-size:28px;margin-bottom:32px}
.esb-proof-guest-list img{aspect-ratio:16/9;height:auto;margin-bottom:32px}
.esb-proof-guest-list p{font-size:clamp(18px,1.5vw,22px);line-height:1.7}
@media (max-width:640px){.esb-proof-guest-list{height:auto;max-height:720px;padding-top:48px}.esb-proof-guest-list .pgl-card{width:92%;padding:28px;rotate:-1deg}.esb-proof-guest-list h2{font-size:22px}.esb-proof-guest-list p{font-size:17px}}
`
  ),
];

export const CTA3 = [
  b(
    'cta-giant-word',
    'cta',
    'A palavra gigante é o botão',
    'cta-giant-word-is-the-button',
    `
<a class="cgw-band" href="#comecar"><span class="cgw-say">Leva três minutos e você<br>já sai usando.</span><span class="cgw-arrow">${ARROW}</span><span class="cgw-word esb-d">Comece</span></a>`,
    `
.esb-cta-giant-word{padding:0}
.esb-cta-giant-word .cgw-band{position:relative;display:flex;flex-direction:column;justify-content:space-between;height:60svh;min-height:380px;padding:20px clamp(20px,4vw,48px) 24px;background:var(--esb-accent);color:var(--esb-accent-ink);text-decoration:none}
.esb-cta-giant-word .cgw-band:hover,.esb-cta-giant-word .cgw-band:focus-visible{background:var(--esb-accent-ink);color:var(--esb-accent);outline:none}
.esb-cta-giant-word .cgw-say{font-size:20px;max-width:30ch}
.esb-cta-giant-word .cgw-arrow{position:absolute;top:20px;right:clamp(20px,4vw,48px)}
.esb-cta-giant-word .cgw-word{font-size:clamp(96px,26vw,440px);line-height:.78;letter-spacing:-.06em;font-weight:900;white-space:nowrap}
@media (max-width:640px){.esb-cta-giant-word .cgw-band{height:46svh;min-height:300px}.esb-cta-giant-word .cgw-say{font-size:17px}.esb-cta-giant-word .cgw-arrow svg{width:32px;height:32px}}
`
  ),

  b(
    'cta-object',
    'cta',
    'O produto volta para fechar',
    'cta-object-returns',
    `
<img class="esb-ph cob-obj" src="{{img:produto de outro ângulo}}" alt="">
<div class="cob-copy"><h2 class="esb-d">Leve para casa</h2><p>Uma frase final sobre o que a pessoa recebe e quando.</p><p class="cob-fact esb-d">R$ 249 · frete grátis</p><a class="esb-btn" href="#comecar">{{cta}}</a></div>`,
    `
.esb-cta-object{min-height:90svh;display:grid;grid-template-columns:9fr 3fr;align-items:center;background:var(--esb-tone)}
.esb-cta-object .cob-obj{position:absolute;left:-8%;bottom:-18%;width:78%;height:auto;aspect-ratio:4/3;mix-blend-mode:multiply}
.esb-cta-object .cob-copy{grid-column:2;position:relative;display:grid;gap:16px;justify-items:start}
.esb-cta-object h2{font-size:clamp(28px,2.6vw,40px);line-height:1.05}
.esb-cta-object .cob-copy p{font-size:17px}
.esb-cta-object .cob-fact{font-size:22px!important}
.esb-cta-object .esb-btn{border-radius:0}
@media (max-width:760px){.esb-cta-object{display:block;padding-top:64px;min-height:0;height:auto}.esb-cta-object .cob-copy{margin-bottom:24px}.esb-cta-object h2{font-size:28px}.esb-cta-object .esb-btn{width:100%}.esb-cta-object .cob-obj{position:relative;left:0;bottom:0;width:130%;height:55svh;margin-bottom:-12svh}}
`
  ),

  b(
    'cta-strip',
    'cta',
    'Três fotos e uma faixa com convite',
    'cta-photo-strip-then-field',
    `
<div class="cps-strip"><img class="esb-ph" src="{{img:foto 1}}" alt=""><img class="esb-ph" src="{{img:foto 2}}" alt=""><img class="esb-ph" src="{{img:foto 3}}" alt=""></div>
<div class="cps-band"><div class="cps-copy"><p class="cps-st esb-d">Quer conversar sobre o seu projeto? <a href="#contato">Manda uma mensagem</a> e a gente responde no mesmo dia.</p><p class="cps-sm">Seg a sex, 9h às 18h<br>contato@exemplo.com</p></div><img class="esb-ph cps-face" src="{{img:quem responde}}" alt=""></div>`,
    `
.esb-cta-strip{padding:0}
.esb-cta-strip .cps-strip{display:grid;grid-template-columns:repeat(3,1fr);height:40svh}
.esb-cta-strip .cps-band{position:relative;min-height:44svh;padding:48px clamp(20px,4vw,48px);background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-cta-strip .cps-copy{max-width:58%}
.esb-cta-strip .cps-st{font-size:clamp(22px,2.2vw,30px);line-height:1.2}
.esb-cta-strip .cps-st a{text-decoration:underline;text-decoration-thickness:4px;text-underline-offset:6px}
.esb-cta-strip .cps-sm{margin-top:32px;font-size:16px}
.esb-cta-strip .cps-face{position:absolute;right:40px;bottom:40px;width:150px;height:auto;aspect-ratio:4/5}
@media (max-width:640px){.esb-cta-strip .cps-strip{height:auto;grid-template-columns:1fr 1fr}.esb-cta-strip .cps-strip img:first-child{grid-column:1/-1;aspect-ratio:4/3}.esb-cta-strip .cps-strip img{aspect-ratio:1}.esb-cta-strip .cps-copy{max-width:none}.esb-cta-strip .cps-st{font-size:22px}.esb-cta-strip .cps-band{padding-bottom:160px}.esb-cta-strip .cps-face{width:96px;right:20px;bottom:20px}}
`
  ),

  b(
    'cta-card',
    'cta',
    'Convite impresso num cartão inclinado',
    'cta-reply-card',
    `
<p class="crc-p">Um parágrafo curto que lembra por que vale a pena dar o próximo passo agora.</p>
<div class="crc-card"><h2 class="esb-d">Reserve sua vaga</h2><p>Uma ou duas linhas sobre o que acontece depois do clique.</p><a class="crc-bar" href="#comecar">{{cta}}</a></div>`,
    `
.esb-cta-card{min-height:80svh;display:grid;grid-template-columns:4fr 1fr 7fr;align-items:end;background:var(--esb-ink);color:var(--esb-bg);padding-top:96px}
.esb-cta-card .crc-p{font-size:clamp(20px,1.7vw,24px);max-width:24ch;margin-bottom:64px;opacity:.85}
.esb-cta-card .crc-card{grid-column:3;width:min(44vw,640px);aspect-ratio:7/5;margin-bottom:-60px;padding:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;background:var(--esb-bg);color:var(--esb-ink);rotate:2deg}
.esb-cta-card .crc-card h2{font-size:32px;line-height:1.1}
.esb-cta-card .crc-card p{font-size:17px;max-width:34ch}
.esb-cta-card .crc-bar{display:flex;align-items:center;justify-content:center;width:100%;height:56px;margin-top:12px;background:var(--esb-ink);color:var(--esb-bg);font-weight:600;text-decoration:none}
@media (max-width:760px){.esb-cta-card{display:block;min-height:0;padding-top:64px}.esb-cta-card .crc-p{font-size:20px;margin-bottom:40px}.esb-cta-card .crc-card{width:90%;margin:0 auto -40px;aspect-ratio:auto;padding:32px 24px 56px;rotate:1deg}.esb-cta-card .crc-card h2{font-size:24px}.esb-cta-card .crc-card p{font-size:16px}.esb-cta-card .crc-bar{height:52px}}
`
  ),

  b(
    'cta-tiles',
    'cta',
    'Faixa de blocos com o convite no meio',
    'cta-action-tile-row',
    `
<div class="cat-row">
  <div class="cat-t cat-side"><img class="esb-ph" src="{{img:foto}}" alt=""></div>
  <div class="cat-t cat-main"><h2 class="esb-d">Receba as novidades</h2><p>Uma mensagem por mês, com o que importa. Sem spam.</p><form class="cat-f" action="mailto:contato@exemplo.com" method="post" enctype="text/plain"><input type="email" name="email" placeholder="seu@email.com" aria-label="Seu e-mail" required><button type="submit">{{cta}}</button></form></div>
  <div class="cat-t cat-side cat-color"></div>
</div>`,
    `
.esb-cta-tiles{padding:clamp(64px,10vh,120px) 0}
.esb-cta-tiles .cat-row{display:grid;grid-template-columns:2fr 8fr 2fr;gap:12px;margin-inline:-24px}
.esb-cta-tiles .cat-t{height:360px;border-radius:var(--esb-radius);overflow:hidden}
.esb-cta-tiles .cat-color{background:var(--esb-tone2)}
.esb-cta-tiles .cat-main{display:flex;flex-direction:column;justify-content:center;gap:12px;padding:40px;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-cta-tiles h2{font-size:clamp(28px,2.8vw,40px);line-height:1.05}
.esb-cta-tiles .cat-main p{font-size:17px}
.esb-cta-tiles .cat-f{display:flex;width:min(100%,420px);margin-top:12px;padding:5px;background:var(--esb-bg);border-radius:var(--esb-btn-radius)}
.esb-cta-tiles .cat-f input{flex:1;min-width:0;border:0;background:transparent;padding:0 14px;font:inherit;font-size:16px;color:var(--esb-ink)}
.esb-cta-tiles .cat-f input:focus{outline:none}
.esb-cta-tiles .cat-f:focus-within{outline:2px solid var(--esb-ink);outline-offset:2px}
.esb-cta-tiles .cat-f button{border:0;min-height:44px;padding:0 18px;border-radius:var(--esb-btn-radius);background:var(--esb-ink);color:var(--esb-bg);font:inherit;font-weight:600;font-size:15px;cursor:pointer}
@media (max-width:760px){.esb-cta-tiles .cat-row{grid-template-columns:1fr 1fr;margin:0;gap:8px}.esb-cta-tiles .cat-main{grid-column:1/-1;order:-1;height:auto;min-height:300px;padding:28px}.esb-cta-tiles .cat-side{height:120px}.esb-cta-tiles h2{font-size:28px}.esb-cta-tiles .cat-f{flex-direction:column;border-radius:var(--esb-radius);gap:6px}.esb-cta-tiles .cat-f input{min-height:44px}}
`
  ),

  b(
    'cta-first-step',
    'cta',
    'Primeira tela do produto já aberta',
    'cta-first-step-already-open',
    `
<div class="cfs-copy"><h2 class="esb-d">Comece<br>agora</h2><p>Depois do botão, você cria a senha e já entra no painel.</p></div>
<form class="cfs-dlg" data-ui action="#comecar">
  <p class="cfs-t">Dê um nome ao seu espaço</p>
  <label class="cfs-l">Nome<input type="text" value="Padaria do Bairro" aria-label="Nome do espaço"></label>
  <div class="cfs-seg" role="radiogroup" aria-label="Tipo"><label><input type="radio" name="cfs-{{uid}}" checked><span>Só eu</span></label><label><input type="radio" name="cfs-{{uid}}"><span>Com equipe</span></label></div>
  <button class="cfs-go" type="submit">{{cta}}</button>
</form>`,
    `
.esb-cta-first-step{min-height:90svh;display:grid;grid-template-columns:5fr 1fr 5fr 1fr;align-items:center;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-cta-first-step .cfs-copy{align-self:end;padding-bottom:40px}
.esb-cta-first-step h2{font-size:clamp(56px,7vw,112px);line-height:.92;letter-spacing:-.04em}
.esb-cta-first-step .cfs-copy p{margin-top:16px;font-size:17px;max-width:34ch}
.esb-cta-first-step .cfs-dlg{grid-column:3;width:min(100%,440px);display:grid;gap:16px;padding:24px;border-radius:14px;background:#fff;color:#1a1a1a;box-shadow:0 24px 60px rgba(0,0,0,.25),0 2px 6px rgba(0,0,0,.12);font-family:system-ui,-apple-system,sans-serif}
.esb-cta-first-step .cfs-t{font-size:18px;font-weight:600}
.esb-cta-first-step .cfs-l{display:grid;gap:6px;font-size:13px;color:#555}
.esb-cta-first-step .cfs-l input{height:44px;padding:0 12px;border:1px solid #d6d6d6;border-radius:8px;font:inherit;font-size:16px;color:#1a1a1a}
.esb-cta-first-step .cfs-l input:focus{outline:2px solid var(--esb-accent);outline-offset:1px;border-color:transparent}
.esb-cta-first-step .cfs-seg{display:grid;grid-template-columns:1fr 1fr;padding:3px;border-radius:9px;background:#f0f0f0}
.esb-cta-first-step .cfs-seg label{position:relative;display:grid;place-items:center;min-height:38px;border-radius:7px;font-size:14px;cursor:pointer}
.esb-cta-first-step .cfs-seg input{${SR}}
.esb-cta-first-step .cfs-seg label:has(input:checked){background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.14);font-weight:600}
.esb-cta-first-step .cfs-go{height:48px;border:0;border-radius:8px;background:#1a1a1a;color:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer}
@media (max-width:760px){.esb-cta-first-step{display:flex;flex-direction:column;align-items:stretch;gap:40px;padding-block:48px}.esb-cta-first-step .cfs-copy{padding:0}.esb-cta-first-step h2{font-size:13vw}.esb-cta-first-step .cfs-copy p{font-size:16px}.esb-cta-first-step .cfs-dlg{width:100%}.esb-cta-first-step .cfs-go{height:52px}}
`
  ),

  b(
    'cta-choice',
    'cta',
    'Uma pergunta e duas respostas',
    'cta-question-at-both-edges',
    `
<h2 class="cqb-q esb-d"><span>Vem conhecer</span><span>ou prefere conversar?</span></h2>
<div class="cqb-mid"><div class="cqb-row"><a class="cqb-b" href="#agendar">Agendar visita</a><span class="esb-soft">ou</span><a class="cqb-b" href="#contato">Mandar mensagem</a></div><p class="esb-soft">As duas opções têm resposta no mesmo dia.</p></div>`,
    `
.esb-cta-choice{height:100svh;min-height:600px;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center;background:#121212;color:#f2f0ec;--esb-soft:#9a978f;padding-block:32px 24px}
.esb-cta-choice .cqb-q{display:contents}
.esb-cta-choice .cqb-q span{display:block;width:min(100%,86vw);font-size:clamp(56px,8.4vw,150px);line-height:1;letter-spacing:-.04em;font-weight:700}
.esb-cta-choice .cqb-mid{display:grid;gap:16px;justify-items:center}
.esb-cta-choice .cqb-row{display:flex;align-items:center;gap:40px}
.esb-cta-choice .cqb-row span{font-size:18px}
.esb-cta-choice .cqb-b{display:flex;align-items:center;justify-content:center;width:200px;height:56px;background:var(--esb-accent);color:var(--esb-accent-ink);font-size:18px;font-weight:500;text-decoration:none}
.esb-cta-choice .cqb-mid p{font-size:16px}
@media (max-width:760px){.esb-cta-choice .cqb-q span{width:100%;font-size:14vw}.esb-cta-choice .cqb-row{flex-direction:column;gap:12px;width:72vw}.esb-cta-choice .cqb-b{width:100%}}
`
  ),
];

export const FOOTERS3 = [
  b(
    'foot-sliced',
    'footer',
    'Marca cortada no topo, contatos embaixo',
    'footer-wordmark-first-places-below',
    `
<footer class="fsl-in">
  <div class="fsl-mark esb-d" aria-hidden="true" style="--n:{{brandLen}}">{{brand}}</div>
  <div class="fsl-row">
    <div class="fsl-places"><a href="mailto:contato@exemplo.com">contato@exemplo.com</a><a href="tel:+5511900000000">(11) 90000-0000</a><a href="#">Sua cidade, UF</a></div>
    <div class="fsl-cols"><ul><li><a href="#como-funciona">Como funciona</a></li><li><a href="#precos">Preços</a></li><li><a href="#perguntas">Dúvidas</a></li></ul><ul><li><a href="#">Instagram</a></li><li><a href="#">WhatsApp</a></li><li><a href="#">LinkedIn</a></li></ul><ul><li><a href="#privacidade">Privacidade</a></li><li><a href="#termos">Termos</a></li></ul></div>
  </div>
  <div class="fsl-legal"><span>© {{year}} {{brand}}</span><a href="#">Voltar ao topo ↑</a></div>
</footer>`,
    `
.esb-foot-sliced{background:var(--esb-ink);color:var(--esb-bg)}
.esb-foot-sliced a{text-decoration:none}
.esb-foot-sliced .fsl-in{min-height:90svh;display:flex;flex-direction:column}
.esb-foot-sliced .fsl-mark{font-size:calc((100vw - 2 * clamp(20px,4vw,48px)) / (var(--n) * .6));line-height:.8;letter-spacing:-.05em;font-weight:900;white-space:nowrap;margin-top:-.16em}
.esb-foot-sliced .fsl-row{display:grid;grid-template-columns:5fr 1fr 6fr;margin-top:72px}
.esb-foot-sliced .fsl-places{display:grid;gap:6px;align-content:start;font-size:clamp(24px,2.4vw,36px);line-height:1.15;color:var(--esb-accent)}
.esb-foot-sliced .fsl-cols{grid-column:3;display:grid;grid-template-columns:repeat(3,1fr);gap:24px;font-size:15px;line-height:1.8}
.esb-foot-sliced .fsl-legal{margin-top:auto;padding:96px 0 24px;display:flex;justify-content:space-between;font-size:13px;opacity:.7}
@media (max-width:760px){.esb-foot-sliced .fsl-in{min-height:0}.esb-foot-sliced .fsl-row{grid-template-columns:1fr;gap:40px;margin-top:48px}.esb-foot-sliced .fsl-places{font-size:26px}.esb-foot-sliced .fsl-cols{grid-column:1;grid-template-columns:1fr 1fr}.esb-foot-sliced .fsl-legal{padding-top:64px;font-size:12px}}
`
  ),

  b(
    'foot-photo',
    'footer',
    'Marca sobre a última foto',
    'footer-wordmark-on-last-photograph',
    `
<img class="esb-ph fph2-bg" src="{{img:última foto}}" alt="">
<footer class="fph2-in">
  <div class="fph2-top"><nav><a href="#como-funciona">Como funciona</a><a href="#precos">Preços</a><a href="#perguntas">Dúvidas</a><a href="#">Instagram</a></nav><address>Rua Exemplo, 123<br>Sua cidade, UF<br><a href="mailto:contato@exemplo.com">contato@exemplo.com</a></address></div>
  <div class="fph2-bot"><div class="fph2-mark esb-d" style="--n:{{brandLen}}">{{brand}}</div><p>© {{year}} {{brand}} · <a href="#privacidade">Privacidade</a></p></div>
</footer>`,
    `
.esb-foot-photo{color:#f4f1ea;padding:0}
.esb-foot-photo a{text-decoration:none}
.esb-foot-photo .fph2-bg{position:absolute;inset:0;filter:brightness(.62)}
.esb-foot-photo .fph2-in{position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:space-between;padding:32px clamp(20px,4vw,48px) 24px}
.esb-foot-photo .fph2-top{display:flex;justify-content:space-between;gap:24px;font-size:16px}
.esb-foot-photo nav{display:grid;gap:2px}
.esb-foot-photo address{font-style:normal;text-align:right}
.esb-foot-photo .fph2-mark{font-size:min(20vw,calc((100vw - 2 * clamp(20px,4vw,48px)) / (var(--n) * .6)));line-height:.82;letter-spacing:-.05em;font-weight:800;white-space:nowrap;margin-bottom:24px}
.esb-foot-photo .fph2-bot p{font-size:13px;opacity:.8}
@media (max-width:640px){.esb-foot-photo .fph2-in{min-height:88svh}.esb-foot-photo .fph2-top{flex-direction:column}.esb-foot-photo address{text-align:left}.esb-foot-photo .fph2-bot p{font-size:12px}}
`
  ),

  b(
    'foot-blocks',
    'footer',
    'Marca montada com blocos coloridos',
    'footer-mark-built-from-shapes',
    `
<footer class="fbk-in">
  <div class="fbk-mark esb-d" aria-label="{{brand}}">{{brandChars}}</div>
  <div class="fbk-row"><div class="fbk-cols"><ul><li><a href="#como-funciona">Como funciona</a></li><li><a href="#precos">Preços</a></li></ul><ul><li><a href="#perguntas">Dúvidas</a></li><li><a href="#contato">Contato</a></li></ul><ul><li><a href="#">Instagram</a></li><li><a href="#">WhatsApp</a></li></ul><ul><li><a href="#privacidade">Privacidade</a></li><li><a href="#termos">Termos</a></li></ul></div><address>Rua Exemplo, 123, Sua cidade<br><a href="mailto:contato@exemplo.com">contato@exemplo.com</a></address></div>
  <div class="fbk-last"><span>© {{year}} {{brand}}</span><a class="esb-btn" href="#comecar">{{cta}}</a></div>
</footer>`,
    `
.esb-foot-blocks{background:var(--esb-tone);padding-block:64px 24px}
.esb-foot-blocks a{text-decoration:none}
.esb-foot-blocks .fbk-mark{display:flex;align-items:flex-end;gap:4px;height:34svh;min-height:200px}
.esb-foot-blocks .fbk-mark span{flex:1;display:flex;align-items:flex-end;justify-content:center;height:80%;padding-bottom:.08em;font-size:clamp(40px,8vw,140px);line-height:1;font-weight:800;text-transform:uppercase;background:var(--esb-accent);color:var(--esb-accent-ink);border-radius:min(var(--esb-radius),6px) min(var(--esb-radius),6px) 0 0}
.esb-foot-blocks .fbk-mark span:nth-child(3n+2){height:100%;background:var(--esb-ink);color:var(--esb-bg)}
.esb-foot-blocks .fbk-mark span:nth-child(3n){height:62%;background:var(--esb-deep);color:#fff}
.esb-foot-blocks .fbk-mark span:nth-child(4n){height:90%}
.esb-foot-blocks .fbk-mark i{flex:.4}
.esb-foot-blocks .fbk-row{display:grid;grid-template-columns:8fr 4fr;gap:24px;margin-top:56px}
.esb-foot-blocks .fbk-cols{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;font-size:15px;line-height:1.8}
.esb-foot-blocks address{font-style:normal;font-size:15px;line-height:1.8}
.esb-foot-blocks .fbk-last{display:flex;justify-content:space-between;align-items:center;margin-top:48px;font-size:13px}
.esb-foot-blocks .esb-btn{min-height:38px;padding:0 16px;font-size:14px}
@media (max-width:760px){.esb-foot-blocks .fbk-mark{height:22svh;min-height:140px;flex-wrap:wrap}.esb-foot-blocks .fbk-mark span{font-size:9vw}.esb-foot-blocks .fbk-row{grid-template-columns:1fr}.esb-foot-blocks .fbk-cols{grid-template-columns:1fr 1fr}}
`
  ),

  b(
    'foot-tiles',
    'footer',
    'Rodapé em quadro de blocos',
    'footer-row-of-tiles',
    `
<footer class="ftl-grid">
  <div class="ftl-t ftl-say"><p>Uma frase sobre quem vocês são e o que fazem.</p><small>© {{year}} {{brand}} · <a href="#privacidade">Privacidade</a></small></div>
  <nav class="ftl-t ftl-nav"><a href="#como-funciona">Como funciona</a><a href="#precos">Preços</a><a href="#perguntas">Dúvidas</a><a href="#">Instagram</a></nav>
  <div class="ftl-t ftl-city"><p>Sua cidade, UF</p><p class="esb-soft">Seg a sex<br>9h às 18h</p></div>
  <div class="ftl-t ftl-mail"><a href="mailto:contato@exemplo.com">contato@exemplo.com</a></div>
  <div class="ftl-t ftl-mark esb-d">{{brand}}</div>
  <a class="ftl-t ftl-go" href="#comecar"><span class="esb-d">Vamos conversar</span>${ARROW}</a>
</footer>`,
    `
.esb-foot-tiles{padding:10px}
.esb-foot-tiles a{text-decoration:none}
.esb-foot-tiles .ftl-grid{display:grid;grid-template-columns:repeat(12,1fr);grid-template-rows:220px 320px;gap:8px}
.esb-foot-tiles .ftl-t{padding:24px;border-radius:var(--esb-radius);background:var(--esb-tone);overflow:hidden}
.esb-foot-tiles .ftl-say{grid-column:1/5;display:flex;flex-direction:column;justify-content:space-between}
.esb-foot-tiles .ftl-say p{font-size:24px;line-height:1.2;max-width:22ch}
.esb-foot-tiles .ftl-say small{font-size:12px}
.esb-foot-tiles .ftl-nav{grid-column:5/8;display:grid;align-content:start;gap:4px;font-size:16px}
.esb-foot-tiles .ftl-city{grid-column:8/10;font-size:16px;display:grid;align-content:start;gap:8px}
.esb-foot-tiles .ftl-mail{grid-column:10/13;display:flex;align-items:flex-end;font-size:20px;word-break:break-word}
.esb-foot-tiles .ftl-mark{grid-column:1/9;display:grid;place-items:center;background:var(--esb-ink);color:var(--esb-bg);font-size:9vw;font-weight:800;letter-spacing:-.04em;white-space:nowrap}
.esb-foot-tiles .ftl-go{grid-column:9/13;position:relative;background:var(--esb-accent);color:var(--esb-accent-ink);font-size:28px;line-height:1.1}
.esb-foot-tiles .ftl-go svg{position:absolute;right:24px;bottom:24px;transition:transform .2s}
.esb-foot-tiles .ftl-go:hover svg{transform:translate(4px,-4px)}
@media (max-width:760px){.esb-foot-tiles{padding:6px}.esb-foot-tiles .ftl-grid{grid-template-columns:1fr 1fr;grid-template-rows:none;gap:6px}.esb-foot-tiles .ftl-t{grid-column:auto;padding:20px}.esb-foot-tiles .ftl-mark{grid-column:1/-1;order:-2;height:160px;font-size:14vw}.esb-foot-tiles .ftl-go{grid-column:1/-1;order:-1;height:160px}.esb-foot-tiles .ftl-mail{font-size:16px}.esb-foot-tiles .ftl-say{order:2}.esb-foot-tiles .ftl-say p{font-size:19px}}
`
  ),

  b(
    'foot-menu',
    'footer',
    'Foto de um lado, menu grande do outro',
    'footer-photograph-and-large-menu',
    `
<footer class="fmu-grid">
  <img class="esb-ph fmu-ph" src="{{img:detalhe do assunto}}" alt="">
  <div class="fmu-side">
    <strong class="fmu-mark esb-d">{{brand}}</strong>
    <nav class="fmu-nav esb-d"><a href="#">Início</a><a href="#como-funciona">Como funciona</a><a href="#precos">Preços</a><a href="#perguntas">Dúvidas</a><a href="#contato">Contato</a></nav>
    <div class="fmu-info"><p>contato@exemplo.com<br>(11) 90000-0000</p><p>Instagram<br>WhatsApp</p></div>
    <small>© {{year}} {{brand}} · Todos os direitos reservados</small>
  </div>
</footer>`,
    `
.esb-foot-menu{padding:0}
.esb-foot-menu a{text-decoration:none}
.esb-foot-menu .fmu-grid{display:grid;grid-template-columns:1fr 1fr;min-height:100svh}
.esb-foot-menu .fmu-ph{height:100%;border-radius:0}
.esb-foot-menu .fmu-side{display:flex;flex-direction:column;padding:80px clamp(20px,4vw,48px) 24px 16.6%}
.esb-foot-menu .fmu-mark{font-size:16px}
.esb-foot-menu .fmu-nav{display:grid;gap:28px;margin-top:40px;font-size:clamp(26px,2.6vw,40px);font-weight:700;line-height:1}
.esb-foot-menu .fmu-nav a{transition:transform .25s,color .25s}
.esb-foot-menu .fmu-nav:hover a{color:var(--esb-soft)}
.esb-foot-menu .fmu-nav a:hover{color:var(--esb-ink);transform:translateX(12px)}
.esb-foot-menu .fmu-info{display:flex;gap:48px;margin-top:64px;font-size:15px}
.esb-foot-menu small{margin-top:auto;padding-top:48px;font-size:12px;color:var(--esb-soft)}
@media (max-width:760px){.esb-foot-menu .fmu-grid{grid-template-columns:1fr;min-height:0}.esb-foot-menu .fmu-ph{height:50svh}.esb-foot-menu .fmu-side{padding:40px 20px 24px}.esb-foot-menu .fmu-nav{font-size:8vw;gap:20px}.esb-foot-menu .fmu-info{flex-direction:column;gap:16px}}
`
  ),
];
