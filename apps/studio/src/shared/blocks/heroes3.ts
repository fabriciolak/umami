import { b } from './base';

// Third batch of heroes (taste-skill blueprints, MIT), part 1. No scripts: toggles via :has(),
// pinned layers with position:sticky, scroll steps with CSS scroll timelines.

const SR = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
const IMG = (label: string, cls = '', style = '') => `<img class="esb-ph${cls ? ' ' + cls : ''}" src="{{img:${label}}}" alt=""${style ? ` style="${style}"` : ''}>`;
const UI = 'font-family:system-ui,-apple-system,sans-serif';
const LINKS = (n = 4) => ['Como funciona', 'Preços', 'Dúvidas', 'Contato', 'Blog'].slice(0, n).map((l, i) => `<a href="#${['como-funciona', 'precos', 'perguntas', 'contato', 'blog'][i]}">${l}</a>`).join('');

export const HEROES3 = [
  b(
    'hero-photo-letter',
    'hero',
    'Foto encaixada no meio do nome',
    'photograph-for-a-letter',
    `
<header class="hpl2-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(5)}</nav></header>
<h1 class="hpl2-name esb-d"><span>{{brand1}}</span>${IMG('foto em faixa', 'hpl2-ph')}<span>{{brand2}}</span></h1>
<div class="hpl2-foot"><p>Uma frase de apoio que diz para quem é e o que muda.</p><a class="esb-link" href="#comecar">{{cta}}</a></div>`,
    `
.esb-hero-photo-letter{min-height:100svh;display:flex;flex-direction:column;padding:24px}
.esb-hero-photo-letter .hpl2-top{display:grid;grid-template-columns:1fr 1fr;font-size:14px}
.esb-hero-photo-letter .hpl2-top strong{font-size:15px}
.esb-hero-photo-letter .hpl2-top nav{display:flex;justify-content:space-between}
.esb-hero-photo-letter .hpl2-top a{text-decoration:none}
.esb-hero-photo-letter .hpl2-name{margin:auto;display:inline-flex;align-items:baseline;gap:.12em;font-size:clamp(72px,10.5vw,168px);line-height:1;letter-spacing:-.04em;font-weight:800;white-space:nowrap}
.esb-hero-photo-letter .hpl2-ph{width:1.6em;height:.72em;border-radius:0;align-self:baseline}
.esb-hero-photo-letter .hpl2-foot{display:grid;grid-template-columns:5fr 4fr 3fr;align-items:baseline;font-size:16px}
.esb-hero-photo-letter .hpl2-foot p{grid-column:2}
.esb-hero-photo-letter .hpl2-foot a{justify-self:end}
@media (max-width:640px){.esb-hero-photo-letter{padding:16px}.esb-hero-photo-letter .hpl2-top nav a:not(:first-child){display:none}.esb-hero-photo-letter .hpl2-top nav{justify-content:flex-end}.esb-hero-photo-letter .hpl2-name{flex-direction:column;align-items:center;gap:12px;font-size:19vw;line-height:.9}.esb-hero-photo-letter .hpl2-ph{width:calc(100vw - 32px);height:auto;aspect-ratio:3/2}.esb-hero-photo-letter .hpl2-foot{display:grid;grid-template-columns:1fr;gap:12px}.esb-hero-photo-letter .hpl2-foot p{grid-column:1}.esb-hero-photo-letter .hpl2-foot a{justify-self:start}}
`
  ),

  b(
    'hero-split-corners',
    'hero',
    'Nome dividido nos cantos, a página passa',
    'name-split-to-corners',
    `
<div class="hsc-pin esb-d" aria-hidden="true"><span>{{brand1}}</span><span>{{brand2}}</span></div>
<h1 style="${SR}">{{brand}}</h1>
<div class="hsc-p1"><div class="hsc-white"><p>Uma frase de apoio que diz para quem é e o que muda na vida da pessoa.</p><a class="esb-link" href="#comecar">{{cta}} →</a><nav>${LINKS(3)}</nav></div>${IMG('foto vertical', 'hsc-side')}</div>
<div class="hsc-p">${IMG('foto de tela cheia')}</div>
<div class="hsc-p hsc-txt"><p>Uma frase grande sobre o que vocês fazem, entre as fotos.</p></div>`,
    `
.esb-hero-split-corners{padding:0;overflow:clip}
.esb-hero-split-corners .hsc-pin{position:sticky;top:0;z-index:3;height:100svh;margin-bottom:-100svh;pointer-events:none;color:#fff;mix-blend-mode:difference;font-size:clamp(72px,9vw,140px);line-height:.85;font-weight:800;letter-spacing:-.03em}
.esb-hero-split-corners .hsc-pin span{position:absolute}
.esb-hero-split-corners .hsc-pin span:first-child{top:28px;left:28px}
.esb-hero-split-corners .hsc-pin span:last-child{right:28px;bottom:28px}
.esb-hero-split-corners .hsc-p1{display:grid;grid-template-columns:9fr 3fr;height:100svh}
.esb-hero-split-corners .hsc-white{position:relative;background:#fbfaf7;color:#1a1a1a}
.esb-hero-split-corners .hsc-white p{position:absolute;left:16.6%;top:44%;max-width:34ch;font-size:20px}
.esb-hero-split-corners .hsc-white>a{position:absolute;left:16.6%;top:calc(44% + 96px);font-size:17px}
.esb-hero-split-corners .hsc-white nav{position:absolute;right:24px;top:50%;translate:0 -50%;display:grid;gap:6px;font-size:15px;text-align:right}
.esb-hero-split-corners .hsc-white nav a{text-decoration:none}
.esb-hero-split-corners .hsc-side,.esb-hero-split-corners .hsc-p img{border-radius:0}
.esb-hero-split-corners .hsc-p{height:100svh}
.esb-hero-split-corners .hsc-txt{display:grid;place-items:center;background:var(--esb-accent);color:var(--esb-accent-ink);width:70%;margin-left:auto}
.esb-hero-split-corners .hsc-txt p{max-width:20ch;font-size:clamp(28px,3vw,44px);line-height:1.15}
@media (max-width:640px){.esb-hero-split-corners .hsc-pin{font-size:15vw}.esb-hero-split-corners .hsc-pin span:first-child{top:16px;left:16px}.esb-hero-split-corners .hsc-pin span:last-child{right:16px;bottom:16px}.esb-hero-split-corners .hsc-p1{display:flex;flex-direction:column-reverse;justify-content:center;height:100svh;background:#fbfaf7}.esb-hero-split-corners .hsc-white{background:none;padding:20px}.esb-hero-split-corners .hsc-white p,.esb-hero-split-corners .hsc-white>a{position:static;font-size:17px}.esb-hero-split-corners .hsc-white>a{display:inline-block;margin-top:12px}.esb-hero-split-corners .hsc-white nav{display:none}.esb-hero-split-corners .hsc-side{height:56svh}.esb-hero-split-corners .hsc-p{height:56svh}.esb-hero-split-corners .hsc-txt{width:100%;height:auto;padding:64px 20px}}
`
  ),

  b(
    'hero-pinned-portraits',
    'hero',
    'Título parado sobre retratos que se revezam',
    'pinned-title-over-portraits',
    `
<header class="hpp-top"><strong class="esb-d">{{brand}}</strong><a href="#menu">Menu</a></header>
<div class="hpp-wrap">
  <div class="hpp-pin"><h1 class="esb-d">{{brand}}</h1></div>
  ${[1, 2, 3, 4].map((i) => `<div class="hpp-s" style="--bg:${['#efe7dc', '#e4e8e1', '#eee1dc', '#e2e3ea'][i - 1]}">${IMG('retrato 2:3 · ' + i)}</div>`).join('')}
  <div class="hpp-foot"><p>Uma frase de apoio curta, em negrito, sobre quem somos.</p><a class="esb-btn" href="#comecar">{{cta}}</a></div>
</div>`,
    `
.esb-hero-pinned-portraits{padding:0;overflow:clip}
.esb-hero-pinned-portraits .hpp-top{position:absolute;z-index:4;top:24px;left:24px;right:24px;display:flex;justify-content:space-between;font-size:15px}
.esb-hero-pinned-portraits .hpp-top a{text-decoration:none}
.esb-hero-pinned-portraits .hpp-wrap{position:relative}
.esb-hero-pinned-portraits .hpp-pin{position:sticky;top:0;z-index:3;height:100svh;margin-bottom:-100svh;pointer-events:none;text-align:center}
.esb-hero-pinned-portraits .hpp-pin h1{padding-top:120px;font-size:clamp(72px,10vw,160px);line-height:.8;font-weight:900;text-transform:uppercase;letter-spacing:-.03em;color:var(--esb-accent);white-space:nowrap}
.esb-hero-pinned-portraits .hpp-s{height:100svh;display:flex;justify-content:center;background:var(--bg)}
.esb-hero-pinned-portraits .hpp-s img{width:37%;height:calc(100svh - 90px);margin-top:90px;aspect-ratio:auto;border-radius:0}
.esb-hero-pinned-portraits .hpp-foot{position:absolute;z-index:3;left:24px;right:24px;top:calc(100svh - 32px);translate:0 -100%;display:flex;justify-content:space-between;align-items:flex-end}
.esb-hero-pinned-portraits .hpp-foot p{max-width:26ch;font-size:16px;font-weight:700}
.esb-hero-pinned-portraits .hpp-foot .esb-btn{border-radius:0}
@media (max-width:640px){.esb-hero-pinned-portraits .hpp-pin h1{padding-top:72px;font-size:15vw;white-space:normal}.esb-hero-pinned-portraits .hpp-s img{width:calc(100% - 32px);height:auto;aspect-ratio:2/3;margin-top:140px}.esb-hero-pinned-portraits .hpp-s{height:auto;padding-bottom:40px}.esb-hero-pinned-portraits .hpp-foot{position:static;translate:none;flex-direction:column;align-items:flex-start;gap:16px;padding:24px 16px}}
`
  ),

  b(
    'hero-sentence-frame',
    'hero',
    'Frase dividida por um quadro no meio',
    'sentence-split-by-frame',
    `
<header class="hsf-top esb-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}<a class="esb-btn" href="#comecar">{{cta}}</a></nav></header>
<h1 class="hsf-l esb-d">Tudo que você</h1>
<div class="hsf-reel">${[0, 1, 2].map((i) => IMG('quadro ' + (i + 1), 'hsf-f')).join('')}</div>
<p class="hsf-r esb-d" aria-hidden="true">precisa, num lugar</p>
<p class="hsf-sub">Uma frase de apoio que diz para quem é e o que muda.</p>`,
    `
.esb-hero-sentence-frame{height:100svh;min-height:640px;padding:0 32px}
.esb-hero-sentence-frame .hsf-top{position:relative;z-index:2}
.esb-hero-sentence-frame .hsf-top a{text-decoration:none}
.esb-hero-sentence-frame .hsf-top .esb-btn{min-height:38px;padding:0 16px;font-size:15px;border-radius:4px}
.esb-hero-sentence-frame .hsf-l,.esb-hero-sentence-frame .hsf-r{position:absolute;top:50%;translate:0 -50%;font-size:clamp(36px,3.6vw,60px);font-weight:500;letter-spacing:-.02em;white-space:nowrap}
.esb-hero-sentence-frame .hsf-l{left:32px}
.esb-hero-sentence-frame .hsf-r{right:32px}
.esb-hero-sentence-frame .hsf-reel{position:absolute;left:50%;top:50%;width:35vw;translate:-50% -50%;display:grid;gap:24px}
.esb-hero-sentence-frame .hsf-f{aspect-ratio:16/9;height:auto;border-radius:4px}
.esb-hero-sentence-frame .hsf-sub{position:absolute;left:32px;bottom:32px;max-width:30ch;font-size:18px}
@media (max-width:640px){.esb-hero-sentence-frame{height:auto;min-height:0;padding:0 16px 32px;display:flex;flex-direction:column;gap:20px}.esb-hero-sentence-frame .hsf-top nav a:not(.esb-btn){display:none}.esb-hero-sentence-frame .hsf-l,.esb-hero-sentence-frame .hsf-r,.esb-hero-sentence-frame .hsf-reel,.esb-hero-sentence-frame .hsf-sub{position:static;translate:none;font-size:9vw}.esb-hero-sentence-frame .hsf-r{text-align:right}.esb-hero-sentence-frame .hsf-reel{width:auto}.esb-hero-sentence-frame .hsf-f{aspect-ratio:4/3}.esb-hero-sentence-frame .hsf-f:not(:nth-child(2)){display:none}.esb-hero-sentence-frame .hsf-sub{font-size:16px}}
`
  ),

  b(
    'hero-swatches',
    'hero',
    'Paisagem com coluna de cores que vira menu',
    'swatch-column-beside-view',
    `
<div class="hsw-grid">
  <div class="hsw-view">${IMG('paisagem com muito céu')}<strong class="hsw-mark esb-d">{{brand}}</strong><h1>Um lugar para<br>respirar fundo</h1><p class="hsw-sub">Uma frase de apoio sobre o lugar.</p><a class="hsw-btn" href="#comecar">{{cta}}</a></div>
  <nav class="hsw-col">${['O lugar', 'Quartos', 'Comida', 'Passeios', 'Reservas'].map((l, i) => `<a href="#" style="background:${['#e9e4da', '#cfc6b6', '#a8a08f', '#6f6a5c', '#3d3a33'][i]};color:${i > 2 ? '#fff' : '#1a1a1a'}">${l}</a>`).join('')}</nav>
</div>`,
    `
.esb-hero-swatches{padding:10px;background:#f5f1ea}
.esb-hero-swatches .hsw-grid{display:grid;grid-template-columns:10fr 2fr;height:calc(100svh - 20px);min-height:600px;gap:10px}
.esb-hero-swatches .hsw-view{position:relative;border-radius:12px;overflow:hidden;color:#fff}
.esb-hero-swatches .hsw-view>img{position:absolute;inset:0;border-radius:0}
.esb-hero-swatches .hsw-mark{position:absolute;top:28px;left:28px;font-size:18px}
.esb-hero-swatches h1{position:absolute;left:0;right:0;top:14%;text-align:center;font-family:Georgia,'Times New Roman',serif;font-weight:300;font-size:clamp(56px,8.6vw,132px);line-height:1;text-shadow:0 2px 30px rgba(0,0,0,.25)}
.esb-hero-swatches .hsw-sub{position:absolute;left:28px;bottom:36px;max-width:30ch;font-size:18px}
.esb-hero-swatches .hsw-btn{position:absolute;left:50%;bottom:36px;translate:-50% 0;display:flex;align-items:center;height:48px;padding:0 24px;background:#fff;color:#1a1a1a;font-weight:600;text-decoration:none}
.esb-hero-swatches .hsw-col{display:grid;grid-template-rows:repeat(5,1fr);border-radius:12px;overflow:hidden}
.esb-hero-swatches .hsw-col a{padding:20px;font-size:16px;text-decoration:none}
@media (max-width:640px){.esb-hero-swatches{padding:8px}.esb-hero-swatches .hsw-grid{grid-template-columns:1fr;height:auto;min-height:0}.esb-hero-swatches .hsw-view{height:64svh}.esb-hero-swatches h1{font-size:12vw}.esb-hero-swatches .hsw-sub{display:none}.esb-hero-swatches .hsw-col{grid-template-rows:none}.esb-hero-swatches .hsw-col a{display:flex;align-items:center;height:52px;padding:0 16px;font-size:15px}}
`
  ),

  b(
    'hero-open-sky',
    'hero',
    'Foto com céu aberto e nome pequeno',
    'small-name-open-sky',
    `
${IMG('foto com muito céu em cima', 'hos-bg')}
<p class="hos-mark">{{brand1}}<br>{{brand2}}</p>
<nav class="hos-nav"><a class="on" href="#">Início</a>, <a href="#sobre">Sobre</a>, <a href="#trabalhos">Trabalhos</a>, <a href="#contato">Contato</a></nav>
<h1 class="hos-name esb-d">{{brand1}}<br>{{brand2}}</h1>
<div class="hos-act"><p>Uma frase de apoio que diz o que você faz e para quem.</p><a href="#comecar">{{cta}} →</a></div>`,
    `
.esb-hero-open-sky{height:100svh;min-height:600px;padding:0;color:#fff}
.esb-hero-open-sky .hos-bg{position:absolute;inset:0;border-radius:0}
.esb-hero-open-sky>*:not(.hos-bg){position:absolute;z-index:1}
.esb-hero-open-sky .hos-mark{top:24px;left:24px;font-size:14px;line-height:1.2}
.esb-hero-open-sky .hos-nav{top:24px;right:24px;font-size:14px}
.esb-hero-open-sky .hos-nav a{text-decoration:none}
.esb-hero-open-sky .hos-nav a.on{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.esb-hero-open-sky .hos-name{left:32px;bottom:32px;font-size:clamp(40px,4.2vw,64px);line-height:1;font-weight:400}
.esb-hero-open-sky .hos-act{right:32px;bottom:32px;display:grid;gap:8px;justify-items:end;text-align:right;max-width:32ch;font-size:15px}
.esb-hero-open-sky .hos-act a{font-size:15px;text-underline-offset:4px}
@media (max-width:640px){.esb-hero-open-sky .hos-mark{font-size:13px;left:20px}.esb-hero-open-sky .hos-nav{right:20px}.esb-hero-open-sky .hos-nav a:not(:first-child){display:none}.esb-hero-open-sky .hos-name{left:20px;bottom:120px;font-size:9.5vw}.esb-hero-open-sky .hos-act{left:20px;right:20px;bottom:24px;justify-items:start;text-align:left}}
`
  ),

  b(
    'hero-invitation',
    'hero',
    'Cartão de convite cortado pela borda',
    'invitation-card-cropped',
    `
<header class="hin-top"><strong class="esb-d">{{brand1}}</strong><nav>${LINKS(3)}</nav><a class="hin-btn" href="#comecar">{{cta}}</a></header>
<div class="hin-card"><h1 class="hin-names"><span>Ana</span><span>&amp; Bruno</span></h1><p>Sábado, 14 de março de {{year}}</p><i class="hin-dia"></i><p>às 16h</p><i class="hin-dia"></i><p>Sítio Exemplo, Sua cidade</p></div>`,
    `
.esb-hero-invitation{height:100svh;min-height:640px;padding:0;background:var(--esb-accent-soft)}
.esb-hero-invitation .hin-top{position:relative;z-index:1;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:28px}
.esb-hero-invitation .hin-top nav{display:flex;gap:28px;font-size:15px}
.esb-hero-invitation .hin-top nav a{text-decoration:none}
.esb-hero-invitation .hin-btn{justify-self:end;display:flex;align-items:center;height:42px;padding:0 18px;background:var(--esb-ink);color:var(--esb-bg);font-weight:600;font-size:15px;text-decoration:none}
.esb-hero-invitation .hin-card{position:absolute;left:50%;top:190px;translate:-50% 0;width:41.6vw;aspect-ratio:5/7;padding:56px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center;background:var(--esb-bg);-webkit-mask:radial-gradient(circle 28px at 0 0,transparent 98%,#000) top left,radial-gradient(circle 28px at 100% 0,transparent 98%,#000) top right,radial-gradient(circle 28px at 0 100%,transparent 98%,#000) bottom left,radial-gradient(circle 28px at 100% 100%,transparent 98%,#000) bottom right;-webkit-mask-size:51% 51%;-webkit-mask-repeat:no-repeat;mask:radial-gradient(circle 28px at 0 0,transparent 98%,#000) top left/51% 51% no-repeat,radial-gradient(circle 28px at 100% 0,transparent 98%,#000) top right/51% 51% no-repeat,radial-gradient(circle 28px at 0 100%,transparent 98%,#000) bottom left/51% 51% no-repeat,radial-gradient(circle 28px at 100% 100%,transparent 98%,#000) bottom right/51% 51% no-repeat}
.esb-hero-invitation .hin-names{display:grid;margin:16px 0 20px;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-weight:400;font-size:clamp(48px,5.6vw,88px);line-height:1}
.esb-hero-invitation .hin-names span:first-child{translate:-18% 0}
.esb-hero-invitation .hin-names span:last-child{translate:12% 0}
.esb-hero-invitation .hin-card p{font-size:15px}
.esb-hero-invitation .hin-dia{width:10px;height:10px;background:var(--esb-ink);rotate:45deg}
@media (max-width:640px){.esb-hero-invitation .hin-top{grid-template-columns:1fr auto;padding:16px}.esb-hero-invitation .hin-top nav{display:none}.esb-hero-invitation .hin-card{top:96px;width:calc(100% - 24px);padding:40px 24px}.esb-hero-invitation .hin-names{font-size:12vw}.esb-hero-invitation .hin-names span{translate:none!important}}
`
  ),

  b(
    'hero-folders',
    'hero',
    'Pilha de pastas com abas embaixo do título',
    'tabbed-folder-stack',
    `
<header class="hfd-top"><span></span><strong class="esb-d">{{brand}}</strong><a href="#contato">Contato</a></header>
<h1 class="hfd-h esb-d">Feito com calma</h1>
<p class="hfd-sub">Uma frase de apoio, numa fonte serifada, sobre o que você faz e para quem.</p>
<div class="hfd-stack">${['Sobre', 'Serviços', 'Trabalhos', 'Preços', 'Começar']
      .map((t, i) => `<a class="hfd-f" href="#${t.toLowerCase()}" style="--i:${i};--c:${['#3b3a36', '#55524a', '#7a6f5d', '#a5876a', 'var(--esb-accent)'][i]};--x:${[6, 26, 46, 62, 14][i]}%"><span class="hfd-tab">${t}</span>${i === 4 ? '<span class="hfd-btn">{{cta}}</span>' : ''}</a>`)
      .join('')}</div>`,
    `
.esb-hero-folders{height:100svh;min-height:680px;background:#151515;color:#f2f0ec;text-align:center}
.esb-hero-folders .hfd-top{display:grid;grid-template-columns:1fr auto 1fr;padding:24px 0;font-size:15px}
.esb-hero-folders .hfd-top a{justify-self:end;text-decoration:none}
.esb-hero-folders .hfd-h{margin-top:56px;font-size:clamp(72px,10vw,160px);line-height:.85;text-transform:uppercase;font-weight:900;letter-spacing:-.02em;font-stretch:condensed}
.esb-hero-folders .hfd-sub{max-width:46ch;margin:20px auto 0;font-family:Georgia,'Times New Roman',serif;font-size:20px;opacity:.85}
.esb-hero-folders .hfd-stack{position:absolute;left:7%;right:7%;top:51%;bottom:0}
.esb-hero-folders .hfd-f{position:absolute;left:0;right:0;top:calc(var(--i) * 64px + 40px);bottom:-200px;background:var(--c);color:#fff;text-decoration:none}
.esb-hero-folders .hfd-tab{position:absolute;left:var(--x);bottom:100%;display:flex;align-items:center;height:40px;padding:0 32px;background:var(--c);font-size:18px;clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 100%,0 100%)}
.esb-hero-folders .hfd-btn{position:absolute;top:32px;left:32px;display:flex;align-items:center;height:48px;padding:0 24px;background:var(--esb-accent-ink);color:var(--esb-accent);font-weight:600;clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%,0 10px)}
@media (max-width:640px){.esb-hero-folders .hfd-h{margin-top:72px;font-size:15vw}.esb-hero-folders .hfd-sub{font-size:16px;padding:0 8px}.esb-hero-folders .hfd-stack{left:0;right:0;top:48svh;margin-inline:calc(-1 * clamp(20px,4vw,48px))}.esb-hero-folders .hfd-f{top:calc(var(--i) * 52px + 32px)}.esb-hero-folders .hfd-tab{height:32px;padding:0 18px;font-size:15px}.esb-hero-folders .hfd-btn{left:16px;right:16px;justify-content:center}}
`
  ),

  b(
    'hero-striped-card',
    'hero',
    'Cartão listrado ao lado da foto do lugar',
    'striped-card-beside-room',
    `
<div class="hsk-grid">
  <div class="hsk-card"><div class="hsk-stripe" aria-hidden="true"></div><strong class="hsk-mark esb-d">{{brand}}</strong><h1>Doces feitos<br>como antigamente</h1><p>Uma frase de apoio de até 36 caracteres por linha sobre a casa.</p><a class="hsk-btn" href="#comecar">{{cta}}</a><nav>${LINKS(3)}</nav></div>
  <div class="hsk-room">${IMG('foto do lugar')}</div>
</div>`,
    `
.esb-hero-striped-card{padding:12px;overflow:clip}
.esb-hero-striped-card .hsk-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}
.esb-hero-striped-card .hsk-card{position:relative;min-height:calc(100svh - 24px);display:flex;flex-direction:column;align-items:center;text-align:center;gap:20px;padding:0 32px 80px;border-radius:16px;overflow:hidden;background:#fbf7ef;color:var(--esb-accent)}
.esb-hero-striped-card .hsk-stripe{align-self:stretch;height:56px;margin:0 -32px 24px;background:repeating-linear-gradient(90deg,currentColor 0 28px,transparent 28px 56px)}
.esb-hero-striped-card .hsk-mark{font-size:clamp(32px,3.4vw,48px);line-height:1;margin-top:auto}
.esb-hero-striped-card h1{font-family:Georgia,'Times New Roman',serif;font-weight:300;font-size:clamp(36px,3.6vw,56px);line-height:1.05}
.esb-hero-striped-card .hsk-card>p{max-width:36ch;font-size:17px}
.esb-hero-striped-card .hsk-btn{display:flex;align-items:center;height:48px;padding:0 24px;margin-bottom:auto;background:currentColor;text-decoration:none}
.esb-hero-striped-card .hsk-btn{background:var(--esb-accent);color:#fbf7ef;font-weight:600}
.esb-hero-striped-card nav{position:absolute;bottom:28px;left:0;right:0;display:flex;justify-content:center;gap:24px;font-size:15px}
.esb-hero-striped-card nav a{text-decoration:none}
.esb-hero-striped-card .hsk-room{position:sticky;top:12px;height:calc(100svh - 24px);border-radius:16px;overflow:hidden}
.esb-hero-striped-card .hsk-room img{border-radius:0}
@media (max-width:640px){.esb-hero-striped-card .hsk-grid{display:flex;flex-direction:column-reverse;gap:0}.esb-hero-striped-card .hsk-room{position:static;height:48svh;width:100%}.esb-hero-striped-card .hsk-card{min-height:0;width:100%;margin-top:-24px;padding:0 20px 72px}.esb-hero-striped-card .hsk-stripe{height:40px;margin-inline:-20px}.esb-hero-striped-card .hsk-mark{margin-top:0}.esb-hero-striped-card h1{font-size:8vw}.esb-hero-striped-card nav{flex-wrap:wrap;gap:12px}}
`
  ),

  b(
    'hero-giant-shape',
    'hero',
    'Forma gigante cortada pela tela',
    'giant-cropped-shape',
    `
<header class="hgs-top esb-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}</nav></header>
<i class="hgs-shape" aria-hidden="true"></i><i class="hgs-shape hgs-two" aria-hidden="true"></i>
<div class="hgs-copy"><h1 class="esb-d">Duas contas,<br>um só lugar</h1><p>Uma frase de apoio que diz para quem é e o que muda.</p><a class="hgs-btn" href="#comecar">{{cta}}</a></div>`,
    `
.esb-hero-giant-shape{height:100svh;min-height:640px;padding:0 32px}
.esb-hero-giant-shape .hgs-top{position:relative;z-index:2;padding:32px 0}
.esb-hero-giant-shape .hgs-top a{text-decoration:none}
.esb-hero-giant-shape .hgs-top strong{font-weight:800}
.esb-hero-giant-shape .hgs-shape{position:absolute;left:52vw;top:55%;width:120vh;height:120vh;translate:0 -50%;border-radius:50%;background:var(--esb-accent)}
.esb-hero-giant-shape .hgs-two{left:calc(52vw + 30vh);background:var(--esb-tone2);mix-blend-mode:multiply}
.esb-hero-giant-shape .hgs-copy{position:absolute;left:8%;top:50%;translate:0 -50%;max-width:44%;display:grid;gap:20px;justify-items:start}
.esb-hero-giant-shape h1{font-size:clamp(52px,6.4vw,100px);line-height:1;font-weight:800;letter-spacing:-.03em}
.esb-hero-giant-shape .hgs-copy p{font-size:19px;max-width:36ch}
.esb-hero-giant-shape .hgs-btn{display:flex;align-items:center;height:52px;padding:0 28px;border-radius:999px;background:var(--esb-ink);color:var(--esb-bg);font-weight:600;text-decoration:none}
@media (max-width:640px){.esb-hero-giant-shape{padding:0 16px}.esb-hero-giant-shape .hgs-top nav a:not(:first-child){display:none}.esb-hero-giant-shape .hgs-shape{left:50%;top:56svh;width:130vw;height:130vw;translate:-50% 0}.esb-hero-giant-shape .hgs-two{left:80%}.esb-hero-giant-shape .hgs-copy{left:16px;right:16px;top:15%;translate:none;max-width:none}.esb-hero-giant-shape h1{font-size:11.5vw}.esb-hero-giant-shape .hgs-copy p{font-size:16px}}
`
  ),

  b(
    'hero-shaped-stage',
    'hero',
    'Pedaço do produto num palco recortado',
    'fragment-on-shaped-stage',
    `
<header class="hss-top esb-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(4)}</nav></header>
<div class="hss-copy"><h1 class="esb-d">Sua agenda,<br>sem bagunça</h1><p>Uma frase de apoio que diz para quem é e o que muda.</p><a class="esb-btn" href="#comecar">{{cta}}</a></div>
<div class="hss-stage"><div class="hss-ui" data-ui><div class="hss-bar"><b>Hoje</b><span>Ter, 11 mar</span></div>${['09:00|Ana Souza|Corte|Confirmado', '10:30|Bruno Lima|Barba|Novo', '11:15|Carla Dias|Escova|Confirmado', '14:00|Davi Rocha|Corte + barba|Aguardando', '15:30|Elisa Prado|Coloração|Confirmado']
      .map((r) => {
        const [t, n, s, st] = r.split('|');
        return `<p><b>${t}</b><span>${n}<small>${s}</small></span><em>${st}</em></p>`;
      })
      .join('')}</div></div>`,
    `
.esb-hero-shaped-stage{height:100svh;min-height:680px;padding:0 40px}
.esb-hero-shaped-stage .hss-top a{text-decoration:none}
.esb-hero-shaped-stage .hss-copy{position:relative;z-index:1;margin-top:96px;max-width:44%;display:grid;gap:20px;justify-items:start}
.esb-hero-shaped-stage h1{font-size:clamp(44px,5.2vw,80px);line-height:1;font-weight:500;letter-spacing:-.03em}
.esb-hero-shaped-stage .hss-copy p{font-size:18px;max-width:40ch}
.esb-hero-shaped-stage .hss-copy .esb-btn{border-radius:4px;min-height:44px}
.esb-hero-shaped-stage .hss-stage{position:absolute;left:33.3%;right:0;top:42%;bottom:0;padding:56px 0 0 56px;overflow:hidden;background:var(--esb-accent);clip-path:polygon(0 48px,16.6% 48px,calc(16.6% + 48px) 0,100% 0,100% 100%,0 100%)}
.esb-hero-shaped-stage .hss-ui{width:620px;border-radius:12px 12px 0 0;background:#fff;color:#1a1a1a;${UI};font-size:14px;box-shadow:0 20px 50px rgba(0,0,0,.2)}
.esb-hero-shaped-stage .hss-bar{display:flex;justify-content:space-between;padding:14px 18px;border-bottom:1px solid #eee;font-size:15px}
.esb-hero-shaped-stage .hss-bar span{color:#888;font-size:13px}
.esb-hero-shaped-stage .hss-ui p{display:grid;grid-template-columns:64px 1fr auto;align-items:center;padding:12px 18px;border-bottom:1px solid #f2f2f2}
.esb-hero-shaped-stage .hss-ui span{display:grid}
.esb-hero-shaped-stage .hss-ui small{color:#888;font-size:13px}
.esb-hero-shaped-stage .hss-ui em{font-style:normal;font-size:12px;padding:3px 8px;border-radius:99px;background:#eef6ee;color:#2d6a35}
@media (max-width:760px){.esb-hero-shaped-stage{height:auto;min-height:0;padding:0 16px}.esb-hero-shaped-stage .hss-top nav{display:none}.esb-hero-shaped-stage .hss-copy{max-width:none;margin-top:32px}.esb-hero-shaped-stage h1{font-size:10vw}.esb-hero-shaped-stage .hss-copy p{font-size:16px}.esb-hero-shaped-stage .hss-stage{position:relative;left:auto;top:auto;margin:40px -16px 0;height:420px;padding:56px 0 0 16px;clip-path:polygon(0 40px,72px 40px,112px 0,100% 0,100% 100%,0 100%)}}
`
  ),

  b(
    'hero-control-reads',
    'hero',
    'Controle do produto lendo a própria página',
    'control-reads-the-page',
    `
<div class="hcr3-l"><i class="hcr3-logo"></i><div class="hcr3-copy"><h1>Pegue qualquer cor da tela</h1><p>Uma frase de apoio sobre o que o produto faz, em até 44 caracteres por linha.</p><a href="#comecar">{{cta}}</a></div></div>
<div class="hcr3-r"><a class="hcr3-link" href="#entrar">Entrar</a><div class="hcr3-ui" data-ui><div class="hcr3-loupe">${Array.from({ length: 49 }, (_, i) => `<i${i === 24 ? ' class="on"' : ''}></i>`).join('')}</div><div class="hcr3-read"><span class="hcr3-sw"></span><b>#1F1D1B</b><small>Fundo desta página</small></div></div></div>`,
    `
.esb-hero-control-reads{padding:0;display:grid;grid-template-columns:1fr 1fr;height:100svh;min-height:600px;background:#151413;color:#f2f0ec}
.esb-hero-control-reads .hcr3-l{position:relative;padding:40px}
.esb-hero-control-reads .hcr3-logo{display:block;width:28px;height:28px;border-radius:50%;background:var(--esb-accent)}
.esb-hero-control-reads .hcr3-copy{position:absolute;left:40px;right:40px;bottom:40px;display:grid;gap:14px;justify-items:start}
.esb-hero-control-reads h1{font-size:clamp(24px,2.1vw,32px);font-weight:500}
.esb-hero-control-reads .hcr3-copy p{max-width:44ch;font-size:17px;color:#a09d96}
.esb-hero-control-reads .hcr3-copy a{display:flex;align-items:center;height:44px;padding:0 20px;background:#f2f0ec;color:#151413;font-weight:600;text-decoration:none}
.esb-hero-control-reads .hcr3-r{position:relative;display:grid;place-items:center;background:#1f1d1b}
.esb-hero-control-reads .hcr3-link{position:absolute;top:40px;right:40px;font-size:15px;text-decoration:none}
.esb-hero-control-reads .hcr3-ui{width:min(450px,80%);display:grid;gap:16px;justify-items:center;${UI}}
.esb-hero-control-reads .hcr3-loupe{display:grid;grid-template-columns:repeat(7,1fr);width:100%;aspect-ratio:1;border-radius:50%;overflow:hidden;border:4px solid #f2f0ec;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.esb-hero-control-reads .hcr3-loupe i{background:#1f1d1b;outline:1px solid rgba(255,255,255,.05)}
.esb-hero-control-reads .hcr3-loupe i:nth-child(-n+21){background:#1d1b19}
.esb-hero-control-reads .hcr3-loupe i:nth-child(7n+1),.esb-hero-control-reads .hcr3-loupe i:nth-child(7n+2),.esb-hero-control-reads .hcr3-loupe i:nth-child(7n+3){background:#151413}
.esb-hero-control-reads .hcr3-loupe i.on{outline:3px solid #fff;outline-offset:-3px}
.esb-hero-control-reads .hcr3-read{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:10px;background:#2a2826;font-size:13px}
.esb-hero-control-reads .hcr3-sw{width:18px;height:18px;border-radius:4px;background:#1f1d1b;border:1px solid #555}
.esb-hero-control-reads .hcr3-read small{color:#a09d96}
@media (max-width:640px){.esb-hero-control-reads{grid-template-columns:1fr;height:auto}.esb-hero-control-reads .hcr3-r{order:-1;height:58svh}.esb-hero-control-reads .hcr3-ui{width:78vw}.esb-hero-control-reads .hcr3-loupe{width:60vw}.esb-hero-control-reads .hcr3-l{padding:24px 20px 40px}.esb-hero-control-reads .hcr3-logo{position:absolute;top:-58svh;margin-top:20px}.esb-hero-control-reads .hcr3-copy{position:static}.esb-hero-control-reads h1{font-size:6.4vw}}
`
  ),

  b(
    'hero-sentence-controls',
    'hero',
    'Frase com controles que mudam a própria letra',
    'controls-on-the-sentence',
    `
<header class="hsc2-top"><strong>{{brand}}</strong><a href="#comecar">{{cta}}</a></header>
<div class="hsc2-stage">
  <h1 class="hsc2-h esb-d">Letras que mudam<br>com você</h1>
  <label class="hsc2-chip hsc2-c1" data-ui><input type="checkbox"><span>Peso</span><b><i>400</i><i>800</i></b></label>
  <label class="hsc2-chip hsc2-c2" data-ui><input type="checkbox"><span>Espaço</span><b><i>0</i><i>−4%</i></b></label>
  <label class="hsc2-chip hsc2-c3" data-ui><input type="checkbox"><span>Maiúsculas</span><em></em></label>
  <p class="hsc2-sub">Uma frase de apoio: toque nos controles e veja a frase de cima mudar.</p>
</div>`,
    `
.esb-hero-sentence-controls{height:100svh;min-height:640px;padding:0;background:#141414;color:#f2f0ec}
.esb-hero-sentence-controls .hsc2-top{display:flex;justify-content:space-between;padding:28px;font-size:14px}
.esb-hero-sentence-controls .hsc2-top a{text-underline-offset:4px}
.esb-hero-sentence-controls .hsc2-stage{position:relative;width:64%;margin:12svh auto 0;text-align:center}
.esb-hero-sentence-controls .hsc2-h{font-size:clamp(64px,9vw,150px);line-height:1;font-weight:400;transition:font-weight .3s,letter-spacing .3s}
.esb-hero-sentence-controls .hsc2-chip{position:absolute;display:flex;align-items:center;justify-content:space-between;gap:16px;width:300px;height:80px;padding:0 20px;border-radius:14px;background:#262626;${UI};font-size:16px;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.4)}
.esb-hero-sentence-controls .hsc2-chip input{${SR}}
.esb-hero-sentence-controls .hsc2-chip b{display:grid;font-variant-numeric:tabular-nums}
.esb-hero-sentence-controls .hsc2-chip b i{grid-area:1/1;font-style:normal}
.esb-hero-sentence-controls .hsc2-chip b i+i,.esb-hero-sentence-controls .hsc2-chip:has(input:checked) b i:first-child{opacity:0}
.esb-hero-sentence-controls .hsc2-chip:has(input:checked) b i+i{opacity:1}
.esb-hero-sentence-controls .hsc2-chip:has(input:checked){background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-hero-sentence-controls .hsc2-chip:has(input:focus-visible){outline:2px solid #fff;outline-offset:3px}
.esb-hero-sentence-controls .hsc2-chip em{position:relative;width:44px;height:26px;border-radius:99px;background:#444}
.esb-hero-sentence-controls .hsc2-chip em::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .2s}
.esb-hero-sentence-controls .hsc2-chip:has(input:checked) em::after{left:21px}
.esb-hero-sentence-controls .hsc2-c1{left:-4%;top:-60px;rotate:-3deg}
.esb-hero-sentence-controls .hsc2-c2{left:-8%;top:52%;rotate:2deg}
.esb-hero-sentence-controls .hsc2-c3{right:-6%;top:95%;rotate:-2deg}
.esb-hero-sentence-controls .hsc2-stage:has(.hsc2-c1 input:checked) .hsc2-h{font-weight:800}
.esb-hero-sentence-controls .hsc2-stage:has(.hsc2-c2 input:checked) .hsc2-h{letter-spacing:-.04em}
.esb-hero-sentence-controls .hsc2-stage:has(.hsc2-c3 input:checked) .hsc2-h{text-transform:uppercase}
.esb-hero-sentence-controls .hsc2-sub{max-width:40ch;margin:72px auto 0;font-size:17px;opacity:.75}
@media (max-width:760px){.esb-hero-sentence-controls .hsc2-stage{width:auto;margin-top:8svh;padding:0 16px;display:flex;flex-wrap:wrap;justify-content:center;gap:10px}.esb-hero-sentence-controls .hsc2-h{order:1;width:100%;font-size:13.5vw;margin:12px 0}.esb-hero-sentence-controls .hsc2-chip{position:static;rotate:none;width:200px;height:60px;font-size:14px}.esb-hero-sentence-controls .hsc2-c1{order:0}.esb-hero-sentence-controls .hsc2-c2,.esb-hero-sentence-controls .hsc2-c3{order:2;width:calc(50% - 5px)}.esb-hero-sentence-controls .hsc2-sub{order:3;margin-top:24px;font-size:16px}}
`
  ),

  b(
    'hero-one-column',
    'hero',
    'Tudo numa coluna estreita, muito espaço vazio',
    'column-on-one-line',
    `
<a class="hoc-in" href="#entrar">Entrar</a>
<div class="hoc-col"><i class="hoc-logo"></i><div class="hoc-copy"><h1>Contas da casa organizadas<br>sem planilha</h1><p class="esb-soft">Uma frase de apoio que explica o que muda, em uma ou duas linhas.</p><div class="hoc-act"><a class="hoc-btn" href="#comecar">{{cta}}</a><a href="#como-funciona">Como funciona →</a></div></div></div>
<div class="hoc-demo" data-ui><p><span>Luz · março</span><b>R$ 182,40</b><em>Pago</em></p><p><span>Internet · março</span><b>R$ 99,90</b><em class="due">Vence amanhã</em></p><i class="hoc-ptr"></i></div>`,
    `
.esb-hero-one-column{height:100svh;min-height:640px;padding:0;background:#f7f4ee;color:#1a1a1a;--esb-soft:#76726a}
.esb-hero-one-column .hoc-in{position:absolute;top:28px;right:28px;font-size:14px;text-decoration:none}
.esb-hero-one-column .hoc-col{position:absolute;left:27%;top:56px;width:380px}
.esb-hero-one-column .hoc-logo{display:block;width:24px;height:24px;border-radius:6px;background:#1a1a1a}
.esb-hero-one-column .hoc-copy{margin-top:220px;display:grid;gap:14px}
.esb-hero-one-column h1{font-size:27px;line-height:1.25;font-weight:500}
.esb-hero-one-column .hoc-copy p{font-size:15px;line-height:1.5}
.esb-hero-one-column .hoc-act{display:flex;align-items:center;gap:20px;margin-top:14px;font-size:15px}
.esb-hero-one-column .hoc-act a{text-decoration:none}
.esb-hero-one-column .hoc-btn{display:flex;align-items:center;height:42px;padding:0 18px;border-radius:4px;background:#1a1a1a;color:#fff!important;font-weight:600}
.esb-hero-one-column .hoc-demo{position:absolute;left:27%;bottom:-120px;width:368px;height:210px;padding:16px;border-radius:12px 12px 0 0;background:#ece7dd;${UI};font-size:14px}
.esb-hero-one-column .hoc-demo p{display:grid;grid-template-columns:1fr auto auto;gap:12px;align-items:center;padding:10px 12px;margin-bottom:6px;border-radius:8px;background:#fff}
.esb-hero-one-column .hoc-demo em{font-style:normal;font-size:12px;padding:2px 8px;border-radius:99px;background:#e6f4ea;color:#21613a}
.esb-hero-one-column .hoc-demo em.due{background:#fff4e0;color:#8a5a00}
.esb-hero-one-column .hoc-ptr{position:absolute;left:62%;top:58px;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:18px solid #1a1a1a;rotate:-30deg}
@media (max-width:640px){.esb-hero-one-column .hoc-col{left:24px;right:24px;width:auto;top:32px}.esb-hero-one-column .hoc-copy{margin-top:calc(30svh - 56px)}.esb-hero-one-column h1{font-size:24px}.esb-hero-one-column .hoc-demo{left:24px;right:24px;width:auto;bottom:-90px}}
`
  ),

  b(
    'hero-object-crops',
    'hero',
    'Objeto enorme cortado em três lados',
    'object-crops-three-edges',
    `
<strong class="hoc2-mark esb-d">{{brand}}</strong>
${IMG('objeto em fundo liso', 'hoc2-obj')}
<div class="hoc2-copy"><h1 class="esb-d">feito<br>pra você</h1><p>Uma frase de apoio de até 28 caracteres por linha.</p></div>
<a class="hoc2-btn" href="#comecar">{{cta}}</a>`,
    `
.esb-hero-object-crops{height:100svh;min-height:600px;padding:0;background:var(--esb-tone)}
.esb-hero-object-crops .hoc2-mark{position:absolute;top:24px;right:24px;z-index:3;font-size:16px}
.esb-hero-object-crops .hoc2-obj{position:absolute;z-index:2;left:-18%;top:-25%;width:auto;height:150%;aspect-ratio:1;rotate:-14deg;mix-blend-mode:multiply;border-radius:0}
.esb-hero-object-crops .hoc2-copy{position:absolute;z-index:1;right:16px;top:50%;translate:0 -50%;text-align:right;display:grid;justify-items:end;gap:16px}
.esb-hero-object-crops h1{font-size:clamp(100px,13vw,210px);line-height:.86;letter-spacing:-.05em;font-weight:900;text-transform:lowercase}
.esb-hero-object-crops .hoc2-copy p{max-width:28ch;font-size:18px}
.esb-hero-object-crops .hoc2-btn{position:absolute;z-index:3;right:24px;bottom:24px;display:flex;align-items:center;height:48px;padding:0 22px;background:var(--esb-ink);color:var(--esb-bg);font-weight:600;text-decoration:none}
@media (max-width:640px){.esb-hero-object-crops .hoc2-obj{left:-25vw;top:-10svh;width:150vw;height:auto;max-height:62svh}.esb-hero-object-crops .hoc2-copy{top:auto;bottom:96px;translate:none;right:12px}.esb-hero-object-crops h1{font-size:19vw}.esb-hero-object-crops .hoc2-copy p{font-size:16px}.esb-hero-object-crops .hoc2-btn{right:16px;bottom:16px}}
`
  ),

  b(
    'hero-object-split',
    'hero',
    'Objeto no meio partindo o título',
    'object-splits-the-headline',
    `
<header class="hos2-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}</nav><a class="hos2-tab" href="#comecar">{{cta}}</a></header>
${IMG('objeto em estúdio, fundo escuro', 'hos2-obj')}
<h1 class="hos2-h esb-d"><span>Som que ocupa</span><span>a sala inteira</span></h1>
<p class="hos2-l">Uma frase de apoio curta sobre o produto.</p>
<p class="hos2-r">24 × 12 cm<br>R$ 1.290</p>`,
    `
.esb-hero-object-split{height:100svh;min-height:640px;padding:0 32px;background:#1b1a19;color:#f2ede4}
.esb-hero-object-split .hos2-top{position:relative;z-index:3;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:24px 0;font-size:15px}
.esb-hero-object-split .hos2-top nav{display:flex;gap:24px}
.esb-hero-object-split .hos2-top a{text-decoration:none}
.esb-hero-object-split .hos2-tab{justify-self:end;display:flex;align-items:center;height:36px;padding:0 14px;background:#f2ede4;color:#1b1a19!important;font-weight:600}
.esb-hero-object-split .hos2-obj{position:absolute;z-index:1;left:50%;bottom:-6%;height:66vh;width:auto;aspect-ratio:3/4;translate:-50% 0;rotate:8deg;border-radius:0}
.esb-hero-object-split .hos2-h{position:absolute;z-index:2;left:8.3%;right:8.3%;top:0;bottom:0;display:flex;flex-direction:column;justify-content:space-between;padding:calc(100vh - 66vh - 6vh + 13vh) 0 calc(6vh + 13vh);text-align:center;font-size:clamp(52px,5.8vw,92px);line-height:1;font-weight:400;pointer-events:none}
.esb-hero-object-split .hos2-l,.esb-hero-object-split .hos2-r{position:absolute;z-index:2;top:55%;max-width:16.6%;font-size:14px}
.esb-hero-object-split .hos2-l{left:32px}
.esb-hero-object-split .hos2-r{right:32px;text-align:right}
@media (max-width:640px){.esb-hero-object-split{padding:0 16px}.esb-hero-object-split .hos2-top{grid-template-columns:1fr auto}.esb-hero-object-split .hos2-top nav{display:none}.esb-hero-object-split .hos2-obj{height:54svh}.esb-hero-object-split .hos2-h{left:16px;right:16px;font-size:11vw;padding:calc(100svh - 54svh) 0 calc(54svh * .3)}.esb-hero-object-split .hos2-l{top:80px;left:16px;max-width:none;font-size:15px}.esb-hero-object-split .hos2-r{display:none}}
`
  ),
];
