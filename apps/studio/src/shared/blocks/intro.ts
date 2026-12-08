import { b } from './base';

// Apresentação (intro) and Contato shelves (taste-skill blueprints, MIT). No scripts.

const SR = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
const IMG = (label: string, cls = '') => `<img class="esb-ph${cls ? ' ' + cls : ''}" src="{{img:${label}}}" alt="">`;
const ARROW = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

export const INTRO = [
  b(
    'intro-right-half',
    'intro',
    'Parágrafo na metade direita',
    'intro-right-half-paragraph',
    `
<div class="irh-grid">
  <p class="irh-p esb-d">A {{brand}} existe para resolver um problema simples do jeito certo. Conte aqui, em 45 a 70 palavras, o que vocês fazem, para quem e por que fazem diferente. Escreva como quem conversa: sem adjetivos vazios, com um detalhe concreto que só vocês poderiam contar.</p>
  ${IMG('foto quadrada', 'irh-ph')}
  <p class="irh-note esb-soft">Uma nota pequena de cinco linhas: um endereço, um horário ou um detalhe curioso.</p>
</div>`,
    `
.esb-intro-right-half{padding:160px 5vw}
.esb-intro-right-half .irh-grid{display:grid;grid-template-columns:repeat(12,1fr);column-gap:20px}
.esb-intro-right-half .irh-p{grid-column:7/13;grid-row:1;margin-top:calc(18vh - 160px + 40px);font-size:clamp(24px,2.2vw,34px);line-height:1.25;text-indent:3em}
.esb-intro-right-half .irh-ph{grid-column:1/4;grid-row:2;width:20vw;aspect-ratio:1;height:auto;margin-top:-3em}
.esb-intro-right-half .irh-note{grid-column:1/3;grid-row:3;width:180px;margin-top:96px;font-size:14px}
@media (max-width:760px){.esb-intro-right-half{padding:96px 20px}.esb-intro-right-half .irh-grid{display:flex;flex-wrap:wrap;align-items:flex-end;gap:24px 4%}.esb-intro-right-half .irh-p{width:100%;margin:0;font-size:22px;text-indent:0}.esb-intro-right-half .irh-note{order:2;width:30%;margin:0}.esb-intro-right-half .irh-ph{order:3;width:62%;aspect-ratio:4/5;margin:0}}
`
  ),

  b(
    'intro-full-paragraph',
    'intro',
    'Parágrafo pesado de ponta a ponta',
    'intro-edge-to-edge-paragraph',
    `
<p class="ifp-p esb-d">A gente faz uma coisa só<i class="ifp-gap"></i>e faz bem feito. Conte aqui, em poucas linhas e sem rodeio, quem são vocês, o que entregam<i class="ifp-gap">${IMG('detalhe', 'ifp-chip2')}</i>e por que alguém deveria escolher vocês em vez de qualquer outro.</p>
${IMG('foto pequena', 'ifp-chip')}`,
    `
.esb-intro-full-paragraph{min-height:90svh;display:flex;align-items:center;padding:64px 16px;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-intro-full-paragraph .ifp-p{font-size:clamp(36px,5vw,76px);line-height:.98;font-weight:900;letter-spacing:-.03em;text-wrap:pretty}
.esb-intro-full-paragraph .ifp-gap{display:inline-block;width:2.5em;height:.8em;vertical-align:-.05em;position:relative}
.esb-intro-full-paragraph .ifp-chip{position:absolute;top:calc(50% - 26svh);left:30%;width:9vw;aspect-ratio:4/5;height:auto;rotate:4deg;border-radius:0}
.esb-intro-full-paragraph .ifp-chip2{position:absolute;left:50%;top:50%;translate:-50% -50%;width:6vw;aspect-ratio:4/5;height:auto;rotate:-3deg;border-radius:0}
@media (max-width:640px){.esb-intro-full-paragraph{padding:48px 14px}.esb-intro-full-paragraph .ifp-p{font-size:9.5vw;line-height:1}.esb-intro-full-paragraph .ifp-gap{display:none}.esb-intro-full-paragraph .ifp-chip{width:26vw;left:auto;right:14px;top:30%}}
`
  ),

  b(
    'intro-thumbs',
    'intro',
    'Frase com miniaturas entre as palavras',
    'intro-inline-thumbnails',
    `
<p class="ith-p esb-d">A gente cuida do seu ${IMG('jardim', 'ith-f')} jardim, da sua horta ${IMG('horta', 'ith-f ith-w')} e das plantas da varanda ${IMG('varanda', 'ith-f')} para você só aproveitar o verde ${IMG('verde', 'ith-f ith-w')} sem dor de cabeça.</p>`,
    `
.esb-intro-thumbs{padding-block:22vh}
.esb-intro-thumbs .ith-p{width:min(100%,64vw);margin:0 auto;text-align:center;font-size:clamp(32px,4.2vw,62px);line-height:1.12;font-weight:600;letter-spacing:-.02em}
.esb-intro-thumbs .ith-f{display:inline-block;width:.85em;height:.85em;margin:0 .12em;vertical-align:-.1em;border-radius:.14em}
.esb-intro-thumbs .ith-w{width:1.3em}
@media (max-width:640px){.esb-intro-thumbs{padding-block:96px}.esb-intro-thumbs .ith-p{width:auto;text-align:left;font-size:8vw;line-height:1.15}.esb-intro-thumbs .ith-f:nth-of-type(n+4){display:none}.esb-intro-thumbs .ith-f{height:.72em;width:.9em}}
`
  ),

  b(
    'intro-narrow',
    'intro',
    'Coluna estreita e muito espaço',
    'intro-narrow-column',
    `
<div class="inr-col">
  <p class="inr-first">A {{brand}} começou com uma pergunta simples: por que isso tem que ser tão complicado?</p>
  <p>Conte aqui, em parágrafos curtos, o que vocês fazem e para quem. Quatro ou cinco parágrafos de duas ou três linhas cada.</p>
  <p>Fale de um detalhe do jeito de trabalhar que ninguém mais tem. Um nome, um lugar, um número.</p>
  <p>Feche com algo que dê vontade de continuar lendo. <a href="#contato">Fale com a gente</a></p>
</div>`,
    `
.esb-intro-narrow{padding:64px 0 160px}
.esb-intro-narrow .inr-col{width:320px;margin-left:15%;font-size:16px;line-height:1.5;color:var(--esb-soft)}
.esb-intro-narrow .inr-col p+p{margin-top:1.5em}
.esb-intro-narrow .inr-first{font-weight:500;color:var(--esb-ink)}
.esb-intro-narrow a{color:var(--esb-ink);text-underline-offset:3px}
@media (max-width:640px){.esb-intro-narrow{padding:72px 20px 96px}.esb-intro-narrow .inr-col{width:78%;margin-left:0}}
`
  ),

  b(
    'intro-facts',
    'intro',
    'Título, nota e fatos em linha',
    'intro-title-note-facts',
    `
<div class="ifc-top"><h2 class="esb-d">Oficina de cerâmica</h2><p>Três linhas sobre o encontro: o que se faz, para quem é e o que cada pessoa leva para casa.</p></div>
<dl class="ifc-row"><div><dt class="esb-d">14 de março</dt><dd>um sábado</dd></div><div><dt class="esb-d">9h às 13h</dt><dd>com intervalo para café</dd></div><div><dt class="esb-d">Rua Exemplo, 123</dt><dd>perto do metrô</dd></div><div><dt class="esb-d">R$ 180</dt><dd>material incluso</dd></div></dl>
${IMG('foto 4:3', 'ifc-ph')}`,
    `
.esb-intro-facts{padding:140px clamp(20px,4vw,48px) 120px}
.esb-intro-facts .ifc-top{display:grid;grid-template-columns:6fr 3fr 3fr;align-items:end}
.esb-intro-facts h2{font-size:clamp(44px,5vw,76px);line-height:1;font-weight:300;letter-spacing:-.02em}
.esb-intro-facts .ifc-top p{grid-column:3;width:260px;font-size:16px}
.esb-intro-facts .ifc-row{display:flex;justify-content:space-between;gap:24px;margin-top:120px}
.esb-intro-facts dt{font-size:clamp(26px,3vw,44px);font-weight:300;line-height:1.1}
.esb-intro-facts dd{margin:6px 0 0;font-size:14px;color:var(--esb-soft)}
.esb-intro-facts .ifc-ph{width:41.6%;margin:48px 0 0 auto;aspect-ratio:4/3;height:auto}
@media (max-width:760px){.esb-intro-facts{padding:96px 20px}.esb-intro-facts .ifc-top{display:block}.esb-intro-facts h2{font-size:11vw}.esb-intro-facts .ifc-top p{width:auto;margin-top:16px}.esb-intro-facts .ifc-row{display:grid;grid-template-columns:1fr 1fr;gap:32px 20px;margin-top:56px}.esb-intro-facts dt{font-size:26px}.esb-intro-facts .ifc-ph{width:100%}}
`
  ),

  b(
    'intro-stairs',
    'intro',
    'Frase em degraus coloridos',
    'intro-staircase-statement',
    `
<p class="ist-p esb-d"><span>A gente acredita</span><span>que um bom serviço</span><span>começa ouvindo,</span><span>continua cuidando</span><span>e nunca some.</span></p>
<div class="ist-ph">${IMG('foto 1')}${IMG('foto 2')}</div>
<p class="ist-note">Uma nota de duas linhas sobre<br>quem fala e desde quando.</p>`,
    `
.esb-intro-stairs{min-height:100svh;display:grid;grid-template-columns:1fr 20vw;align-items:center;gap:24px;padding:64px 4vw;background:#151515;color:#f4f1ea}
.esb-intro-stairs .ist-p{font-size:clamp(36px,4.4vw,64px);line-height:1.02;font-weight:700;letter-spacing:-.02em}
.esb-intro-stairs .ist-p span{display:block;white-space:nowrap}
${[0, 1, 2, 3, 4].map((i) => `.esb-intro-stairs .ist-p span:nth-child(${i + 1}){padding-left:${i * 6}vw}`).join('')}
.esb-intro-stairs .ist-p span:nth-child(even){color:var(--esb-accent)}
.esb-intro-stairs .ist-ph{align-self:start;margin-top:calc(50svh - 160px);display:grid;gap:16px}
.esb-intro-stairs .ist-ph img{aspect-ratio:3/2;height:auto}
.esb-intro-stairs .ist-note{position:absolute;left:4vw;bottom:40px;font-size:15px;opacity:.7}
@media (max-width:760px){.esb-intro-stairs{display:flex;flex-direction:column;align-items:stretch;padding:72px 20px 40px}.esb-intro-stairs .ist-p{font-size:9vw}${[0, 1, 2, 3, 4].map((i) => `.esb-intro-stairs .ist-p span:nth-child(${i + 1}){padding-left:${i * 5}vw}`).join('')}.esb-intro-stairs .ist-ph{margin:0;grid-template-columns:1fr 1fr}.esb-intro-stairs .ist-note{position:static}}
`
  ),

  b(
    'intro-panorama',
    'intro',
    'Título com legendas e panorama embaixo',
    'intro-heading-captions-panorama',
    `
<h2 class="ipn-h esb-d">Um lugar feito<br>para ficar mais</h2>
<div class="ipn-caps"><p>Legenda curta sobre a foto, em duas linhas.</p><p>Outra legenda: onde fica e quando foi feita.</p></div>
${IMG('panorama bem largo', 'ipn-ph')}`,
    `
.esb-intro-panorama{height:100svh;min-height:640px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:12svh 0 0}
.esb-intro-panorama .ipn-h{font-size:clamp(48px,6.5vw,96px);line-height:.95;letter-spacing:-.03em}
.esb-intro-panorama .ipn-caps{display:flex;gap:48px;margin-top:28px;font-size:13px}
.esb-intro-panorama .ipn-caps p{width:150px;text-align:left}
.esb-intro-panorama .ipn-ph{flex:none;width:100vw;margin-top:40px;aspect-ratio:21/9;height:auto;border-radius:0}
@media (max-width:640px){.esb-intro-panorama{align-items:flex-start;text-align:left;padding:48px 20px 0}.esb-intro-panorama .ipn-h{font-size:12vw}.esb-intro-panorama .ipn-caps{display:block;font-size:14px}.esb-intro-panorama .ipn-caps p{width:auto;display:inline}.esb-intro-panorama .ipn-ph{margin:32px -20px 0;aspect-ratio:4/5}}
`
  ),

  b(
    'intro-tiles',
    'intro',
    'Slogan num quadro de blocos',
    'intro-statement-tiles',
    `
<div class="itl-board">
  <div class="itl-t itl-a"><h2 class="esb-d">Feito<br>pra durar</h2></div>
  <div class="itl-t itl-b"><p class="esb-d">2019</p></div>
  <div class="itl-t itl-c">${IMG('foto')}</div>
  <div class="itl-t itl-d"><p>Conte aqui, em 90 a 130 palavras, a história por trás do slogan. Quem começou, por quê, e o que mudou desde então. Use frases curtas e detalhes concretos: um endereço, um primeiro cliente, uma decisão difícil que vocês tomaram e manteriam de novo. Diga o que vocês não fazem de jeito nenhum, porque isso também conta quem vocês são. Termine olhando para frente: o que vem agora e por que vale a pena acompanhar.</p></div>
</div>`,
    `
.esb-intro-tiles{padding:8px}
.esb-intro-tiles .itl-board{display:grid;grid-template-columns:repeat(12,1fr);grid-template-rows:38svh 38svh auto;gap:8px}
.esb-intro-tiles .itl-t{position:relative;overflow:hidden;border-radius:min(var(--esb-radius),8px)}
.esb-intro-tiles .itl-a{grid-column:1/9;grid-row:1/3;display:flex;align-items:flex-end;padding:20px;background:#151515;color:#f4f1ea}
.esb-intro-tiles .itl-a h2,.esb-intro-tiles .itl-b p{font-size:clamp(64px,9vw,132px);line-height:.86;letter-spacing:-.04em;font-weight:900;text-transform:uppercase}
.esb-intro-tiles .itl-b{grid-column:9/13;display:flex;align-items:flex-end;padding:20px;background:var(--esb-tone2)}
.esb-intro-tiles .itl-c{grid-column:9/13;grid-row:2}
.esb-intro-tiles .itl-d{grid-column:1/13;display:grid;grid-template-columns:1fr 1fr;padding:40px}
.esb-intro-tiles .itl-d p{grid-column:2;font-size:clamp(19px,1.6vw,24px);line-height:1.35}
@media (max-width:640px){.esb-intro-tiles{padding:6px}.esb-intro-tiles .itl-board{grid-template-columns:1fr 1fr;grid-template-rows:46svh auto auto;gap:6px}.esb-intro-tiles .itl-a{grid-column:1/3;grid-row:1}.esb-intro-tiles .itl-a h2{font-size:17vw}.esb-intro-tiles .itl-b{grid-column:1;grid-row:2;aspect-ratio:1}.esb-intro-tiles .itl-b p{font-size:13vw}.esb-intro-tiles .itl-c{grid-column:2;grid-row:2;aspect-ratio:1}.esb-intro-tiles .itl-d{grid-column:1/3;display:block;padding:20px}.esb-intro-tiles .itl-d p{font-size:18px}}
`
  ),

  b(
    'intro-four-cols',
    'intro',
    'Abertura e quatro colunas pequenas',
    'intro-lead-over-four-columns',
    `
<p class="i4c-lead esb-d">Conte aqui, em 30 a 40 palavras, o essencial: quem é a {{brand}}, o que faz e por que alguém deveria continuar lendo. Três linhas que soam como o começo de uma boa conversa.</p>
<div class="i4c-cols">
  <p><b>Quem somos.</b> Um parágrafo curto sobre as pessoas por trás do nome, desde quando estão juntas e o que cada uma faz no dia a dia.</p>
  <p><b>O que fazemos.</b> Um parágrafo curto e concreto sobre o serviço ou o produto, com um exemplo real de entrega recente.</p>
  <p><b>Onde estamos.</b> O bairro, a cidade, se atendem à distância e como é chegar até vocês pela primeira vez.</p>
  <p><b>Como falar.</b> O melhor canal, o horário e em quanto tempo a pessoa recebe resposta. Pode ser o WhatsApp.</p>
</div>`,
    `
.esb-intro-four-cols{padding:96px 20px}
.esb-intro-four-cols .i4c-lead{font-size:clamp(22px,2.2vw,32px);line-height:1.2}
.esb-intro-four-cols .i4c-cols{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;align-items:start;margin-top:72px}
.esb-intro-four-cols .i4c-cols p{font-size:15px;line-height:1.45;color:var(--esb-soft)}
.esb-intro-four-cols .i4c-cols b{color:var(--esb-ink)}
@media (max-width:760px){.esb-intro-four-cols .i4c-lead{font-size:20px}.esb-intro-four-cols .i4c-cols{grid-template-columns:1fr 1fr;gap:40px 20px}.esb-intro-four-cols .i4c-cols p{font-size:14px}}
`
  ),

  b(
    'intro-pinned-sentence',
    'intro',
    'Frase parada, fotos passando por trás',
    'intro-pinned-sentence-photos-pass',
    `
<div class="ips-wrap">
  <div class="ips-pin"><p class="esb-d">Cada detalhe aqui foi pensado para você se sentir em casa desde o primeiro minuto.</p></div>
  ${IMG('retrato 4:5', 'ips-a')}${IMG('paisagem 16:10', 'ips-b')}${IMG('quadrada', 'ips-c')}
</div>`,
    `
.esb-intro-pinned-sentence{padding:0;overflow:clip}
.esb-intro-pinned-sentence .ips-wrap{position:relative;min-height:300svh;padding-bottom:20svh}
.esb-intro-pinned-sentence .ips-pin{position:sticky;top:0;z-index:2;height:100svh;margin-bottom:-100svh;display:grid;place-items:center;mix-blend-mode:difference;color:#fff;pointer-events:none}
.esb-intro-pinned-sentence .ips-pin p{width:62vw;text-align:center;font-size:clamp(36px,4.6vw,68px);line-height:1.1;font-weight:600;letter-spacing:-.02em}
.esb-intro-pinned-sentence .ips-wrap>img{display:block;height:auto;border-radius:0}
.esb-intro-pinned-sentence .ips-a{width:24vw;aspect-ratio:4/5;margin:80svh 0 0 6vw}
.esb-intro-pinned-sentence .ips-b{width:38vw;aspect-ratio:16/10;margin:70svh 0 0 auto}
.esb-intro-pinned-sentence .ips-c{width:18vw;aspect-ratio:1;margin:70svh 0 0 30vw}
@media (max-width:640px){.esb-intro-pinned-sentence .ips-wrap{min-height:260svh}.esb-intro-pinned-sentence .ips-pin{place-items:start center;padding-top:40svh}.esb-intro-pinned-sentence .ips-pin p{width:auto;padding:0 20px;font-size:8.4vw}.esb-intro-pinned-sentence .ips-a{width:64%;margin:60svh 0 0 20px}.esb-intro-pinned-sentence .ips-b{width:78%;margin:50svh 20px 0 auto}.esb-intro-pinned-sentence .ips-c{width:52%;margin:50svh 0 0 20px}}
`
  ),

  b(
    'intro-crossing',
    'intro',
    'Título que atravessa para dentro da foto',
    'intro-headline-crossing-onto-a-photograph',
    `
<div class="icr-ph">${IMG('foto vertical, canto de cima claro')}</div>
<h2 class="icr-h"><span>Casa de campo</span><span class="icr-l2" data-t="perto da cidade">perto da cidade</span></h2>
<p class="icr-p">Um parágrafo de até 25 palavras que convida a continuar descendo e conhecer o lugar.</p>
${IMG('foto menor', 'icr-sm')}`,
    `
.esb-intro-crossing{min-height:130svh;padding:0}
.esb-intro-crossing .icr-ph{position:absolute;right:0;top:46svh;width:min(720px,50vw);aspect-ratio:3/4}
.esb-intro-crossing .icr-h{position:relative;z-index:1;padding:34svh 0 0 32px;font-family:Georgia,'Times New Roman',serif;font-weight:300;text-transform:uppercase;font-size:clamp(48px,5.6vw,88px);line-height:1.04;letter-spacing:.01em}
.esb-intro-crossing .icr-h span{display:block;white-space:nowrap}
.esb-intro-crossing .icr-l2{position:relative;padding-left:22vw}
.esb-intro-crossing .icr-p{position:relative;max-width:min(40vw,520px);margin:32px 0 0 32px;font-size:22px;line-height:1.4}
.esb-intro-crossing .icr-sm{position:absolute;left:32px;bottom:-60px;width:360px;height:400px}
@media (max-width:640px){.esb-intro-crossing{min-height:0;padding-bottom:48px}.esb-intro-crossing .icr-ph{top:calc(48px + 10vw);width:75%}.esb-intro-crossing .icr-h{padding:48px 0 0 20px;font-size:10vw}.esb-intro-crossing .icr-l2{padding-left:0;margin-top:calc(75vw * 4 / 3 - 30vw)}.esb-intro-crossing .icr-p{max-width:none;margin:24px 20px 0;font-size:17px}.esb-intro-crossing .icr-sm{position:static;width:50%;height:auto;aspect-ratio:9/10;margin:32px 0 0 20px}}
`
  ),
];

