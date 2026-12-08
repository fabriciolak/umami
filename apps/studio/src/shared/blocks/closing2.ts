import { b } from './base';

// Second batch of closing sections + the new "Sobre" shelf (taste-skill blueprints, MIT).

export const PRICING2 = [
  b(
    'price-ticket',
    'pricing',
    'Preço impresso num ingresso',
    'pricing-ticket-with-stub',
    `
<div class="ptk-ticket" id="precos">
  <div class="ptk-main"><h2 class="esb-d">Plano completo</h2><ul><li>Começa no mesmo dia</li><li>Suporte em até 2 horas</li><li>Tudo incluso, sem taxa</li><li>Cancele quando quiser</li></ul></div>
  <div class="ptk-stub"><p class="ptk-price esb-d">R$49<small>/mês</small></p><a class="ptk-btn" href="#comecar">{{cta}}</a></div>
  <i class="ptk-n ptk-n1"></i><i class="ptk-n ptk-n2"></i>
</div>`,
    `
.esb-price-ticket{background:var(--esb-tone2);padding-block:clamp(80px,14vh,150px);display:grid;place-items:center}
.esb-price-ticket .ptk-ticket{position:relative;width:min(100%,64vw,1000px);aspect-ratio:2.3/1;display:grid;grid-template-columns:7fr 3fr;background:var(--esb-accent);color:var(--esb-accent-ink);border-radius:min(var(--esb-radius),10px)}
.esb-price-ticket .ptk-main{display:flex;flex-direction:column;justify-content:space-between;padding:40px}
.esb-price-ticket h2{font-size:clamp(32px,4vw,64px);line-height:1;letter-spacing:-.03em}
.esb-price-ticket ul{display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;font-size:17px}
.esb-price-ticket .ptk-stub{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:24px;padding:32px 24px;background-image:radial-gradient(circle,var(--esb-tone2) 3px,transparent 3.5px);background-size:6px 14px;background-repeat:repeat-y;background-position:0 0}
.esb-price-ticket .ptk-price{font-size:clamp(40px,6vw,96px);line-height:1;font-weight:700;letter-spacing:-.04em;text-align:center}
.esb-price-ticket .ptk-price small{display:block;font-size:16px;font-weight:400;letter-spacing:0}
.esb-price-ticket .ptk-btn{display:flex;align-items:center;justify-content:center;width:100%;height:56px;background:var(--esb-ink);color:var(--esb-bg);font-weight:600;text-decoration:none}
.esb-price-ticket .ptk-n{position:absolute;left:70%;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:var(--esb-tone2)}
.esb-price-ticket .ptk-n1{top:-14px}.esb-price-ticket .ptk-n2{bottom:-14px}
@media (max-width:760px){.esb-price-ticket .ptk-ticket{width:100%;aspect-ratio:auto;grid-template-columns:1fr;grid-template-rows:auto auto}.esb-price-ticket h2{font-size:9vw;margin-bottom:24px}.esb-price-ticket .ptk-main{padding:28px}.esb-price-ticket ul{grid-template-columns:1fr}.esb-price-ticket .ptk-stub{background-size:14px 6px;background-repeat:repeat-x}.esb-price-ticket .ptk-price{font-size:16vw}.esb-price-ticket .ptk-n{display:none}}
`
  ),

  b(
    'price-big-table',
    'pricing',
    'Tabela de planos em letras grandes',
    'pricing-large-typographic-table',
    `
<div class="pbt-t" id="precos">
  <div class="pbt-r pbt-head"><h2 class="esb-d">Escolha seu plano</h2><div><b class="esb-d">Básico</b><span class="esb-d">R$29<small>/mês</small></span></div><div class="pbt-on"><b class="esb-d">Completo</b><span class="esb-d">R$59<small>/mês</small></span></div><div><b class="esb-d">Equipe</b><span class="esb-d">R$129<small>/mês</small></span></div></div>
  <div class="pbt-r"><span>Usuários</span><span>1 pessoa</span><span class="pbt-on">3 pessoas</span><span>Até 15</span></div>
  <div class="pbt-r"><span>Projetos</span><span>Até 5</span><span class="pbt-on">Ilimitados</span><span>Ilimitados</span></div>
  <div class="pbt-r"><span>Relatórios</span><span>Mensal</span><span class="pbt-on">Semanal</span><span>Diário</span></div>
  <div class="pbt-r"><span>Suporte</span><span>Por e-mail</span><span class="pbt-on">Em até 2 horas</span><span>Gerente dedicado</span></div>
  <div class="pbt-r"><span>Integrações</span><span>Não incluso</span><span class="pbt-on">As principais</span><span>Todas</span></div>
  <div class="pbt-r pbt-act"><span></span><span><a class="pbt-btn" href="#comecar">Escolher</a></span><span class="pbt-on"><a class="pbt-btn" href="#comecar">{{cta}}</a></span><span><a class="pbt-btn" href="#comecar">Escolher</a></span></div>
</div>`,
    `
.esb-price-big-table{padding-block:clamp(80px,14vh,150px)}
.esb-price-big-table .pbt-r{display:grid;grid-template-columns:4fr repeat(3,minmax(0,2.667fr))}
.esb-price-big-table .pbt-r>*{padding:20px;font-size:clamp(17px,1.5vw,22px)}
.esb-price-big-table .pbt-r>*:first-child{padding-left:0}
.esb-price-big-table .pbt-r:nth-child(odd):not(.pbt-head):not(.pbt-act)>*:not(.pbt-on){background:var(--esb-tone)}
.esb-price-big-table .pbt-r:nth-child(odd):not(.pbt-head):not(.pbt-act)>.pbt-on{background:color-mix(in srgb,var(--esb-accent) 80%,#000)}
.esb-price-big-table .pbt-on{background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-price-big-table .pbt-head h2{font-size:clamp(28px,2.6vw,40px);line-height:1;align-self:end}
.esb-price-big-table .pbt-head>div{display:grid;gap:4px;padding-top:32px}
.esb-price-big-table .pbt-head b,.esb-price-big-table .pbt-head span{font-size:clamp(26px,3vw,48px);line-height:1;letter-spacing:-.02em}
.esb-price-big-table .pbt-head span{font-weight:400}
.esb-price-big-table .pbt-head small{font-size:16px;letter-spacing:0;margin-left:4px}
.esb-price-big-table .pbt-act>*{padding-block:24px}
.esb-price-big-table .pbt-btn{display:flex;align-items:center;justify-content:center;min-height:48px;background:var(--esb-ink);color:var(--esb-bg);font-size:16px;font-weight:600;text-decoration:none}
@media (max-width:760px){.esb-price-big-table{padding-inline:0}.esb-price-big-table .pbt-t{overflow-x:auto;padding-inline:20px}.esb-price-big-table .pbt-r{min-width:680px}}
`
  ),
];

