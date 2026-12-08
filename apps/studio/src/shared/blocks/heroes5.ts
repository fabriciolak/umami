import { b } from './base';

// Third batch of heroes (taste-skill blueprints, MIT), part 3.

const SR = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
const IMG = (label: string, cls = '', style = '') => `<img class="esb-ph${cls ? ' ' + cls : ''}" src="{{img:${label}}}" alt=""${style ? ` style="${style}"` : ''}>`;
const LINKS = (n = 3) => ['Como funciona', 'Preços', 'Dúvidas', 'Contato', 'Blog'].slice(0, n).map((l, i) => `<a href="#${['como-funciona', 'precos', 'perguntas', 'contato', 'blog'][i]}">${l}</a>`).join('');

export const HEROES5 = [
  b(
    'hero-stepped-title',
    'hero',
    'Título em degrau com duas fotos',
    'stepped-title-two-photos',
    `
<header class="hst2-top"><a href="#sobre">Sobre</a><strong class="esb-d">{{brand}}</strong><a href="#comecar">{{cta}}</a></header>
${IMG('paisagem pequena', 'hst2-land')}
<h1 class="hst2-h"><span>Casa</span><span>de praia</span></h1>
${IMG('foto 4:5', 'hst2-tall')}
<p class="hst2-sub">Uma frase de apoio de até 36 caracteres por linha sobre o lugar.</p>`,
    `
.esb-hero-stepped-title{height:100svh;min-height:640px;padding:0 6vw;overflow:hidden;background:#f3f1ec}
.esb-hero-stepped-title .hst2-top{display:flex;justify-content:space-between;padding:24px 0;font-size:15px}
.esb-hero-stepped-title .hst2-top a{text-decoration:none}
.esb-hero-stepped-title .hst2-land{position:absolute;right:6vw;top:10%;width:22vw;aspect-ratio:16/10;height:auto;border-radius:0}
.esb-hero-stepped-title .hst2-h{position:absolute;left:calc(6vw + 7.3vw);right:6vw;top:calc(44% - .8em);font-family:Georgia,'Times New Roman',serif;font-weight:300;font-size:clamp(64px,8.3vw,128px);line-height:1}
.esb-hero-stepped-title .hst2-h span{display:block}
.esb-hero-stepped-title .hst2-h span+span{padding-left:29vw}
.esb-hero-stepped-title .hst2-tall{position:absolute;left:calc(6vw + 7.3vw);top:calc(44% + 24px);width:29vw;aspect-ratio:4/5;height:auto;border-radius:0}
.esb-hero-stepped-title .hst2-sub{position:absolute;left:calc(6vw + 36.5vw);top:calc(44% + 1.4 * clamp(64px,8.3vw,128px));max-width:36ch;font-size:20px;color:var(--esb-soft)}
@media (max-width:640px){.esb-hero-stepped-title{padding:0 20px}.esb-hero-stepped-title .hst2-land{right:20px;top:72px;width:46%}.esb-hero-stepped-title .hst2-h{left:20px;right:20px;top:calc(72px + 46vw * .62 + 24px);font-size:15vw}.esb-hero-stepped-title .hst2-h span+span{padding-left:22vw}.esb-hero-stepped-title .hst2-tall{left:20px;top:auto;bottom:-20%;width:72%}.esb-hero-stepped-title .hst2-sub{display:none}}
`
  ),

  b(
    'hero-three-prints',
    'hero',
    'Três fotos penduradas num varal',
    'three-prints-one-line',
    `
<header class="htp-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}</nav><a href="#comecar">{{cta}}</a></header>
<div class="htp-rail">
  <div class="htp-a">${IMG('foto quadrada')}<h1>Fotografia de<br>casas e pessoas</h1><p>Uma frase de apoio de até 30 caracteres por linha.</p></div>
  <figure class="htp-b">${IMG('retrato 3:4')}<figcaption>Casa em Sua cidade, 2025</figcaption></figure>
  <figure class="htp-c">${IMG('paisagem 16:10')}<figcaption>Varanda, fim de tarde</figcaption></figure>
</div>`,
    `
.esb-hero-three-prints{min-height:100svh;padding:0 5vw;overflow:hidden}
.esb-hero-three-prints .htp-top{display:grid;grid-template-columns:1fr auto 1fr;padding:24px 0;font-size:15px}
.esb-hero-three-prints .htp-top nav{display:flex;gap:24px}
.esb-hero-three-prints .htp-top a{text-decoration:none}
.esb-hero-three-prints .htp-top>a{justify-self:end}
.esb-hero-three-prints .htp-rail{display:grid;grid-template-columns:2fr 1fr 4fr 1fr 4fr;align-items:start;margin-top:calc(18svh - 72px)}
.esb-hero-three-prints img{height:auto;border-radius:0}
.esb-hero-three-prints .htp-a img{aspect-ratio:1}
.esb-hero-three-prints .htp-a h1{margin-top:24px;font-weight:300;font-size:clamp(28px,2.8vw,44px);line-height:1.1}
.esb-hero-three-prints .htp-a p{margin-top:12px;max-width:30ch;font-size:16px;color:var(--esb-soft)}
.esb-hero-three-prints figure{margin:0}
.esb-hero-three-prints .htp-b{grid-column:3}.esb-hero-three-prints .htp-b img{aspect-ratio:3/4}
.esb-hero-three-prints .htp-c{grid-column:5;margin-right:-12vw}.esb-hero-three-prints .htp-c img{aspect-ratio:16/10}
.esb-hero-three-prints figcaption{margin-top:8px;font-size:14px}
@media (max-width:640px){.esb-hero-three-prints{padding:0 20px}.esb-hero-three-prints .htp-top{grid-template-columns:1fr auto}.esb-hero-three-prints .htp-top nav{display:none}.esb-hero-three-prints .htp-rail{display:grid;grid-template-columns:1fr 1fr;margin-top:24px;gap:0}.esb-hero-three-prints .htp-b{grid-column:1/-1;grid-row:1;width:72%}.esb-hero-three-prints .htp-a{grid-column:1/-1;grid-row:2;display:grid;grid-template-columns:1fr 38%;gap:12px;margin-top:24px}.esb-hero-three-prints .htp-a img{grid-column:2;grid-row:1/3;position:relative}.esb-hero-three-prints .htp-a h1{grid-row:1;align-self:end;font-size:8vw}.esb-hero-three-prints .htp-a p{grid-column:1}.esb-hero-three-prints .htp-c{grid-column:1/-1;margin:32px -20px 0}}
`
  ),

  b(
    'hero-two-prints-dark',
    'hero',
    'Duas fotos acesas no escuro',
    'two-prints-in-darkness',
    `
<header class="hpd-top"><nav><strong class="esb-d">{{brand}}</strong>${LINKS(3)}</nav><a class="hpd-btn" href="#comecar">{{cta}}</a></header>
${IMG('retrato 4:5 escuro', 'hpd-big')}${IMG('quadrada escura', 'hpd-small')}
<h1 class="hpd-h">Objetos que contam<br>uma história</h1>
<p class="hpd-sub">Uma frase de apoio de até 24 caracteres por linha.</p>`,
    `
.esb-hero-two-prints-dark{height:100svh;min-height:640px;padding:0 30px;background:#121416;color:#e9e6df}
.esb-hero-two-prints-dark .hpd-top{display:flex;justify-content:space-between;align-items:center;padding:30px 0;font-size:15px}
.esb-hero-two-prints-dark .hpd-top nav{display:flex;gap:24px;align-items:baseline}
.esb-hero-two-prints-dark .hpd-top a{text-decoration:none}
.esb-hero-two-prints-dark .hpd-btn{display:flex;align-items:center;height:40px;padding:0 18px;background:#e9e6df;color:#121416!important;font-weight:600}
.esb-hero-two-prints-dark .hpd-big{position:absolute;left:41.6%;top:14%;width:34vw;max-height:76svh;aspect-ratio:4/5;height:auto;border-radius:0}
.esb-hero-two-prints-dark .hpd-small{position:absolute;left:8.3%;top:52%;width:12vw;aspect-ratio:1;height:auto;filter:brightness(.7);border-radius:0}
.esb-hero-two-prints-dark .hpd-h{position:absolute;left:30px;bottom:30px;font-size:clamp(26px,2.5vw,40px);line-height:1.15;font-weight:400}
.esb-hero-two-prints-dark .hpd-sub{position:absolute;right:30px;bottom:34px;max-width:24ch;font-size:16px;color:#8f8c86}
@media (max-width:640px){.esb-hero-two-prints-dark{padding:0 20px}.esb-hero-two-prints-dark .hpd-top nav a{display:none}.esb-hero-two-prints-dark .hpd-big{left:auto;right:20px;top:12%;width:78%}.esb-hero-two-prints-dark .hpd-small{left:20px;top:calc(12% + 78vw * 1.25 - 24px - 30vw);width:30%}.esb-hero-two-prints-dark .hpd-h{left:20px;bottom:84px;font-size:6.4vw}.esb-hero-two-prints-dark .hpd-sub{left:20px;right:auto;bottom:24px;font-size:15px}}
`
  ),

  b(
    'hero-void-axis',
    'hero',
    'Vazio em cima, frase no eixo embaixo',
    'void-then-statement-on-axis',
    `
<header class="hva-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(2)}</nav><a href="#comecar">{{cta}}</a></header>
<p class="hva-sub">Uma frase de apoio de até 32 caracteres por linha, ao lado do título.</p>
<h1 class="hva-h esb-d">Projetos com<br>tempo e cuidado</h1>`,
    `
.esb-hero-void-axis{height:100svh;min-height:600px;padding:0 48px}
.esb-hero-void-axis .hva-top{position:relative;display:grid;grid-template-columns:42% 1fr auto;padding-top:44px;font-size:15px}
.esb-hero-void-axis .hva-top nav{display:flex;gap:24px}
.esb-hero-void-axis .hva-top a{text-decoration:none}
.esb-hero-void-axis .hva-h{position:absolute;left:42%;right:48px;bottom:72px;font-size:clamp(48px,6.6vw,104px);line-height:.95;letter-spacing:-.04em;font-weight:500}
.esb-hero-void-axis .hva-sub{position:absolute;left:48px;bottom:76px;max-width:32ch;font-size:18px;color:var(--esb-soft)}
@media (max-width:640px){.esb-hero-void-axis{padding:0 20px}.esb-hero-void-axis .hva-top{grid-template-columns:1fr auto;padding-top:24px}.esb-hero-void-axis .hva-top nav{display:none}.esb-hero-void-axis .hva-h{left:20px;right:20px;bottom:calc(28px + 140px);font-size:12.5vw}.esb-hero-void-axis .hva-sub{left:20px;right:20px;bottom:28px;font-size:17px}}
`
  ),

  b(
    'hero-two-ink',
    'hero',
    'Campo de cor e frase em duas tintas',
    'colour-field-two-ink-statement',
    `
<strong class="hti-mark">{{brand}}</strong><a class="hti-act" href="#comecar">{{cta}}</a>
<h1 class="hti-h esb-d"><span>Bem-vindo</span><span>de volta</span></h1>
<p class="hti-sub">Uma frase de apoio no canto, sobre o que muda para quem chega.</p>`,
    `
.esb-hero-two-ink{height:100svh;min-height:600px;padding:0;background:var(--esb-accent)}
.esb-hero-two-ink .hti-mark,.esb-hero-two-ink .hti-act{position:absolute;top:3%;font-size:15px}
.esb-hero-two-ink .hti-mark{left:3%;color:color-mix(in srgb,var(--esb-accent) 25%,#fff)}
.esb-hero-two-ink .hti-act{right:3%;color:var(--esb-deep);text-underline-offset:4px}
.esb-hero-two-ink .hti-h{position:absolute;left:3%;top:15%;display:grid;font-size:clamp(90px,14vw,220px);line-height:.82;letter-spacing:-.03em;font-weight:900}
.esb-hero-two-ink .hti-h span:first-child{color:color-mix(in srgb,var(--esb-accent) 25%,#fff)}
.esb-hero-two-ink .hti-h span:last-child{color:color-mix(in srgb,var(--esb-accent) 30%,#000)}
.esb-hero-two-ink .hti-sub{position:absolute;right:3%;bottom:4%;width:24vw;text-align:right;font-size:17px;color:color-mix(in srgb,var(--esb-accent) 25%,#fff)}
@media (max-width:640px){.esb-hero-two-ink .hti-mark,.esb-hero-two-ink .hti-act{font-size:14px;top:16px}.esb-hero-two-ink .hti-mark{left:16px}.esb-hero-two-ink .hti-act{right:16px}.esb-hero-two-ink .hti-h{left:16px;top:16%;font-size:21vw}.esb-hero-two-ink .hti-sub{left:16px;right:auto;bottom:24px;width:80%;text-align:left;font-size:16px}}
`
  ),

  b(
    'hero-one-word',
    'hero',
    'Uma palavra tão grande que a tela corta',
    'one-word-cropped',
    `
<header class="how2-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}</nav></header>
<div class="how2-copy"><p>Uma frase de apoio de até 34 caracteres por linha, logo no começo.</p><a class="esb-btn" href="#comecar">{{cta}}</a></div>
<h1 class="how2-w esb-d">Forma</h1>`,
    `
.esb-hero-one-word{height:100svh;min-height:600px;padding:0 28px;overflow:hidden}
.esb-hero-one-word .how2-top{display:flex;justify-content:space-between;padding-top:28px;font-size:16px}
.esb-hero-one-word .how2-top nav{display:flex;gap:24px;font-size:15px}
.esb-hero-one-word .how2-top a{text-decoration:none}
.esb-hero-one-word .how2-copy{margin-top:72px;display:grid;gap:20px;justify-items:start}
.esb-hero-one-word .how2-copy p{max-width:34ch;font-size:clamp(20px,1.7vw,26px)}
.esb-hero-one-word .how2-copy .esb-btn{border-radius:0}
.esb-hero-one-word .how2-w{position:absolute;left:-8vw;bottom:calc(-.2em);font-size:clamp(300px,46vw,760px);line-height:.8;white-space:nowrap;font-weight:900;letter-spacing:-.05em;text-transform:uppercase;color:var(--esb-accent)}
@media (max-width:640px){.esb-hero-one-word{padding:0 20px}.esb-hero-one-word .how2-top nav{display:none}.esb-hero-one-word .how2-copy{width:45%;margin-top:40px}.esb-hero-one-word .how2-copy p{font-size:17px}.esb-hero-one-word .how2-w{left:auto;right:-12vw;top:-10svh;bottom:-10svh;writing-mode:vertical-rl;font-size:62vw}}
`
  ),

  b(
    'hero-window',
    'hero',
    'Janela pequena que abre até as bordas',
    'window-opens-to-the-edges',
    `
<div class="hwn-wrap"><div class="hwn-stage">
  <div class="hwn-pic">${IMG('foto de tela cheia')}</div>
  <header class="hwn-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}</nav></header>
  <h1 class="hwn-h esb-d">Uma casa<br>no mato</h1>
  <div class="hwn-r"><p>Uma frase de apoio de até 26 caracteres por linha.</p><a class="esb-btn" href="#comecar">{{cta}}</a></div>
</div></div>`,
    `
.esb-hero-window{padding:0;overflow:clip}
.esb-hero-window .hwn-wrap{height:200svh;view-timeline:--hwn block}
.esb-hero-window .hwn-stage{position:sticky;top:0;height:100svh;overflow:hidden}
.esb-hero-window .hwn-pic{position:absolute;inset:0;clip-path:inset(14% 32% 14% 32%)}
.esb-hero-window .hwn-pic img{border-radius:0}
.esb-hero-window .hwn-top{position:relative;z-index:1;display:flex;justify-content:space-between;padding:28px 32px;font-size:15px}
.esb-hero-window .hwn-top nav{display:flex;gap:24px}
.esb-hero-window .hwn-top a{text-decoration:none}
.esb-hero-window .hwn-h{position:absolute;z-index:1;left:32px;bottom:14%;font-size:clamp(40px,4.4vw,64px);line-height:.95;letter-spacing:-.02em}
.esb-hero-window .hwn-r{position:absolute;z-index:1;right:32px;bottom:14%;width:22vw;display:grid;gap:16px;justify-items:start;font-size:18px}
.esb-hero-window .hwn-r .esb-btn{border-radius:0}
@supports (animation-timeline:view()){
  .esb-hero-window .hwn-pic{animation:esb-hwn linear both;animation-timeline:--hwn;animation-range:contain 0% contain 66%}
  .esb-hero-window :is(.hwn-h,.hwn-r){animation:esb-hwn-t linear both;animation-timeline:--hwn;animation-range:contain 0% contain 30%}
}
@supports not (animation-timeline:view()){.esb-hero-window .hwn-wrap{height:100svh}.esb-hero-window .hwn-pic{clip-path:none}.esb-hero-window .hwn-stage{color:#fff}.esb-hero-window .hwn-h,.esb-hero-window .hwn-r{text-shadow:0 2px 20px rgba(0,0,0,.4)}}
@keyframes esb-hwn{to{clip-path:inset(0 0 0 0)}}
@keyframes esb-hwn-t{to{opacity:0;transform:translateY(-40px)}}
@media (prefers-reduced-motion:reduce){.esb-hero-window .hwn-wrap{height:100svh}.esb-hero-window .hwn-pic{clip-path:none;animation:none}}
@media (max-width:640px){.esb-hero-window .hwn-pic{clip-path:inset(30% 11% 25% 11%)}.esb-hero-window .hwn-top{padding:20px}.esb-hero-window .hwn-top nav{display:none}.esb-hero-window .hwn-h{left:20px;top:72px;bottom:auto;font-size:10vw}.esb-hero-window .hwn-r{left:20px;right:20px;bottom:24px;width:auto;font-size:16px}.esb-hero-window .hwn-r .esb-btn{width:100%}}
`
  ),

  b(
    'hero-ring',
    'hero',
    'Anel de fotos em volta do título',
    'ring-of-frames-around-the-headline',
    `
<header class="hrg-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}</nav></header>
<div class="hrg-ring">${Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
      const x = 50 + 39 * Math.cos(a);
      const y = 50 + 34 * Math.sin(a);
      const w = Math.round(100 + 50 * ((Math.sin(a) + 1) / 2));
      const rot = Math.max(-30, Math.min(30, (Math.cos(a) * -25)));
      return `<a href="#" class="hrg-f" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${w}px;rotate:${rot.toFixed(0)}deg"><img class="esb-ph" src="{{img:projeto ${i + 1}}}" alt="" style="aspect-ratio:${i % 2 ? '3/4' : '4/3'}"><span>Projeto ${i + 1}, ${2025 - (i % 5)}</span></a>`;
    }).join('')}</div>
