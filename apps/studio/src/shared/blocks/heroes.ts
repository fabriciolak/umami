import { b } from './base';

const TOP = (cls: string) => `
<header class="esb-top ${cls}">
  <strong class="esb-d">{{brand}}</strong>
  <nav><a href="#como-funciona">Como funciona</a><a href="#precos">Preços</a><a class="esb-btn" href="#comecar">{{cta}}</a></nav>
</header>`;

export const HEROES = [
  b(
    'hero-two-fields',
    'hero',
    'Título cortado por dois campos',
    'headline-across-two-fields',
    `${TOP('')}
<div class="h2f-ttl" aria-hidden="true"><span class="h2f-a esb-d">Feito para<br>durar</span><span class="h2f-b esb-d">Feito para<br>durar</span></div>
<h1 class="h2f-sr">Feito para durar</h1>
<p class="h2f-sub">Uma frase de apoio que diz para quem é e o que muda na vida da pessoa.</p>`,
    `
.esb-hero-two-fields{min-height:100svh;background:linear-gradient(var(--esb-bg) 52%,var(--esb-accent) 52%);display:flex;flex-direction:column}
.esb-hero-two-fields .h2f-ttl{position:absolute;left:50%;top:52%;translate:-50% -50%;width:min(92%,1200px);text-align:center}
.esb-hero-two-fields .h2f-ttl span{display:block;font-weight:900;text-transform:uppercase;font-size:clamp(56px,9.5vw,150px);line-height:.86;letter-spacing:-.02em}
.esb-hero-two-fields .h2f-a{color:var(--esb-accent);clip-path:inset(0 0 50% 0)}
.esb-hero-two-fields .h2f-b{position:absolute;inset:0;color:var(--esb-deep);clip-path:inset(50% 0 0 0)}
.esb-hero-two-fields .h2f-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.esb-hero-two-fields .h2f-sub{position:absolute;left:50%;bottom:56px;translate:-50% 0;width:min(90%,46ch);text-align:center;font-size:clamp(17px,1.5vw,20px);color:var(--esb-accent-ink)}
`
  ),

  b(
    'hero-card-room',
    'hero',
    'Cartão sobre foto escurecida',
    'card-over-dim-room',
    `
<img class="esb-ph hcr-bg" src="{{img:foto do ambiente}}" alt="">
<div class="hcr-card">
  <h1 class="hcr-ttl esb-d"><span>Agende</span><span>sua</span><span>visita</span></h1>
  <div class="hcr-facts esb-d"><p>Seg a sex, 9h às 18h<br>Resposta em até 24h<br>Sem compromisso</p><p>Conte o que você precisa e receba uma proposta clara, com prazo e preço.</p></div>
  <div class="hcr-foot"><small>{{brand}}</small><a class="esb-btn" href="#comecar">{{cta}}</a><a class="esb-link" href="#como-funciona">Como funciona</a></div>
</div>`,
    `
.esb-hero-card-room{min-height:100svh;display:grid;place-items:center;padding-block:48px}
.esb-hero-card-room .hcr-bg{position:absolute;inset:0;filter:brightness(.7)}
.esb-hero-card-room .hcr-card{position:relative;width:min(100%,760px);min-height:62svh;display:grid;grid-template-rows:auto 1fr auto;gap:28px;padding:32px;background:var(--esb-accent-soft);color:var(--esb-ink)}
.esb-hero-card-room .hcr-ttl{display:flex;justify-content:space-between;gap:12px;font-weight:800;text-transform:uppercase;font-size:clamp(24px,2.6vw,38px);line-height:1;letter-spacing:-.01em}
.esb-hero-card-room .hcr-facts{display:grid;gap:22px;align-content:start;font-size:clamp(20px,2vw,28px);line-height:1.05;font-weight:600}
.esb-hero-card-room .hcr-facts p:last-child{max-width:30ch;font-weight:400}
.esb-hero-card-room .hcr-foot{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;font-size:14px}
.esb-hero-card-room .hcr-foot a:last-child{justify-self:end}
@media (max-width:640px){.esb-hero-card-room .hcr-foot{grid-template-columns:1fr;justify-items:start}.esb-hero-card-room .hcr-foot a:last-child{justify-self:start}}
`
  ),

  b(
    'hero-stacked-name',
    'hero',
    'Nome gigante em duas tintas',
    'stacked-name-two-inks',
    `
<header class="esb-top"><strong class="esb-d">{{brand}}</strong><nav><a href="#como-funciona">Como funciona</a><a href="#precos">Preços</a><a class="esb-link" href="#comecar">{{cta}}</a></nav></header>
<h1 class="hsn-name esb-d"><span>{{brand1}}</span><span>{{brand2}}</span></h1>
<p class="hsn-sub">Uma frase curta que diz para quem é e o que muda.</p>`,
    `
.esb-hero-stacked-name{min-height:100svh;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-hero-stacked-name .hsn-name{margin-top:12svh;font-weight:800;font-size:clamp(64px,15vw,230px);line-height:.82;letter-spacing:-.04em}
.esb-hero-stacked-name .hsn-name span{display:block}
.esb-hero-stacked-name .hsn-name span:last-child{color:var(--esb-deep)}
.esb-hero-stacked-name .hsn-sub{position:absolute;right:clamp(20px,4vw,48px);bottom:40px;max-width:30ch;text-align:right;font-size:18px}
@media (max-width:640px){.esb-hero-stacked-name .hsn-sub{position:static;margin:48px 0 40px auto}}
`
  ),

  b(
    'hero-photo-strip',
    'hero',
    'Frase com faixa de foto no lugar de uma palavra',
    'sentence-with-photo-strip',
    `
<header class="esb-top"><strong class="esb-d">{{brand}}</strong><nav><a href="#como-funciona">Como funciona</a><a href="#precos">Preços</a></nav></header>
<h1 class="hps-line esb-d"><span>Veja</span><img class="esb-ph hps-strip" src="{{img:faixa larga}}" alt=""><span>de perto</span></h1>
<div class="hps-act"><a class="esb-btn" href="#comecar">{{cta}}</a></div>
<p class="hps-sub">Uma frase de apoio que explica o que a pessoa ganha se continuar descendo.</p>`,
    `
.esb-hero-photo-strip{min-height:100svh;background:var(--esb-tone);display:flex;flex-direction:column}
.esb-hero-photo-strip .hps-line{display:flex;align-items:baseline;gap:.18em;margin-top:auto;font-weight:800;text-transform:uppercase;font-size:clamp(36px,8.6vw,168px);line-height:1;letter-spacing:-.03em;white-space:nowrap}
.esb-hero-photo-strip .hps-strip{flex:1;min-width:1.2em;height:.72em;border-radius:14px;align-self:center}
.esb-hero-photo-strip .hps-act{display:flex;justify-content:center;margin-top:clamp(48px,8vh,150px)}
.esb-hero-photo-strip .hps-sub{margin:auto auto 48px;max-width:44ch;text-align:center;font-size:clamp(17px,1.6vw,22px)}
`
  ),

  b(
    'hero-plinth',
    'hero',
    'Objeto único sobre um pedestal',
    'single-object-on-plinth',
    `
<div class="hpl-top"><strong class="hpl-mark esb-d">{{brand}}</strong><p class="hpl-sub esb-soft">Uma frase curta sobre o produto: o que faz e para quem é.</p></div>
<div class="hpl-stage"><div class="hpl-plinth"></div><img class="esb-ph hpl-obj" src="{{img:produto em fundo liso}}" alt=""></div>
<div class="hpl-act"><a class="esb-btn" href="#comecar">{{cta}}</a></div>
<h1 class="hpl-sr">{{brand}}</h1>`,
    `
.esb-hero-plinth{min-height:100svh;display:flex;flex-direction:column;padding-block:56px}
.esb-hero-plinth .hpl-top{display:flex;justify-content:space-between;align-items:flex-start;gap:24px}
.esb-hero-plinth .hpl-mark{font-size:clamp(40px,5.6vw,80px);line-height:.9;font-weight:800;letter-spacing:-.03em}
.esb-hero-plinth .hpl-sub{max-width:36ch;text-align:right;font-size:15px}
.esb-hero-plinth .hpl-stage{position:relative;display:grid;place-items:center;margin:auto 0 0;min-height:52svh}
.esb-hero-plinth .hpl-plinth{position:absolute;width:min(520px,80vw);aspect-ratio:1;border-radius:22%;background:var(--esb-tone)}
.esb-hero-plinth .hpl-obj{position:relative;width:auto;height:min(440px,46svh);aspect-ratio:3/4;border-radius:8px;mix-blend-mode:multiply}
.esb-hero-plinth .hpl-act{display:flex;justify-content:center;margin-top:40px}
.esb-hero-plinth .hpl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
@media (max-width:640px){.esb-hero-plinth .hpl-top{flex-direction:column}.esb-hero-plinth .hpl-sub{text-align:left}}
`
  ),

  b(
    'hero-statement',
    'hero',
    'Frase em degrau, de ponta a ponta',
    'two-line-statement-full-width',
    `
<header class="esb-top"><strong class="esb-d">{{brand}}</strong><nav><a href="#como-funciona">Como funciona</a><a href="#precos">Preços</a></nav></header>
<h1 class="hst-ttl esb-d"><span>Diga o resultado</span><span>em duas linhas</span></h1>
<div class="hst-foot"><p>Uma frase de apoio com o problema que você resolve e para quem resolve.</p><a class="esb-btn hst-btn" href="#comecar">{{cta}}</a></div>`,
    `
.esb-hero-statement{min-height:100svh;display:flex;flex-direction:column}
.esb-hero-statement .hst-ttl{margin-top:12svh;font-weight:700;font-size:clamp(52px,10.5vw,200px);line-height:.86;letter-spacing:-.05em}
.esb-hero-statement .hst-ttl span{display:block}
.esb-hero-statement .hst-ttl span:last-child{text-align:right}
.esb-hero-statement .hst-foot{display:flex;justify-content:space-between;align-items:flex-end;gap:32px;margin-top:auto;padding-bottom:28px}
.esb-hero-statement .hst-foot p{max-width:44ch;font-size:clamp(17px,1.6vw,22px)}
.esb-hero-statement .hst-btn{background:var(--esb-ink);color:var(--esb-bg);border-radius:0}
@media (max-width:640px){.esb-hero-statement .hst-ttl span:last-child{text-align:left}.esb-hero-statement .hst-foot{flex-direction:column;align-items:flex-start}}
`
  ),
];