export const FAQ2 = [
  b(
    'faq-bands',
    'faq',
    'Perguntas em faixas alternadas',
    'faq-alternating-tone-bands',
    `
<div class="fbd-head"><h2 class="esb-d">Dúvidas</h2></div>
<div class="fbd-b"><h3>Quanto tempo leva para começar?</h3><p>Responda de forma direta, como você falaria pessoalmente. Duas ou três frases bastam.</p></div>
<div class="fbd-b"><h3>Posso cancelar quando quiser?</h3><p>Responda de forma direta, como você falaria pessoalmente. Se houver uma condição, diga qual.</p></div>
<div class="fbd-b"><h3>Como funciona o suporte?</h3><p>Responda de forma direta: por onde a pessoa fala, em que horário e em quanto tempo recebe resposta.</p></div>
<div class="fbd-b"><h3>Quais formas de pagamento?</h3><p>Pix, cartão ou boleto. Diga se tem desconto em alguma delas.</p></div>
<div class="fbd-b"><h3>Funciona no celular?</h3><p>Responda de forma direta, como você falaria pessoalmente.</p></div>`,
    `
.esb-faq-bands{padding:0}
.esb-faq-bands .fbd-head{min-height:40svh;display:flex;align-items:flex-end;padding:40px clamp(20px,4vw,48px);background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-faq-bands .fbd-head h2{font-size:clamp(48px,7vw,120px);line-height:.9;letter-spacing:-.04em}
.esb-faq-bands .fbd-b{display:grid;grid-template-columns:5fr 1fr 6fr;padding:56px clamp(20px,4vw,48px)}
.esb-faq-bands .fbd-b:nth-child(odd){background:var(--esb-tone)}
.esb-faq-bands .fbd-b h3{font-size:clamp(24px,2.2vw,32px);line-height:1.15;font-weight:700}
.esb-faq-bands .fbd-b p{grid-column:3;font-size:18px;line-height:1.5;max-width:52ch}
@media (max-width:760px){.esb-faq-bands .fbd-head{min-height:30svh;padding:20px}.esb-faq-bands .fbd-head h2{font-size:13vw}.esb-faq-bands .fbd-b{grid-template-columns:1fr;gap:12px;padding:32px 20px}.esb-faq-bands .fbd-b h3{font-size:22px}.esb-faq-bands .fbd-b p{grid-column:1;font-size:17px}}
`
  ),

  b(
    'faq-photo',
    'faq',
    'Perguntas ao lado de uma foto alta',
    'faq-accordion-beside-tall-photo',
    `
<div class="fph-grid">
  <div class="fph-col">
    <h2 class="esb-d">Antes de vir</h2>
    <ul class="fph-facts"><li>Rua Exemplo, 123, Sua cidade</li><li>Seg a sex, 9h às 18h · Sáb, 9h às 13h</li><li>Estacionamento na frente</li></ul>
    <div class="fph-q">
      <details name="fph-{{uid}}" open><summary>Precisa agendar?<i></i></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
      <details name="fph-{{uid}}"><summary>Quanto tempo demora?<i></i></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
      <details name="fph-{{uid}}"><summary>Aceita cartão?<i></i></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
      <details name="fph-{{uid}}"><summary>Posso levar acompanhante?<i></i></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
      <details name="fph-{{uid}}"><summary>Tem acessibilidade?<i></i></summary><p>Responda de forma direta, como você falaria pessoalmente.</p></details>
    </div>
    <div class="fph-act"><a class="esb-btn" href="#comecar">{{cta}}</a><a class="esb-link" href="#contato">Como chegar</a></div>
  </div>
  <div class="fph-pics"><img class="esb-ph fph-tall" src="{{img:foto alta}}" alt=""><img class="esb-ph fph-sq" src="{{img:detalhe}}" alt=""></div>
</div>`,
    `
.esb-faq-photo{background:var(--esb-tone);padding-bottom:80px}
.esb-faq-photo .fph-grid{display:grid;grid-template-columns:5fr 1fr 6fr;align-items:start}
.esb-faq-photo .fph-col{padding-top:96px}
.esb-faq-photo h2{font-size:clamp(34px,3vw,44px);line-height:1;letter-spacing:-.02em}
.esb-faq-photo .fph-facts{margin-top:24px;display:grid;gap:4px;font-size:18px}
.esb-faq-photo .fph-q{margin-top:48px;display:grid;gap:28px}
.esb-faq-photo summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:44px;font-size:20px;cursor:pointer}
.esb-faq-photo summary::-webkit-details-marker{display:none}
.esb-faq-photo summary i{width:10px;height:10px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;rotate:45deg;translate:0 -3px;transition:rotate .25s;flex:none}
.esb-faq-photo details[open] summary i{rotate:225deg;translate:0 3px}
.esb-faq-photo details p{margin-top:8px;font-size:17px;color:var(--esb-soft);max-width:44ch}
.esb-faq-photo .fph-act{margin-top:48px;display:flex;align-items:center;gap:24px}
.esb-faq-photo .fph-pics{grid-column:3;position:relative}
.esb-faq-photo .fph-tall{aspect-ratio:3/4;height:auto}
.esb-faq-photo .fph-sq{position:absolute;left:-40px;bottom:-40px;width:33%;aspect-ratio:1;height:auto;border:6px solid var(--esb-tone)}
@media (max-width:760px){.esb-faq-photo .fph-grid{display:flex;flex-direction:column-reverse}.esb-faq-photo .fph-pics{margin:0 -20px;width:calc(100% + 40px)}.esb-faq-photo .fph-tall{aspect-ratio:4/5}.esb-faq-photo .fph-sq{left:auto;right:20px;width:38%}.esb-faq-photo .fph-col{padding-top:64px}.esb-faq-photo h2{font-size:30px}.esb-faq-photo .fph-q{gap:24px}.esb-faq-photo .fph-act{flex-direction:column;align-items:stretch;text-align:center}}
`
  ),
];