<div class="hrg-core"><h1 class="esb-d">Vinte anos<br>de projetos</h1><p class="hrg-sub">Uma frase de apoio de até 40 caracteres por linha.</p><a class="hrg-btn" href="#comecar">{{cta}}</a></div>`,
    `
.esb-hero-ring{height:100svh;min-height:680px;padding:0;overflow:hidden;background:#111;color:#f0ece5}
.esb-hero-ring .hrg-top{position:relative;z-index:2;display:flex;justify-content:space-between;padding:32px;font-size:15px}
.esb-hero-ring .hrg-top nav{display:flex;gap:24px}
.esb-hero-ring .hrg-top a{text-decoration:none}
.esb-hero-ring .hrg-ring{position:absolute;inset:0}
.esb-hero-ring .hrg-f{position:absolute;translate:-50% -50%;transition:opacity .2s,filter .2s}
.esb-hero-ring .hrg-f img{height:auto;border-radius:0}
.esb-hero-ring .hrg-f span{${SR}}
.esb-hero-ring .hrg-ring:has(.hrg-f:is(:hover,:focus-visible)) .hrg-f:not(:hover):not(:focus-visible){opacity:.45}
.esb-hero-ring .hrg-core{position:absolute;left:50%;top:50%;translate:-50% -50%;width:min(600px,80vw);display:grid;justify-items:center;gap:24px;text-align:center}
.esb-hero-ring h1{font-size:clamp(44px,5.4vw,80px);line-height:.95}
.esb-hero-ring .hrg-sub{max-width:40ch;font-size:18px}
.esb-hero-ring .hrg-btn{display:flex;align-items:center;height:48px;padding:0 24px;background:#f0ece5;color:#111;font-weight:600;text-decoration:none}
@media (max-width:640px){.esb-hero-ring .hrg-top nav{display:none}.esb-hero-ring .hrg-top{padding:20px}.esb-hero-ring .hrg-ring{inset:0 -16vw}.esb-hero-ring .hrg-f{width:72px!important}.esb-hero-ring .hrg-f:nth-child(odd){display:none}.esb-hero-ring h1{font-size:10.5vw}.esb-hero-ring .hrg-sub{font-size:16px}.esb-hero-ring .hrg-btn{width:100%;justify-content:center}}
`
  ),

  b(
    'hero-midline-rail',
    'hero',
    'Foto inteira com a barra no meio',
    'navigation-on-the-midline',
    `
<div class="hmr-ph">${IMG('foto de tela cheia, assunto cortado no meio')}</div>
<div class="hmr-rail"><h1 class="esb-d">{{brand}}, estúdio de som</h1><p>Uma frase de apoio de até 44 caracteres por linha.</p><nav>${LINKS(2)}<a class="hmr-btn" href="#comecar">{{cta}}</a></nav></div>
<div class="hmr-ph hmr-2">${IMG('detalhe do mesmo assunto')}</div>`,
    `
.esb-hero-midline-rail{padding:0;overflow:clip;color:#f4f1ea}
.esb-hero-midline-rail .hmr-ph img{border-radius:0}
.esb-hero-midline-rail .hmr-ph:first-child{height:calc(50svh - 32px)}
.esb-hero-midline-rail .hmr-ph:first-child img{object-position:center 30%}
.esb-hero-midline-rail .hmr-2{height:100svh}
.esb-hero-midline-rail .hmr-rail{position:sticky;top:0;z-index:2;display:grid;grid-template-columns:5fr 4fr 3fr;align-items:center;gap:16px;height:64px;padding:0 24px;background:rgba(0,0,0,.35)}
.esb-hero-midline-rail .hmr-rail h1{font-size:clamp(22px,2.6vw,40px);font-weight:500;white-space:nowrap}
.esb-hero-midline-rail .hmr-rail p{font-size:18px;max-width:44ch}
.esb-hero-midline-rail .hmr-rail nav{display:flex;justify-content:flex-end;align-items:center;gap:20px;font-size:15px}
.esb-hero-midline-rail .hmr-rail a{text-decoration:none}
.esb-hero-midline-rail .hmr-btn{display:flex;align-items:center;height:36px;padding:0 14px;background:#f4f1ea;color:#1a1a1a!important;font-weight:600}
@media (max-width:760px){.esb-hero-midline-rail .hmr-rail{grid-template-columns:1fr auto;height:auto;min-height:56px;padding:8px 20px}.esb-hero-midline-rail .hmr-rail h1{font-size:22px;white-space:normal}.esb-hero-midline-rail .hmr-rail p,.esb-hero-midline-rail .hmr-rail nav a:not(.hmr-btn){display:none}}
`
  ),

  b(
    'hero-sky-horizon',
    'hero',
    'Título no céu, frase no horizonte',
    'title-in-the-sky-line-on-the-horizon',
    `
${IMG('foto larga com céu aberto em cima', 'hsk2-bg')}
<header class="hsk2-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}</nav><a class="hsk2-btn" href="#comecar">{{cta}}</a></header>
<h1 class="hsk2-h esb-d"><span>Hotel</span><span>na beira do lago</span></h1>
<p class="hsk2-line"><span>Quartos com vista,</span><span>café na varanda.</span></p>`,
    `
.esb-hero-sky-horizon{height:100svh;min-height:600px;padding:0;color:#24333c}
.esb-hero-sky-horizon .hsk2-bg{position:absolute;inset:0;border-radius:0}
.esb-hero-sky-horizon .hsk2-top{position:relative;display:grid;grid-template-columns:8fr 3fr 1fr;align-items:center;padding:32px;font-size:15px}
.esb-hero-sky-horizon .hsk2-top nav{display:flex;gap:20px}
.esb-hero-sky-horizon .hsk2-top a{text-decoration:none}
.esb-hero-sky-horizon .hsk2-btn{justify-self:end;display:flex;align-items:center;height:40px;padding:0 16px;background:#fbf9f4;color:#24333c;font-weight:600}
.esb-hero-sky-horizon .hsk2-h{position:absolute;left:0;right:0;top:112px;display:grid;justify-items:center;font-size:clamp(56px,7.2vw,112px);line-height:.9;letter-spacing:-.03em}
.esb-hero-sky-horizon .hsk2-line{position:absolute;left:0;right:0;top:calc(52% - 22px);display:grid;grid-template-columns:5fr 2fr 5fr;font-size:22px}
.esb-hero-sky-horizon .hsk2-line span:first-child{text-align:right}
.esb-hero-sky-horizon .hsk2-line span:last-child{grid-column:3}
@media (max-width:640px){.esb-hero-sky-horizon .hsk2-top{grid-template-columns:1fr auto;padding:20px}.esb-hero-sky-horizon .hsk2-top nav{display:none}.esb-hero-sky-horizon .hsk2-btn{position:absolute;left:20px;right:20px;bottom:24px;justify-content:center;height:52px}.esb-hero-sky-horizon .hsk2-h{top:96px;font-size:11vw;text-align:center}.esb-hero-sky-horizon .hsk2-line{top:calc(96px + 22vw + 16px);display:grid;grid-template-columns:1fr;text-align:center;font-size:17px}.esb-hero-sky-horizon .hsk2-line span{text-align:center!important;grid-column:1!important}}
`
  ),

  b(
    'hero-name-middle',
    'hero',
    'Nome atravessando o meio da tela',
    'name-across-the-middle',
    `
<div class="hnm-tl"><p>Uma frase de apoio em duas linhas sobre o que você faz e para quem.</p><a class="hnm-btn" href="#comecar">{{cta}}</a></div>
<nav class="hnm-tr">${LINKS(3)}</nav>
<h1 class="hnm-name esb-d"><svg viewBox="0 0 1000 200" preserveAspectRatio="xMidYMid meet" aria-label="{{brand}}" role="img"><text x="500" y="160" text-anchor="middle" textLength="990" lengthAdjust="spacingAndGlyphs">{{brand}}</text></svg></h1>
<p class="hnm-bl">Design de interiores · Sua cidade</p>
<nav class="hnm-br"><a href="#">Instagram</a><a href="#">Pinterest</a></nav>
${IMG('primeira foto do trabalho', 'hnm-ph')}`,
    `
.esb-hero-name-middle{height:100svh;min-height:600px;padding:0}
.esb-hero-name-middle a{text-decoration:none}
.esb-hero-name-middle .hnm-tl{position:absolute;top:18px;left:18px;max-width:36ch;display:grid;gap:16px;justify-items:start;font-size:18px}
.esb-hero-name-middle .hnm-btn{display:flex;align-items:center;height:44px;padding:0 18px;background:var(--esb-ink);color:var(--esb-bg);font-weight:600;font-size:16px}
.esb-hero-name-middle .hnm-tr{position:absolute;top:18px;right:18px;display:flex;gap:20px;font-size:15px}
.esb-hero-name-middle .hnm-name{position:absolute;left:18px;right:18px;top:50%;translate:0 -50%}
.esb-hero-name-middle .hnm-name svg{display:block;width:100%;height:auto;fill:currentColor;font-family:var(--esb-display);font-weight:900;font-size:190px;letter-spacing:-6px}
.esb-hero-name-middle .hnm-bl{position:absolute;left:18px;bottom:24px;font-size:16px}
.esb-hero-name-middle .hnm-br{position:absolute;right:18px;bottom:24px;display:flex;gap:16px;font-size:15px}
.esb-hero-name-middle .hnm-ph{display:none}
@media (max-width:640px){.esb-hero-name-middle .hnm-tl{top:calc(22% + 28vw);left:16px;right:16px;font-size:17px}.esb-hero-name-middle .hnm-btn{justify-self:stretch;justify-content:center}.esb-hero-name-middle .hnm-tr{top:16px;right:16px}.esb-hero-name-middle .hnm-tr a:not(:first-child){display:none}.esb-hero-name-middle .hnm-name{left:16px;right:16px;top:22%;translate:none}.esb-hero-name-middle .hnm-bl,.esb-hero-name-middle .hnm-br{display:none}.esb-hero-name-middle .hnm-ph{display:block;position:absolute;left:16px;right:16px;bottom:0;width:auto;height:38svh;border-radius:0}}
`
  ),

  b(
    'hero-moving-line',
    'hero',
    'Frase correndo por cima de uma foto quadrada',
    'square-over-a-moving-line',
    `
<header class="hml-top"><a href="#sobre">Sobre</a><strong class="esb-d">{{brand}}</strong><a href="#contato">Contato</a></header>
<h1 style="${SR}">{{brand}}</h1>
<div class="hml-band" aria-hidden="true">${IMG('melhor detalhe', 'hml-sq')}<div class="hml-line esb-d"><div class="hml-track">${Array.from({ length: 6 }, () => '<span>{{brand}}</span><i></i>').join('')}</div></div><div class="hml-line hml-in esb-d"><div class="hml-track">${Array.from({ length: 6 }, () => '<span>{{brand}}</span><i></i>').join('')}</div></div></div>
<div class="hml-mid"><p>Uma frase de apoio em duas linhas, de até 36 caracteres cada.</p><small>Aberto de terça a domingo, 12h às 23h</small></div>
<footer class="hml-bot"><span>Rua Exemplo, 123 · Sua cidade</span><a class="hml-btn" href="#comecar">{{cta}}</a></footer>`,
    `
.esb-hero-moving-line{height:100svh;min-height:680px;padding:0;overflow:hidden}
.esb-hero-moving-line .hml-top{display:grid;grid-template-columns:1fr auto 1fr;padding:32px;font-size:15px}
.esb-hero-moving-line .hml-top a{text-decoration:none}
.esb-hero-moving-line .hml-top a:last-child{justify-self:end}
.esb-hero-moving-line .hml-band{position:absolute;left:0;right:0;top:calc(360px - min(136px,9.5vw));height:min(272px,19vw)}
.esb-hero-moving-line .hml-sq{position:absolute;left:50%;top:0;width:min(272px,19vw);height:100%;translate:-50% 0;border-radius:0}
.esb-hero-moving-line .hml-line{position:absolute;inset:0;display:flex;align-items:center;overflow:hidden}
.esb-hero-moving-line .hml-in{color:#fbfaf7;clip-path:inset(0 calc(50% - min(136px,9.5vw)))}
.esb-hero-moving-line .hml-track{display:flex;align-items:center;flex:none;font-size:clamp(120px,15vw,230px);line-height:1;font-weight:500;letter-spacing:-.02em;white-space:nowrap;animation:esb-hml 30s linear infinite}
.esb-hero-moving-line .hml-track i{width:.24em;height:.24em;margin:0 .4em;border-radius:50%;background:currentColor}
@keyframes esb-hml{to{transform:translateX(-50%)}}
.esb-hero-moving-line .hml-mid{position:absolute;left:0;right:0;top:calc(360px + min(136px,9.5vw) + 150px);display:grid;justify-items:center;gap:24px;text-align:center}
.esb-hero-moving-line .hml-mid p{max-width:36ch;font-size:22px}
.esb-hero-moving-line .hml-mid small{font-size:17px}
.esb-hero-moving-line .hml-bot{position:absolute;left:32px;right:32px;bottom:40px;display:flex;justify-content:space-between;align-items:center;font-size:16px}
.esb-hero-moving-line .hml-btn{display:flex;align-items:center;height:48px;padding:0 22px;background:var(--esb-ink);color:var(--esb-bg);font-weight:600;text-decoration:none}
@media (max-width:640px){.esb-hero-moving-line .hml-top{padding:20px}.esb-hero-moving-line .hml-band{top:calc(26% - 23vw);height:46vw}.esb-hero-moving-line .hml-sq{width:46vw}.esb-hero-moving-line .hml-in{clip-path:inset(0 27vw)}.esb-hero-moving-line .hml-track{font-size:34vw}.esb-hero-moving-line .hml-mid{top:calc(26% + 23vw + 64px);padding:0 20px}.esb-hero-moving-line .hml-mid p{font-size:18px}.esb-hero-moving-line .hml-bot{left:20px;right:20px;bottom:20px;flex-direction:column;gap:12px}.esb-hero-moving-line .hml-bot span{display:none}.esb-hero-moving-line .hml-btn{width:100%;justify-content:center}}
`
  ),

  b(
    'hero-two-doors',
    'hero',
    'Duas portas para escolher',
    'two-doors-on-a-dark-wall',
    `
<header class="htd-top"><strong class="esb-d">{{brand}}</strong><a href="#contato">Contato</a></header>
<h1 class="htd-h esb-d">Duas exposições,<br>escolha por onde começar</h1>
<div class="htd-doors"><a href="#luz">${IMG('retrato 3:4 · porta 1')}<b>Luz</b><span>Fotografias de 1970 a 1990</span></a><a href="#sombra">${IMG('retrato 3:4 · porta 2')}<b>Sombra</b><span>Gravuras e desenhos</span></a></div>`,
    `
.esb-hero-two-doors{height:100svh;min-height:680px;padding:0 32px;background:#111;color:#efebe4}
.esb-hero-two-doors .htd-top{display:flex;justify-content:space-between;padding:32px 0;font-size:15px}
.esb-hero-two-doors .htd-top a{text-decoration:none}
.esb-hero-two-doors .htd-h{margin-top:24px;text-align:center;font-size:clamp(32px,3.4vw,52px);line-height:1.05}
.esb-hero-two-doors .htd-doors{display:flex;justify-content:center;gap:80px;margin-top:56px}
.esb-hero-two-doors .htd-doors a{width:280px;display:grid;gap:4px;text-decoration:none;transition:opacity .2s}
.esb-hero-two-doors .htd-doors img{aspect-ratio:3/4;height:auto;border-radius:0;margin-bottom:12px}
.esb-hero-two-doors .htd-doors b{font-size:22px;font-weight:500}
.esb-hero-two-doors .htd-doors span{font-size:16px;color:#8f8b85}
.esb-hero-two-doors .htd-doors:has(a:is(:hover,:focus-visible)) a:not(:hover):not(:focus-visible){opacity:.5}
@media (max-width:640px){.esb-hero-two-doors{padding:0 16px}.esb-hero-two-doors .htd-top{padding:20px 0}.esb-hero-two-doors .htd-h{font-size:8vw;margin-top:24px}.esb-hero-two-doors .htd-doors{gap:14px;margin-top:32px}.esb-hero-two-doors .htd-doors a{width:168px}.esb-hero-two-doors .htd-doors b{font-size:17px}.esb-hero-two-doors .htd-doors span{font-size:14px}}
`
  ),

  b(
    'hero-top-bottom',
    'hero',
    'Título do topo até a borda de baixo',
    'title-from-top-to-bottom-edge',
    `
${IMG('foto com horizonte no meio', 'htb-bg')}
<div class="htb-grid">
  <div class="htb-r1"><h1 class="esb-d"><span class="htb-l1">Terra</span></h1><nav><strong class="esb-d">{{brand}}</strong>${LINKS(2)}</nav></div>
  <div class="htb-mid"><p>Uma frase de apoio de até 44 caracteres por linha, cruzando o horizonte.</p><a class="esb-btn" href="#comecar">{{cta}}</a></div>
  <p class="htb-l2 esb-d" aria-hidden="true">firme</p>
</div>`,
    `
.esb-hero-top-bottom{height:100svh;min-height:640px;padding:0;color:#fbf9f4}
.esb-hero-top-bottom .htb-bg{position:absolute;inset:0;border-radius:0}
.esb-hero-top-bottom .htb-grid{position:relative;height:100%;display:grid;grid-template-rows:auto 1fr auto;padding:72px 32px 24px}
.esb-hero-top-bottom .htb-r1{display:flex;justify-content:space-between;align-items:flex-start}
.esb-hero-top-bottom h1,.esb-hero-top-bottom .htb-l2{font-size:clamp(120px,13vw,200px);line-height:.85;font-weight:900;letter-spacing:-.04em;text-transform:uppercase}
.esb-hero-top-bottom .htb-r1 nav{display:flex;gap:20px;margin-top:-40px;font-size:15px}
.esb-hero-top-bottom .htb-r1 nav a{text-decoration:none}
.esb-hero-top-bottom .htb-mid{align-self:center;margin-left:calc(30vw - 32px);max-width:44ch;display:grid;gap:16px;justify-items:start;font-size:18px}
.esb-hero-top-bottom .htb-mid .esb-btn{border-radius:0;font-size:18px}
.esb-hero-top-bottom .htb-l2{padding-left:28vw}
@media (max-width:640px){.esb-hero-top-bottom .htb-grid{padding:88px 16px 20px}.esb-hero-top-bottom h1,.esb-hero-top-bottom .htb-l2{font-size:19vw}.esb-hero-top-bottom .htb-r1 nav{position:absolute;top:20px;right:16px;margin:0}.esb-hero-top-bottom .htb-r1 nav a{display:none}.esb-hero-top-bottom .htb-mid{margin-left:0;font-size:17px}.esb-hero-top-bottom .htb-l2{padding-left:0;text-align:right}}
`
  ),

  b(
    'hero-arc',
    'hero',
    'Linha de produtos num arco',
    'line-up-on-an-arc',
    `
<header class="har-top"><div><h1 class="esb-d">Sete sabores,<br>um de cada vez</h1><p>Uma frase de apoio sobre a linha de produtos.</p></div><a class="har-btn" href="#comecar">{{cta}}</a></header>
<div class="har-row">${['Limão', 'Maracujá', 'Uva', 'Morango', 'Laranja', 'Abacaxi', 'Hortelã']
      .map((n, i) => `<figure class="har-i">${IMG('sabor ' + n.toLowerCase() + ' recortado')}<figcaption><b class="esb-d">${n}</b><span>${['Azedinho e leve', 'Doce e perfumado', 'Encorpado', 'Fresco e doce', 'Cítrico', 'Tropical', 'Refrescante'][i]}</span></figcaption></figure>`)
      .join('')}</div>`,
    `
.esb-hero-arc{height:100svh;min-height:720px;padding:0;overflow:hidden;background:var(--esb-deep);color:#fff}
.esb-hero-arc .har-top{display:flex;justify-content:space-between;align-items:flex-start;padding:32px}
.esb-hero-arc h1{font-size:clamp(32px,3.2vw,48px);line-height:1.05}
.esb-hero-arc .har-top p{margin-top:12px;max-width:34ch;font-size:17px;opacity:.8}
.esb-hero-arc .har-btn{display:flex;align-items:center;height:48px;padding:0 22px;background:#fff;color:#1a1a1a;font-weight:600;text-decoration:none}
.esb-hero-arc .har-row{position:absolute;left:0;right:0;top:calc(50% - 225px);display:flex;align-items:flex-start;gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 calc(50vw - 120px);scrollbar-width:none}
.esb-hero-arc .har-row::-webkit-scrollbar{display:none}
.esb-hero-arc .har-i{flex:none;width:240px;margin:0;scroll-snap-align:center;display:grid;justify-items:center;gap:12px;animation:esb-har linear both;animation-timeline:view(inline)}
.esb-hero-arc .har-i img{width:240px;height:450px;object-fit:contain;rotate:-6deg;background:transparent}
.esb-hero-arc figcaption{display:grid;justify-items:center;text-align:center;opacity:0;animation:esb-har-c linear both;animation-timeline:view(inline)}
.esb-hero-arc figcaption b{font-size:clamp(28px,2.8vw,44px)}
.esb-hero-arc figcaption span{font-size:17px}
@keyframes esb-har{0%{transform:scale(.34) translateY(30px);filter:brightness(.25)}50%{transform:none;filter:none}100%{transform:scale(.34) translateY(30px);filter:brightness(.25)}}
@keyframes esb-har-c{0%,40%{opacity:0}50%{opacity:1}60%,100%{opacity:0}}
@supports not (animation-timeline:view()){.esb-hero-arc figcaption{opacity:1}}
@media (max-width:640px){.esb-hero-arc .har-top{display:block;padding:20px}.esb-hero-arc h1{font-size:8vw}.esb-hero-arc .har-btn{position:absolute;left:20px;right:20px;bottom:20px;justify-content:center}.esb-hero-arc .har-row{top:calc(46% - 25svh);padding:0 22.5vw;gap:0}.esb-hero-arc .har-i{width:55vw}.esb-hero-arc .har-i img{width:55vw;height:50svh}.esb-hero-arc figcaption b{font-size:24px}.esb-hero-arc figcaption span{font-size:16px}}
`
  ),
];
