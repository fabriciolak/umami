import { b } from './base';

const ZIGZAG_BOTTOM =
  'polygon(0 0,100% 0,100% calc(100% - 10px),95% 100%,90% calc(100% - 10px),85% 100%,80% calc(100% - 10px),75% 100%,70% calc(100% - 10px),65% 100%,60% calc(100% - 10px),55% 100%,50% calc(100% - 10px),45% 100%,40% calc(100% - 10px),35% 100%,30% calc(100% - 10px),25% 100%,20% calc(100% - 10px),15% 100%,10% calc(100% - 10px),5% 100%,0 calc(100% - 10px))';

export const PRICING = [
  b(
    'price-two-fields',
    'pricing',
    'Dois planos, dois campos de cor',
    'pricing-two-plans-two-fields',
    `
<div class="ptf-grid" id="precos">
  <div class="ptf-plan ptf-a"><h2 class="esb-d">Essencial</h2><p class="ptf-for">Para quem está começando e quer o básico bem feito.</p><p class="ptf-inc">Inclui o painel completo, relatórios mensais e suporte por mensagem.</p><div class="ptf-foot"><p class="ptf-price esb-d">R$29<small>/mês</small></p><a class="esb-btn" href="#comecar">Escolher</a></div></div>
  <div class="ptf-plan ptf-b"><h2 class="esb-d">Completo</h2><p class="ptf-for">Para quem já fatura e quer tudo resolvido.</p><p class="ptf-inc">Tudo do Essencial, mais previsão de 24 meses, alertas e atendimento prioritário.</p><div class="ptf-foot"><p class="ptf-price esb-d">R$59<small>/mês</small></p><a class="esb-btn" href="#comecar">{{cta}}</a></div></div>
</div>`,
    `
.esb-price-two-fields{padding:0}
.esb-price-two-fields .ptf-grid{display:grid;grid-template-columns:5fr 7fr}
.esb-price-two-fields .ptf-plan{min-height:90svh;display:flex;flex-direction:column;gap:16px;padding:40px}
.esb-price-two-fields .ptf-a{background:var(--esb-tone)}
.esb-price-two-fields .ptf-b{background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-price-two-fields .ptf-b .esb-btn{background:var(--esb-bg);color:var(--esb-ink)}
.esb-price-two-fields h2{font-size:clamp(36px,5vw,76px);line-height:1;letter-spacing:-.03em}
.esb-price-two-fields .ptf-for{font-size:20px;max-width:26ch}
.esb-price-two-fields .ptf-inc{max-width:36ch;opacity:.8}
.esb-price-two-fields .ptf-foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.esb-price-two-fields .ptf-price{font-size:clamp(56px,10vw,150px);line-height:.85;font-weight:700;letter-spacing:-.04em}
.esb-price-two-fields .ptf-price small{font-size:18px;font-weight:400;letter-spacing:0;margin-left:6px}
@media (max-width:760px){.esb-price-two-fields .ptf-grid{grid-template-columns:1fr}.esb-price-two-fields .ptf-plan{min-height:70svh}}
`
  ),

  b(
    'price-receipt',
    'pricing',
    'Preço em forma de recibo',
    'pricing-itemised-receipt',
    `
<div class="prc-grid">
  <div class="prc-copy"><h2 class="esb-d">Quanto custa</h2><p>Uma frase clara sobre o que está no pacote e por que vale. Sem letras miúdas.</p><a class="esb-btn" href="#comecar">{{cta}}</a></div>
  <div class="prc-slip">
    <strong>{{brand}}</strong>
    <div class="prc-rows"><p><span>Plano base</span><span>R$ 49,00</span></p><p><span>Configuração</span><span>grátis</span></p><p><span>Suporte prioritário</span><span>R$ 10,00</span></p><p><span>Relatórios extras</span><span>incluso</span></p></div>
    <hr>
    <p class="prc-total esb-d"><span>Total/mês</span>R$ 59</p>
  </div>
</div>`,
    `
.esb-price-receipt{background:var(--esb-accent);color:var(--esb-accent-ink);padding-bottom:96px}
.esb-price-receipt .prc-grid{display:grid;grid-template-columns:6fr 1fr 4fr 1fr;align-items:start}
.esb-price-receipt .prc-copy{grid-column:1;padding-top:96px;display:grid;gap:24px;justify-items:start}
.esb-price-receipt .prc-copy h2{font-size:clamp(40px,4vw,72px);line-height:1;letter-spacing:-.03em}
.esb-price-receipt .prc-copy p{font-size:18px;max-width:40ch}
.esb-price-receipt .prc-copy .esb-btn{background:var(--esb-bg);color:var(--esb-ink)}
.esb-price-receipt .prc-slip{grid-column:3;max-width:380px;background:var(--esb-bg);color:var(--esb-ink);padding:120px 28px 48px;clip-path:${ZIGZAG_BOTTOM}}
.esb-price-receipt .prc-slip>strong{display:block;text-align:center;font-size:20px;margin-bottom:28px}
.esb-price-receipt .prc-rows{display:grid;gap:14px;font-size:16px;font-variant-numeric:tabular-nums}
.esb-price-receipt .prc-rows p{display:flex;justify-content:space-between;gap:16px}
.esb-price-receipt hr{border:0;border-top:4px solid var(--esb-ink);margin:24px 0}
.esb-price-receipt .prc-total{display:flex;justify-content:space-between;align-items:baseline;font-size:44px;font-weight:700}
.esb-price-receipt .prc-total span{font-size:16px;font-weight:400}
@media (max-width:760px){.esb-price-receipt .prc-grid{grid-template-columns:1fr;gap:40px}.esb-price-receipt .prc-slip{grid-column:1;padding-top:48px}}
`
  ),
];