export const CTA2 = [
  b(
    'cta-blank',
    'cta',
    'Frase com o campo dentro dela',
    'cta-blank-in-the-sentence',
    `
<form class="cbk-form esb-d" action="mailto:contato@exemplo.com" method="post" enctype="text/plain"><label class="cbk-l">Mande seu e-mail <input type="email" name="email" placeholder="seu@email" aria-label="Seu e-mail" required> e a gente <button type="submit">responde</button></label></form>
<p class="cbk-note esb-soft">Você recebe uma resposta em até um dia útil. Sem spam.</p>`,
    `
.esb-cta-blank{padding-block:clamp(120px,24vh,240px)}
.esb-cta-blank .cbk-form{font-size:clamp(36px,6vw,104px);line-height:1.12;letter-spacing:-.03em;max-width:14em}
.esb-cta-blank .cbk-l{display:block}
.esb-cta-blank input,.esb-cta-blank button{font:inherit;letter-spacing:inherit;height:1.08em;vertical-align:baseline;border:0;padding:0 .2em;border-radius:min(var(--esb-radius),.18em);margin:0 .05em}
.esb-cta-blank input{width:7em;background:var(--esb-tone2);color:var(--esb-ink)}
.esb-cta-blank input::placeholder{color:var(--esb-soft)}
.esb-cta-blank input:focus{outline:2px solid var(--esb-accent);outline-offset:2px}
.esb-cta-blank button{background:var(--esb-accent);color:var(--esb-accent-ink);cursor:pointer}
.esb-cta-blank .cbk-note{margin-top:24px;font-size:16px}
@media (max-width:640px){.esb-cta-blank .cbk-form{font-size:10vw}.esb-cta-blank input{display:block;width:100%;margin:.1em 0}.esb-cta-blank .cbk-note{font-size:15px}}
`
  ),

  b(
    'cta-photo-half',
    'cta',
    'Foto final com o texto na metade direita',
    'cta-photograph-text-one-half',
    `
<img class="esb-ph cph-bg" src="{{img:foto, assunto à esquerda}}" alt="">
<div class="cph-copy"><h2 class="esb-d">Vamos começar juntos</h2><p>Duas ou três linhas lembrando o principal benefício e tirando a última dúvida antes do clique.</p><a class="esb-btn" href="#comecar">{{cta}}</a></div>`,
    `
.esb-cta-photo-half{min-height:90svh;display:grid;grid-template-columns:7fr 5fr;align-items:end;color:#fff;padding-bottom:12svh}
.esb-cta-photo-half .cph-bg{position:absolute;inset:0;filter:brightness(.8)}
.esb-cta-photo-half .cph-copy{position:relative;grid-column:2;display:grid;gap:20px;justify-items:start}
.esb-cta-photo-half h2{font-size:clamp(32px,3.4vw,56px);line-height:1.05;font-weight:300;letter-spacing:-.02em}
.esb-cta-photo-half p{font-size:17px;max-width:40ch}
.esb-cta-photo-half .esb-btn{min-height:52px;background:#f4f1ea;color:#161616}
@media (max-width:640px){.esb-cta-photo-half{display:block;min-height:0;padding:0;color:var(--esb-bg);background:var(--esb-ink)}.esb-cta-photo-half .cph-bg{position:relative;height:70svh}.esb-cta-photo-half .cph-copy{padding:32px 20px 48px}.esb-cta-photo-half h2{font-size:28px}.esb-cta-photo-half .esb-btn{width:100%}}
`
  ),
];