export const CONTACT = [
  b(
    'contact-rows',
    'contact',
    'Endereço em linhas grandes',
    'contact-address-display-rows',
    `
<address class="crw-list esb-d">
  <p class="crw-r">{{brand}}${IMG('foto da fachada', 'crw-ph')}</p>
  <a class="crw-r" href="https://maps.google.com/?q=Rua+Exemplo+123">Rua Exemplo, 123</a>
  <p class="crw-r">Sua Cidade, 00000-000</p>
  <p class="crw-r"><span>Seg a sex</span> <span>9h às 18h</span></p>
  <a class="crw-r" href="tel:+5511900000000">(11) 90000-0000</a>
  <a class="crw-r crw-hi" href="mailto:contato@exemplo.com">Olá <i aria-hidden="true">${ARROW}</i><span style="${SR}">mande um e-mail</span></a>
</address>`,
    `
.esb-contact-rows{padding:0}
.esb-contact-rows .crw-list{font-style:normal}
.esb-contact-rows .crw-r{position:relative;display:flex;align-items:flex-end;gap:24px;min-height:150px;padding:0 20px 24px;font-size:clamp(40px,6vw,88px);line-height:1;letter-spacing:-.03em;text-decoration:none}
.esb-contact-rows .crw-r:nth-child(odd){background:var(--esb-tone)}
.esb-contact-rows a.crw-r:hover{color:var(--esb-accent)}
.esb-contact-rows .crw-ph{position:absolute;right:20px;top:50%;translate:0 -50%;width:96px;height:96px;border-radius:50%}
.esb-contact-rows .crw-hi{align-items:center;padding-block:24px}
.esb-contact-rows .crw-hi i{display:grid;place-items:center;width:.9em;height:.9em;border-radius:50%;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-contact-rows .crw-hi i svg{width:.45em;height:.45em}
@media (max-width:640px){.esb-contact-rows .crw-r{min-height:84px;padding:0 16px 16px;font-size:9.6vw}.esb-contact-rows .crw-r span{display:block}.esb-contact-rows .crw-r:nth-child(4){flex-direction:column;align-items:flex-start;gap:0}.esb-contact-rows .crw-ph{width:56px;height:56px;right:16px}.esb-contact-rows .crw-hi{justify-content:space-between;background:var(--esb-accent)!important;color:var(--esb-accent-ink)}.esb-contact-rows .crw-hi i{width:56px;height:56px;background:var(--esb-accent-ink);color:var(--esb-accent)}}
`
  ),

  b(
    'contact-email',
    'contact',
    'E-mail gigante na tela toda',
    'contact-email-display',
    `
<p class="cem-say">Conta pra gente o que você precisa. A gente responde no mesmo dia.</p>
<a class="cem-mail esb-d" href="mailto:contato@exemplo.com">contato@<wbr>exemplo.com</a>
<div class="cem-foot"><p>(11) 90000-0000 · Sua cidade</p><nav><a href="#">Instagram</a><a href="#">WhatsApp</a><a href="#">LinkedIn</a></nav></div>`,
    `
.esb-contact-email{min-height:100svh;display:flex;flex-direction:column;background:var(--esb-ink);color:var(--esb-bg);padding-block:40px 32px}
.esb-contact-email .cem-say{max-width:32ch;font-size:clamp(18px,1.5vw,22px)}
.esb-contact-email .cem-mail{margin:auto 0 12vh;font-size:clamp(48px,8vw,140px);line-height:1;letter-spacing:-.04em;font-weight:300;text-decoration:none;white-space:nowrap;transition:color .2s}
.esb-contact-email .cem-mail:hover{color:var(--esb-accent)}
.esb-contact-email .cem-foot{display:flex;justify-content:space-between;gap:16px;font-size:14px}
.esb-contact-email .cem-foot nav{display:flex;gap:20px}
.esb-contact-email .cem-foot a{text-decoration:none}
@media (max-width:640px){.esb-contact-email{min-height:86svh}.esb-contact-email .cem-say{font-size:18px}.esb-contact-email .cem-mail{white-space:normal;font-size:11.5vw;margin:auto 0 40px}.esb-contact-email .cem-foot{flex-direction:column;font-size:15px;gap:12px}}
`
  ),

  b(
    'contact-strip-form',
    'contact',
    'Fotos correndo e formulário em três blocos',
    'contact-photo-strip-three-cell-bar',
    `
<div class="csf-strip" aria-hidden="true"><div class="csf-track">${[0, 1].map(() => ['3:4', '1:1', '3:2', '3:4', '1:1', '3:2', '3:4', '1:1', '3:2', '1:1'].map((r, i) => `<img class="esb-ph csf-${r.replace(':', '')}" src="{{img:foto ${i + 1}}}" alt="">`).join('')).join('')}</div></div>
<h2 class="csf-h esb-d">Receba as novidades</h2>
<form class="csf-bar" action="mailto:contato@exemplo.com" method="post" enctype="text/plain">
  <label><span style="${SR}">Seu nome</span><input name="nome" placeholder="Seu nome" required></label>
  <label><span style="${SR}">Seu e-mail</span><input type="email" name="email" placeholder="seu@email.com" required></label>
  <button type="submit">{{cta}}</button>
</form>
<div class="csf-small"><small>Uma mensagem por mês. Sem spam.</small><small>Cancele quando quiser.</small></div>`,
    `
.esb-contact-strip-form{min-height:80svh;padding-block:48px 64px;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-contact-strip-form .csf-strip{margin-inline:calc(-1 * clamp(20px,4vw,48px));overflow:hidden}
.esb-contact-strip-form .csf-track{display:flex;gap:8px;width:max-content;animation:esb-csf 60s linear infinite}
.esb-contact-strip-form .csf-track img{height:150px;flex:none}
.esb-contact-strip-form .csf-34{width:112px}.esb-contact-strip-form .csf-11{width:150px}.esb-contact-strip-form .csf-32{width:225px}
@keyframes esb-csf{to{transform:translateX(-50%)}}
.esb-contact-strip-form .csf-h{margin-top:72px;font-size:clamp(36px,4vw,60px);line-height:1}
.esb-contact-strip-form .csf-bar{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:40px}
.esb-contact-strip-form .csf-bar input,.esb-contact-strip-form .csf-bar button{width:100%;height:96px;border:0;border-radius:var(--esb-radius);font:inherit;font-size:18px;text-align:center}
.esb-contact-strip-form .csf-bar input{background:color-mix(in srgb,var(--esb-accent) 70%,#fff);color:var(--esb-ink)}
.esb-contact-strip-form .csf-bar input::placeholder{color:color-mix(in srgb,var(--esb-ink) 60%,transparent)}
.esb-contact-strip-form .csf-bar input:focus{outline:none;background:#fff}
.esb-contact-strip-form .csf-bar button{background:var(--esb-ink);color:var(--esb-bg);font-weight:600;cursor:pointer}
.esb-contact-strip-form .csf-small{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px;font-size:13px}
.esb-contact-strip-form .csf-small small:last-child{grid-column:3}
@media (max-width:640px){.esb-contact-strip-form .csf-track{animation:none}.esb-contact-strip-form .csf-strip{overflow-x:auto}.esb-contact-strip-form .csf-track img{height:110px}.esb-contact-strip-form .csf-h{font-size:9vw}.esb-contact-strip-form .csf-bar{grid-template-columns:1fr}.esb-contact-strip-form .csf-bar input,.esb-contact-strip-form .csf-bar button{height:60px}.esb-contact-strip-form .csf-small{display:block}.esb-contact-strip-form .csf-small small{display:block}}
`
  ),

  b(
    'contact-coupon',
    'contact',
    'Formulário em forma de cupom',
    'contact-clip-out-coupon',
    `
<form class="ccp-card" action="mailto:contato@exemplo.com" method="post" enctype="text/plain">
  <div class="ccp-l"><h2 class="esb-d">Recorte<br>e mande</h2><p>A gente responde em até um dia útil, com preço e prazo.</p></div>
  <div class="ccp-r">
    ${[
      ['nome', 'Seu nome', 'text'],
      ['email', 'Seu e-mail', 'email'],
      ['telefone', 'WhatsApp', 'tel'],
      ['assunto', 'O que você precisa?', 'text'],
    ]
      .map(([n, p, t]) => `<label><span style="${SR}">${p}</span><input type="${t}" name="${n}" placeholder="${p}"></label>`)
      .join('')}
    <button type="submit">{{cta}}</button>
  </div>
</form>`,
    `
.esb-contact-coupon{padding-block:120px}
.esb-contact-coupon .ccp-card{--n:28px;width:83.3%;margin:0 auto;display:grid;grid-template-columns:46fr 54fr;border-radius:14px;background:var(--esb-accent);color:var(--esb-accent-ink);-webkit-mask:radial-gradient(circle calc(var(--n) / 2) at 46% 0,transparent 98%,#000) top/100% 51% no-repeat,radial-gradient(circle calc(var(--n) / 2) at 46% 100%,transparent 98%,#000) bottom/100% 51% no-repeat;mask:radial-gradient(circle calc(var(--n) / 2) at 46% 0,transparent 98%,#000) top/100% 51% no-repeat,radial-gradient(circle calc(var(--n) / 2) at 46% 100%,transparent 98%,#000) bottom/100% 51% no-repeat}
.esb-contact-coupon .ccp-l{display:flex;flex-direction:column;justify-content:space-between;gap:32px;padding:48px;border-right:5px dotted var(--esb-bg)}
.esb-contact-coupon h2{font-size:clamp(28px,3vw,44px);line-height:1;font-weight:900;text-transform:uppercase}
.esb-contact-coupon .ccp-l p{font-size:16px;max-width:30ch}
.esb-contact-coupon .ccp-r{display:grid;gap:10px;padding:48px}
.esb-contact-coupon input{width:100%;height:52px;padding:0 16px;border:0;border-radius:8px;background:color-mix(in srgb,var(--esb-accent) 72%,#fff);color:var(--esb-ink);font:inherit;font-size:16px}
.esb-contact-coupon input::placeholder{color:color-mix(in srgb,var(--esb-ink) 60%,transparent)}
.esb-contact-coupon input:focus{outline:2px solid var(--esb-ink);outline-offset:1px}
.esb-contact-coupon button{height:56px;margin-top:6px;border:0;border-radius:8px;background:var(--esb-ink);color:var(--esb-bg);font:inherit;font-weight:600;cursor:pointer}
@media (max-width:760px){.esb-contact-coupon{padding:64px 12px}.esb-contact-coupon .ccp-card{width:100%;grid-template-columns:1fr;-webkit-mask:none;mask:none}.esb-contact-coupon .ccp-l{border-right:0;border-bottom:5px dotted var(--esb-bg);padding:32px 24px}.esb-contact-coupon .ccp-r{padding:24px}.esb-contact-coupon input{height:54px}}
`
  ),

  b(
    'contact-one-field',
    'contact',
    'Uma pergunta e um campo só',
    'contact-single-field',
    `
<div class="c1f-col">
  <p class="c1f-q"><span class="esb-soft">Ficou com alguma dúvida?</span><br>Deixa seu e-mail que a gente chama.</p>
  <form class="c1f-f" action="mailto:contato@exemplo.com" method="post" enctype="text/plain"><label><span style="${SR}">Seu e-mail</span><input type="email" name="email" placeholder="seu@email.com" required></label><button type="submit" aria-label="Enviar">${ARROW}</button></form>
  <p class="c1f-next esb-soft">Você recebe uma resposta em até um dia útil.</p>
  <dl class="c1f-info"><div><dt>E-mail</dt><dd>contato@exemplo.com</dd></div><div><dt>Telefone</dt><dd>(11) 90000-0000</dd></div><div><dt>Endereço</dt><dd>Rua Exemplo, 123, Sua cidade</dd></div></dl>
</div>`,
    `
.esb-contact-one-field{padding:200px 0 160px}
.esb-contact-one-field .c1f-col{width:min(100%,520px);margin:0 auto}
.esb-contact-one-field .c1f-q{font-size:clamp(22px,2vw,28px);line-height:1.25;font-weight:500}
.esb-contact-one-field .c1f-f{position:relative;margin-top:28px}
.esb-contact-one-field input{width:100%;height:64px;padding:0 64px 0 20px;border:0;border-radius:12px;background:#fff;color:#1a1a1a;font:inherit;font-size:17px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.esb-contact-one-field input:focus{outline:none;box-shadow:inset 0 0 0 2px var(--esb-accent)}
.esb-contact-one-field button{position:absolute;right:10px;top:10px;width:44px;height:44px;display:grid;place-items:center;border:0;border-radius:50%;background:var(--esb-accent);color:var(--esb-accent-ink);cursor:pointer}
.esb-contact-one-field .c1f-next{margin-top:16px;font-size:13px}
.esb-contact-one-field .c1f-info{margin-top:72px;display:grid;gap:8px;font-size:14px}
.esb-contact-one-field .c1f-info div{display:grid;grid-template-columns:100px 1fr}
.esb-contact-one-field dt{color:var(--esb-soft)}
.esb-contact-one-field dd{margin:0}
@media (max-width:640px){.esb-contact-one-field{padding:120px 20px}.esb-contact-one-field .c1f-q{font-size:22px}.esb-contact-one-field input{height:60px}.esb-contact-one-field button{top:8px}.esb-contact-one-field .c1f-info{gap:20px}.esb-contact-one-field .c1f-info div{grid-template-columns:1fr}}
`
  ),

  b(
    'contact-visit-card',
    'contact',
    'Cartão de visita sobre a foto do lugar',
    'contact-visit-card-on-photograph',
    `
${IMG('foto do lugar', 'cvc-bg')}
<div class="cvc-card">
  <h2>Venha nos ver</h2>
  <p>Rua Exemplo, 123<br>Bairro, Sua cidade</p>
  <dl><div><dt>Seg a sex</dt><dd>9h – 18h</dd></div><div><dt>Sábado</dt><dd>9h – 13h</dd></div><div><dt>Domingo</dt><dd>fechado</dd></div></dl>
  <a class="cvc-tel" href="tel:+5511900000000">(11) 90000-0000</a>
  <a class="cvc-btn" href="#agendar">{{cta}}</a>
</div>`,
    `
.esb-contact-visit-card{height:100svh;min-height:640px;padding:0}
.esb-contact-visit-card .cvc-bg{position:absolute;inset:0}
.esb-contact-visit-card .cvc-card{position:absolute;top:60px;right:60px;width:380px;display:grid;gap:16px;padding:32px 32px 0;border-radius:8px;overflow:hidden;background:var(--esb-bg);color:var(--esb-ink)}
.esb-contact-visit-card h2{font-size:28px;font-weight:300}
.esb-contact-visit-card .cvc-card>p{font-size:16px}
.esb-contact-visit-card dl{display:grid;gap:4px;font-size:15px}
.esb-contact-visit-card dl div{display:flex;justify-content:space-between}
.esb-contact-visit-card dd{margin:0;font-variant-numeric:tabular-nums}
.esb-contact-visit-card .cvc-tel{font-size:16px;text-decoration:none}
.esb-contact-visit-card .cvc-btn{display:flex;align-items:center;justify-content:center;height:52px;margin:8px -32px 0;background:var(--esb-accent);color:var(--esb-accent-ink);font-weight:600;text-decoration:none}
@media (max-width:640px){.esb-contact-visit-card{height:auto;min-height:0;padding:0 16px 32px}.esb-contact-visit-card .cvc-bg{position:relative;inset:auto;height:70svh;margin:0 -16px;width:calc(100% + 32px)}.esb-contact-visit-card .cvc-card{position:relative;top:auto;right:auto;width:100%;margin-top:-80px}.esb-contact-visit-card .cvc-btn{height:56px}}
`
  ),

  b(
    'contact-sentence',
    'contact',
    'Frase, retrato e dois links',
    'contact-sentence-portrait-links',
    `
<div class="cst-row">
  <p class="cst-p esb-d">Projetos novos, parcerias, uma dúvida rápida ou só um oi: a caixa de entrada está sempre aberta.</p>
  ${IMG('retrato quadrado', 'cst-ph')}
  <div class="cst-links"><p class="cst-q">Vamos conversar?</p><a href="mailto:contato@exemplo.com">contato@exemplo.com</a><a href="#agendar">Agendar uma conversa</a><small class="esb-soft">Sua cidade · responde em até 1 dia</small></div>
</div>`,
    `
.esb-contact-sentence{padding:160px clamp(20px,4vw,48px) 120px}
.esb-contact-sentence .cst-row{display:grid;grid-template-columns:5fr 2fr 2fr 3fr;gap:24px;align-items:start}
.esb-contact-sentence .cst-p{font-size:clamp(26px,3vw,44px);line-height:1.1;letter-spacing:-.02em}
.esb-contact-sentence .cst-ph{grid-column:3;width:160px;height:160px;border-radius:0}
.esb-contact-sentence .cst-links{display:grid;gap:8px;font-size:18px}
.esb-contact-sentence .cst-q{font-weight:500;margin-bottom:12px}
.esb-contact-sentence .cst-links a{text-underline-offset:4px}
.esb-contact-sentence .cst-links small{margin-top:8px;font-size:14px}
@media (max-width:760px){.esb-contact-sentence{padding:96px 20px}.esb-contact-sentence .cst-row{grid-template-columns:96px 1fr;gap:20px}.esb-contact-sentence .cst-p{grid-column:1/-1;font-size:7.4vw}.esb-contact-sentence .cst-ph{grid-column:1;width:96px;height:96px}.esb-contact-sentence .cst-links{font-size:16px}}
`
  ),
];