export const FAQ = [
  b(
    'faq-big',
    'faq',
    'Perguntas grandes, respostas ao lado',
    'faq-large-questions-answers-beside',
    `
<dl class="fqb-list">
  <div class="fqb-row"><dt class="esb-d esb-soft">Dúvidas comuns</dt><dd></dd></div>
  <div class="fqb-row"><dt class="esb-d">Quanto tempo leva para começar?</dt><dd>Responda de forma direta, como você falaria no balcão. Duas ou três frases bastam.</dd></div>
  <div class="fqb-row"><dt class="esb-d">Posso cancelar quando quiser?</dt><dd>Responda de forma direta, como você falaria no balcão. Duas ou três frases bastam.</dd></div>
  <div class="fqb-row"><dt class="esb-d">Meus dados ficam seguros?</dt><dd>Responda de forma direta, como você falaria no balcão. Duas ou três frases bastam.</dd></div>
  <div class="fqb-row"><dt class="esb-d">Funciona no celular?</dt><dd>Responda de forma direta, como você falaria no balcão. Duas ou três frases bastam.</dd></div>
</dl>`,
    `
.esb-faq-big{padding-block:clamp(80px,14vh,150px)}
.esb-faq-big .fqb-row{display:grid;grid-template-columns:6fr 1fr 5fr;align-items:first baseline;padding-bottom:80px}
.esb-faq-big dt{grid-column:1;font-size:clamp(24px,2.6vw,40px);line-height:1.1;font-weight:500;letter-spacing:-.02em}
.esb-faq-big dd{grid-column:3;font-size:17px;line-height:1.55;max-width:40ch}
@media (max-width:760px){.esb-faq-big .fqb-row{grid-template-columns:1fr;gap:12px;padding-bottom:48px}.esb-faq-big dd{grid-column:1}}
`
  ),

  b(
    'faq-tiles',
    'faq',
    'Perguntas em blocos que abrem',
    'faq-filled-tile-accordion',
    `
<div class="fqt-grid">
  <h2 class="fqt-h esb-d">Perguntas frequentes</h2>
  <div class="fqt-list">
    <details name="esb-faq" open><summary>Quanto tempo leva para começar?<i></i></summary><p>Responda de forma direta e curta, como você falaria pessoalmente.</p></details>
    <details name="esb-faq"><summary>Posso cancelar quando quiser?<i></i></summary><p>Responda de forma direta e curta, como você falaria pessoalmente.</p></details>
    <details name="esb-faq"><summary>Tem período de teste?<i></i></summary><p>Responda de forma direta e curta, como você falaria pessoalmente.</p></details>
    <details name="esb-faq"><summary>Como funciona o suporte?<i></i></summary><p>Responda de forma direta e curta, como você falaria pessoalmente.</p></details>
    <details name="esb-faq"><summary>Quais formas de pagamento?<i></i></summary><p>Responda de forma direta e curta, como você falaria pessoalmente.</p></details>
    <details name="esb-faq"><summary>Funciona no celular?<i></i></summary><p>Responda de forma direta e curta, como você falaria pessoalmente.</p></details>
  </div>
</div>`,
    `
.esb-faq-tiles{padding-block:clamp(80px,14vh,150px);overflow:visible}
.esb-faq-tiles .fqt-grid{display:grid;grid-template-columns:4fr 8fr;gap:32px;align-items:start}
.esb-faq-tiles .fqt-h{position:sticky;top:96px;font-size:clamp(34px,4vw,60px);line-height:1;letter-spacing:-.03em}
.esb-faq-tiles .fqt-list{display:grid;gap:8px}
.esb-faq-tiles details{background:var(--esb-tone);border-radius:var(--esb-radius);transition:background .25s}
.esb-faq-tiles summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:72px;padding:0 24px;font-size:20px;font-weight:500;cursor:pointer}
.esb-faq-tiles summary::-webkit-details-marker{display:none}
.esb-faq-tiles summary i{position:relative;width:16px;height:16px;flex:none}
.esb-faq-tiles summary i::before,.esb-faq-tiles summary i::after{content:"";position:absolute;left:0;top:6.5px;width:16px;height:3px;background:currentColor;border-radius:2px;transition:rotate .25s}
.esb-faq-tiles summary i::after{rotate:90deg}
.esb-faq-tiles details[open]{background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-faq-tiles details[open] summary i::after{rotate:0deg}
.esb-faq-tiles details p{padding:0 24px 24px;font-size:17px;max-width:52ch}
@media (max-width:760px){.esb-faq-tiles .fqt-grid{grid-template-columns:1fr}.esb-faq-tiles .fqt-h{position:static}}
`
  ),
];