export const FOOTERS2 = [
  b(
    'foot-cropped',
    'footer',
    'Convite e marca cortada no fim',
    'footer-invitation-over-cropped-wordmark',
    `
<footer class="fcr-in">
  <div class="fcr-top"><div class="fcr-inv"><h2 class="esb-d">Bora conversar<br>sobre o seu projeto?</h2><a class="esb-btn" href="#comecar">{{cta}}</a></div><nav><a href="#">Instagram</a><a href="#">WhatsApp</a><a href="#">LinkedIn</a><a href="mailto:contato@exemplo.com">contato@exemplo.com</a></nav></div>
  <div class="fcr-legal"><span>© {{year}} {{brand}}</span><span><a href="#privacidade">Privacidade</a> · <a href="#termos">Termos</a></span></div>
  <div class="fcr-mark esb-d" aria-hidden="true">{{brand}}</div>
</footer>`,
    `
.esb-foot-cropped{background:var(--esb-ink);color:var(--esb-bg)}
.esb-foot-cropped .fcr-in{min-height:100svh;display:flex;flex-direction:column;padding-top:12svh}
.esb-foot-cropped .fcr-top{display:flex;justify-content:space-between;align-items:flex-start;gap:32px}
.esb-foot-cropped .fcr-inv{display:grid;gap:28px;justify-items:start}
.esb-foot-cropped h2{font-size:clamp(36px,5vw,84px);line-height:1;letter-spacing:-.03em}
.esb-foot-cropped .esb-btn{border-radius:0}
.esb-foot-cropped nav{display:grid;gap:8px;font-size:16px;text-align:right}
.esb-foot-cropped nav a{text-decoration:none}
.esb-foot-cropped .fcr-legal{margin-top:auto;display:flex;justify-content:space-between;gap:16px;font-size:13px;opacity:.7;padding-bottom:12px}
.esb-foot-cropped .fcr-mark{font-size:clamp(120px,28vw,520px);line-height:.8;font-weight:900;letter-spacing:-.05em;white-space:nowrap;transform:translateY(30%);margin-top:-.1em}
@media (max-width:640px){.esb-foot-cropped .fcr-top{flex-direction:column}.esb-foot-cropped h2{font-size:11vw}.esb-foot-cropped .esb-btn{width:100%}.esb-foot-cropped .fcr-inv{justify-items:stretch;width:100%}.esb-foot-cropped nav{display:flex;flex-wrap:wrap;gap:8px 16px;text-align:left;font-size:15px}.esb-foot-cropped .fcr-legal{font-size:12px}.esb-foot-cropped .fcr-mark{font-size:34vw}}
`
  ),

  b(
    'foot-postcard',
    'footer',
    'Rodapé como verso de cartão-postal',
    'footer-back-of-the-card',
    `
<footer class="fpc-card">
  <div class="fpc-msg"><h2 class="esb-d">Até breve!</h2><p>Obrigado por ler até aqui. Se ficou alguma dúvida, manda uma mensagem que a gente responde rapidinho.</p></div>
  <div class="fpc-addr"><img class="esb-ph fpc-stamp" src="{{img:selo}}" alt=""><a href="mailto:contato@exemplo.com">contato@exemplo.com</a><a href="tel:+5511900000000">(11) 90000-0000</a><a href="#">Rua Exemplo, 123, Sua cidade</a><a href="#">@{{brand}}</a></div>
  <p class="fpc-imp">© {{year}} {{brand}} · Feito com cuidado</p>
</footer>`,
    `
.esb-foot-postcard{background:var(--esb-accent);padding-block:120px 64px}
.esb-foot-postcard .fpc-card{position:relative;width:min(100%,83.3%);margin:0 auto;min-height:420px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr auto;gap:32px;padding:64px 48px 24px;background:var(--esb-bg);color:var(--esb-ink);-webkit-mask:radial-gradient(circle at 50% 0,transparent 24px,#000 25px) top/calc(100% / 12) 51px repeat-x,linear-gradient(#000,#000) 0 50px/100% calc(100% - 50px) no-repeat;mask:radial-gradient(circle at 50% 0,transparent 24px,#000 25px) top/calc(100% / 12) 51px repeat-x,linear-gradient(#000,#000) 0 50px/100% calc(100% - 50px) no-repeat}
.esb-foot-postcard .fpc-msg h2{font-size:32px;line-height:1.1;margin-bottom:16px}
.esb-foot-postcard .fpc-msg p{font-size:16px;max-width:36ch}
.esb-foot-postcard .fpc-addr{position:relative;display:grid;align-content:end;gap:12px;font-size:18px;padding-top:150px}
.esb-foot-postcard .fpc-addr a{text-decoration:none;border-bottom:1px solid var(--esb-tone2);padding-bottom:4px}
.esb-foot-postcard .fpc-stamp{position:absolute;top:0;right:0;width:88px;height:auto;aspect-ratio:3/4;border:6px solid var(--esb-bg);outline:1px dashed var(--esb-tone2)}
.esb-foot-postcard .fpc-imp{grid-column:1/-1;text-align:center;font-size:12px;color:var(--esb-soft)}
@media (max-width:640px){.esb-foot-postcard{padding-block:64px 32px}.esb-foot-postcard .fpc-card{width:100%;grid-template-columns:1fr;padding:56px 24px 20px;-webkit-mask-size:calc(100% / 6) 51px,100% calc(100% - 50px);mask-size:calc(100% / 6) 51px,100% calc(100% - 50px)}.esb-foot-postcard .fpc-stamp{width:64px;top:-20px}.esb-foot-postcard .fpc-addr{padding-top:90px;font-size:17px}.esb-foot-postcard .fpc-stamp{top:0}}
`
  ),
];