export const CTA = [
  b(
    'cta-quiet',
    'cta',
    'Uma frase e um botão',
    'cta-plain-sentence-one-action',
    `
<div class="ctq-box"><p>Quando quiser começar, é só clicar aqui embaixo. Leva menos de três minutos.</p><div class="ctq-act"><a class="esb-btn" href="#comecar">{{cta}}</a><a class="esb-link" href="#contato">Falar com a gente</a></div></div>`,
    `
.esb-cta-quiet{padding-block:30svh 20svh}
.esb-cta-quiet .ctq-box{max-width:34ch}
.esb-cta-quiet p{font-size:clamp(18px,1.6vw,22px)}
.esb-cta-quiet .ctq-act{display:flex;align-items:center;gap:20px;margin-top:24px}
.esb-cta-quiet .esb-btn{min-height:40px;padding:0 18px;font-size:15px}
`
  ),

  b(
    'cta-inverted',
    'cta',
    'Fechamento invertido, em letras grandes',
    'cta-idea-restated-inverted',
    `
<h2 class="cti-h esb-d">Comece hoje,<br>sem complicação</h2>
<div class="cti-foot"><p>Uma frase final que lembra o principal benefício e tira a última dúvida.</p><a class="esb-btn" href="#comecar">{{cta}}</a></div>`,
    `
.esb-cta-inverted{min-height:90svh;display:flex;flex-direction:column;background:var(--esb-ink);color:var(--esb-bg);padding-block:12svh 40px}
.esb-cta-inverted .cti-h{font-size:clamp(48px,10vw,170px);line-height:.9;letter-spacing:-.04em;font-weight:700}
.esb-cta-inverted .cti-foot{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap}
.esb-cta-inverted .cti-foot p{max-width:40ch;font-size:20px;opacity:.8}
.esb-cta-inverted .esb-btn{min-height:56px;border-radius:0;padding:0 32px}
`
  ),
];

export const FOOTERS = [
  b(
    'foot-wordmark',
    'footer',
    'Colunas em cima, marca gigante embaixo',
    'footer-columns-then-wordmark',
    `
<footer class="fwm-in">
  <div class="fwm-cols">
    <ul><li>Endereço</li><li class="esb-soft">Rua Exemplo, 123</li><li class="esb-soft">Sua cidade, UF</li></ul>
    <ul><li>Navegue</li><li><a href="#como-funciona">Como funciona</a></li><li><a href="#precos">Preços</a></li><li><a href="#contato">Contato</a></li></ul>
    <ul><li>Redes</li><li><a href="#">Instagram</a></li><li><a href="#">LinkedIn</a></li></ul>
    <ul><li>Atendimento</li><li class="esb-soft">Seg a sex, 9h às 18h</li><li><a href="mailto:contato@exemplo.com">contato@exemplo.com</a></li></ul>
  </div>
  <div class="fwm-mark esb-d" aria-hidden="true" style="--n:{{brandLen}}">{{brand}}</div>
  <p class="fwm-legal">© {{year}} {{brand}}. Todos os direitos reservados.</p>
</footer>`,
    `
.esb-foot-wordmark{background:var(--esb-ink);color:var(--esb-bg);--esb-soft:color-mix(in srgb,var(--esb-bg) 60%,var(--esb-ink))}
.esb-foot-wordmark .fwm-in{min-height:100svh;display:grid;grid-template-rows:auto 1fr auto auto;padding-top:40px}
.esb-foot-wordmark .fwm-cols{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;font-size:15px;line-height:1.7}
.esb-foot-wordmark .fwm-cols a{text-decoration:none}
.esb-foot-wordmark .fwm-mark{grid-row:3;font-weight:800;font-size:calc((100vw - 2 * clamp(20px,4vw,48px)) / (var(--n) * .62));line-height:.8;letter-spacing:-.05em;white-space:nowrap;overflow:hidden}
.esb-foot-wordmark .fwm-legal{grid-row:4;font-size:13px;opacity:.6;padding:20px 0}
@media (max-width:760px){.esb-foot-wordmark .fwm-cols{grid-template-columns:1fr 1fr}.esb-foot-wordmark .fwm-in{min-height:80svh}}
`
  ),

  b(
    'foot-line',
    'footer',
    'Uma linha discreta',
    'footer-single-quiet-line',
    `
<footer class="fln-row"><span class="esb-soft">{{brand}}, feito com cuidado</span><nav><a href="#como-funciona">Como funciona</a><a href="#precos">Preços</a><a href="#contato">Contato</a></nav><span class="esb-soft fln-r">© {{year}} · <a href="#privacidade">Privacidade</a></span></footer>`,
    `
.esb-foot-line{padding-top:30svh}
.esb-foot-line .fln-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:baseline;gap:24px;padding-bottom:30px;font-size:15px}
.esb-foot-line nav{display:flex;gap:24px}
.esb-foot-line nav a{text-decoration:none}
.esb-foot-line .fln-r{text-align:right}
@media (max-width:760px){.esb-foot-line .fln-row{grid-template-columns:1fr;gap:12px}.esb-foot-line .fln-r{text-align:left}.esb-foot-line nav{flex-wrap:wrap}}
`
  ),

  b(
    'foot-contact',
    'footer',
    'Contato em letras enormes',
    'footer-contact-set-large',
    `
<footer class="fct-in">
  <div class="fct-top"><div class="fct-notes"><strong>{{brand}}</strong><span>Rua Exemplo, 123, Sua cidade</span><span>Seg a sex, 9h às 18h</span></div><a class="esb-link" href="#">Voltar ao topo</a></div>
  <a class="fct-big esb-d" href="mailto:contato@exemplo.com">contato<br>@exemplo.com</a>
  <div class="fct-bottom"><nav><a href="#">Instagram</a><a href="#">WhatsApp</a></nav><span>Feito por {{brand}}</span><span>Sua cidade, {{year}}</span></div>
</footer>`,
    `
.esb-foot-contact{background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-foot-contact .fct-in{min-height:90svh;display:flex;flex-direction:column;padding-top:40px}
.esb-foot-contact .fct-top{display:flex;justify-content:space-between;gap:24px;font-size:15px}
.esb-foot-contact .fct-notes{display:flex;flex-wrap:wrap;gap:8px 32px}
.esb-foot-contact .fct-big{margin-top:auto;font-size:clamp(44px,8.5vw,150px);line-height:.92;letter-spacing:-.04em;font-weight:700;text-decoration:none;word-break:break-word}
.esb-foot-contact .fct-bottom{display:grid;grid-template-columns:1fr auto 1fr;gap:16px;font-size:14px;padding:32px 0}
.esb-foot-contact .fct-bottom nav{display:flex;gap:20px}
.esb-foot-contact .fct-bottom span:last-child{text-align:right}
@media (max-width:760px){.esb-foot-contact .fct-bottom{grid-template-columns:1fr}.esb-foot-contact .fct-bottom span:last-child{text-align:left}}
`
  ),
];