export const ABOUT = [
  b(
    'about-letter',
    'about',
    'Carta de quem fundou',
    'about-founders-letter',
    `
<div class="alt-col">
  <img class="esb-ph alt-ph" src="{{img:retrato}}" alt="">
  <p>Oi! Eu sou a pessoa por trás da {{brand}}. Comecei porque via gente boa perdendo tempo com um problema que tinha solução simples.</p>
  <p>Conte aqui, em primeira pessoa, como tudo começou. Um detalhe real vale mais que uma frase bonita.</p>
  <p>Fale do que você faz diferente e por quê. <mark>Uma frase que resume o seu jeito de trabalhar</mark> pode ficar marcada assim.</p>
  <p>Feche com um convite simples, do jeito que você falaria com um cliente no balcão.</p>
  <div class="alt-sign"><em>Seu Nome</em><span>Fundador(a), {{brand}}</span></div>
</div>`,
    `
.esb-about-letter{padding-block:160px}
.esb-about-letter .alt-col{width:min(100%,520px);margin:0 auto;font-size:17px;line-height:1.55}
.esb-about-letter .alt-ph{width:44px;height:44px;border-radius:50%;margin-bottom:28px}
.esb-about-letter .alt-col p+p{margin-top:1.55em}
.esb-about-letter mark{background:var(--esb-accent-soft);color:inherit;padding:0 .15em}
.esb-about-letter .alt-sign{margin-top:40px;display:grid}
.esb-about-letter .alt-sign em{font-size:22px}
.esb-about-letter .alt-sign span{font-size:14px;color:var(--esb-soft)}
@media (max-width:640px){.esb-about-letter{padding:96px 24px}.esb-about-letter .alt-col{font-size:16px}.esb-about-letter .alt-ph{width:40px;height:40px}}
`
  ),

  b(
    'about-facts',
    'about',
    'Fatos de lado e parágrafo largo',
    'about-side-facts-wide-paragraph',
    `
<div class="aft-row">
  <dl class="aft-facts"><div><dt>Desde</dt><dd>2019</dd></div><div><dt>Onde</dt><dd>Sua cidade, UF</dd></div><div><dt>Equipe</dt><dd>12 pessoas</dd></div></dl>
  <p class="aft-p esb-d">A {{brand}} nasceu para resolver um problema simples, do jeito certo. Conte aqui em cinco linhas quem vocês são, o que fazem, para quem fazem e por que fazem melhor. Sem palavras vazias: fatos, lugares, nomes.</p>
</div>
<div class="aft-row aft-rec">
  <b>Clientes</b>
  <div class="aft-lists">
    <ul><li><span>Empresa Um</span><span>2024</span></li><li><span>Empresa Dois</span><span>2024</span></li><li><span>Empresa Três</span><span>2023</span></li><li><span>Empresa Quatro</span><span>2023</span></li><li><span>Empresa Cinco</span><span>2022</span></li><li><span>Empresa Seis</span><span>2021</span></li></ul>
    <ul><li><span>Prêmio Exemplo</span><span>2024</span></li><li><span>Matéria no Jornal</span><span>2023</span></li><li><span>Revista do Setor</span><span>2023</span></li><li><span>Podcast Convidado</span><span>2022</span></li><li><span>Feira Regional</span><span>2021</span></li><li><span>Selo de Qualidade</span><span>2020</span></li></ul>
  </div>
</div>`,
    `
.esb-about-facts{padding-block:clamp(96px,16vh,160px)}
.esb-about-facts .aft-row{display:grid;grid-template-columns:calc(34vw - clamp(20px,4vw,48px)) 1fr;align-items:start}
.esb-about-facts .aft-facts{display:grid;gap:20px;width:160px;font-size:13px}
.esb-about-facts dt{color:var(--esb-soft)}
.esb-about-facts dd{margin:0}
.esb-about-facts .aft-p{max-width:calc(56vw);font-size:clamp(20px,1.7vw,26px);line-height:1.35}
.esb-about-facts .aft-rec{margin-top:120px;font-size:13px}
.esb-about-facts .aft-lists{display:flex;flex-wrap:wrap;gap:40px 64px}
.esb-about-facts .aft-lists ul{width:260px;display:grid;gap:10px}
.esb-about-facts .aft-lists li{display:flex;justify-content:space-between;gap:16px}
.esb-about-facts .aft-lists li span:last-child{color:var(--esb-soft)}
@media (max-width:760px){.esb-about-facts .aft-row{display:flex;flex-direction:column-reverse;gap:32px}.esb-about-facts .aft-rec{flex-direction:column;gap:16px}.esb-about-facts .aft-facts{width:100%;grid-template-columns:1fr 1fr;font-size:14px}.esb-about-facts .aft-p{max-width:none;font-size:19px}.esb-about-facts .aft-lists ul{width:100%}}
`
  ),
];
