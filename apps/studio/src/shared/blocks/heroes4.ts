import { b } from './base';

// Third batch of heroes (taste-skill blueprints, MIT), part 2.

const SR = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
const IMG = (label: string, cls = '', style = '') => `<img class="esb-ph${cls ? ' ' + cls : ''}" src="{{img:${label}}}" alt=""${style ? ` style="${style}"` : ''}>`;
const LINKS = (n = 3) => ['Como funciona', 'Preços', 'Dúvidas', 'Contato', 'Blog'].slice(0, n).map((l, i) => `<a href="#${['como-funciona', 'precos', 'perguntas', 'contato', 'blog'][i]}">${l}</a>`).join('');
const TILE = ['var(--esb-accent-soft)', 'var(--esb-tone2)', 'color-mix(in srgb,var(--esb-accent) 40%,var(--esb-bg))'];

export const HEROES4 = [
  b(
    'hero-seam-object',
    'hero',
    'Objeto em cima da troca de tom',
    'object-on-the-seam',
    `
<div class="hso-panel"><header class="hso-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}</nav><a href="#entrar">Entrar</a></header></div>
${IMG('objeto em fundo branco', 'hso-obj')}
<h1 class="hso-h"><span>Uma cadeira para</span><span class="esb-soft">ficar a vida toda</span></h1>
<div class="hso-act"><p>Uma frase de apoio de até 34 caracteres por linha.</p><a class="hso-btn" href="#comecar">{{cta}}</a></div>`,
    `
.esb-hero-seam-object{height:100svh;min-height:620px;padding:12px;background:#fbfbf9;color:#1a1a1a;--esb-soft:#7b7a76}
.esb-hero-seam-object .hso-panel{height:44%;background:#dfe3e6}
.esb-hero-seam-object .hso-top{display:grid;grid-template-columns:1fr auto 1fr;padding:20px;font-size:14px}
.esb-hero-seam-object .hso-top nav{display:flex;gap:24px}
.esb-hero-seam-object .hso-top a{text-decoration:none}
.esb-hero-seam-object .hso-top>a{justify-self:end}
.esb-hero-seam-object .hso-obj{position:absolute;left:41.6%;top:calc(12px + 44% - 31vw * .55);width:62vw;height:auto;aspect-ratio:16/10;mix-blend-mode:multiply;border-radius:0}
.esb-hero-seam-object .hso-h{position:absolute;left:32px;top:calc(12px + 44% - 24px * 1.2);display:grid;font-size:24px;line-height:1.2;font-weight:500}
.esb-hero-seam-object .hso-act{position:absolute;left:32px;top:calc(12px + 44% + 120px);display:grid;gap:16px;justify-items:start;max-width:34ch;font-size:15px}
.esb-hero-seam-object .hso-btn{display:flex;align-items:center;height:40px;padding:0 16px;background:#1a1a1a;color:#fff;font-weight:600;font-size:14px;text-decoration:none}
@media (max-width:640px){.esb-hero-seam-object .hso-panel{height:46svh}.esb-hero-seam-object .hso-top{grid-template-columns:1fr auto}.esb-hero-seam-object .hso-top nav{display:none}.esb-hero-seam-object .hso-obj{left:-10vw;width:120vw;top:calc(46svh - 30vw)}.esb-hero-seam-object .hso-h{left:20px;top:calc(46svh + 50vw);font-size:22px}.esb-hero-seam-object .hso-act{left:20px;top:calc(46svh + 50vw + 80px)}}
`
  ),

  b(
    'hero-specimen-mosaic',
    'hero',
    'Frase de um lado, mosaico de peças do outro',
    'statement-beside-specimen-mosaic',
    `
<div class="hsm-grid">
  <div class="hsm-l"><strong class="esb-d">{{brand}}</strong><h1 class="esb-d">Peças feitas para usar todo dia, por anos</h1><div class="hsm-foot"><p>Uma frase de apoio sobre a coleção.</p><a class="esb-btn" href="#comecar">{{cta}}</a></div></div>
  <div class="hsm-r"><nav>${LINKS(2)}</nav><div class="hsm-mosaic">${[
      [1, 1, 1, 1],
      [3, 1, 2, 2],
      [2, 2, 1, 1],
      [1, 3, 1, 1],
      [3, 3, 1, 1],
      [4, 3, 1, 1],
      [2, 4, 1, 1],
    ]
      .map(([c, r, cs, rs], i) => `<div class="hsm-t" style="grid-column:${c}/span ${cs};grid-row:${r}/span ${rs};background:${TILE[i % 3]}">${IMG('peça ' + (i + 1))}</div>`)
      .join('')}</div></div>
</div>`,
    `
.esb-hero-specimen-mosaic{padding:0;overflow:hidden}
.esb-hero-specimen-mosaic .hsm-grid{display:grid;grid-template-columns:1fr 1fr;min-height:100svh}
.esb-hero-specimen-mosaic .hsm-l{display:flex;flex-direction:column;padding:32px}
.esb-hero-specimen-mosaic .hsm-l>strong{font-size:22px}
.esb-hero-specimen-mosaic h1{margin-top:32px;max-width:14ch;font-size:clamp(40px,4.4vw,68px);line-height:1;letter-spacing:-.04em;font-weight:800}
.esb-hero-specimen-mosaic .hsm-foot{margin-top:auto;display:flex;align-items:center;gap:24px;font-size:18px}
.esb-hero-specimen-mosaic .hsm-foot .esb-btn{border-radius:0}
.esb-hero-specimen-mosaic .hsm-r{position:relative;background:var(--esb-tone)}
.esb-hero-specimen-mosaic .hsm-r nav{position:absolute;z-index:1;top:32px;right:32px;display:flex;gap:20px;font-size:15px}
.esb-hero-specimen-mosaic .hsm-r nav a{text-decoration:none}
.esb-hero-specimen-mosaic .hsm-mosaic{display:grid;grid-template-columns:repeat(4,calc((50vw - 32px) / 3.6));grid-auto-rows:calc((50vw - 32px) / 3.6 * 4 / 3);gap:14px;padding:96px 0 0 32px}
.esb-hero-specimen-mosaic .hsm-t{display:grid;place-items:center;overflow:hidden}
.esb-hero-specimen-mosaic .hsm-t img{width:70%;height:70%;object-fit:contain;mix-blend-mode:multiply}
@media (max-width:640px){.esb-hero-specimen-mosaic .hsm-grid{grid-template-columns:1fr}.esb-hero-specimen-mosaic .hsm-l{padding:20px;gap:20px}.esb-hero-specimen-mosaic h1{font-size:10.5vw;margin-top:12px}.esb-hero-specimen-mosaic .hsm-foot{margin-top:0;flex-direction:column;align-items:flex-start;font-size:16px}.esb-hero-specimen-mosaic .hsm-r nav{display:none}.esb-hero-specimen-mosaic .hsm-mosaic{grid-template-columns:1fr 1fr;grid-auto-rows:auto;padding:20px;max-height:80svh;overflow:hidden}.esb-hero-specimen-mosaic .hsm-t{grid-column:auto/span 1!important;grid-row:auto/span 1!important;aspect-ratio:3/4}.esb-hero-specimen-mosaic .hsm-t:nth-child(even){translate:0 48px}}
`
  ),

  b(
    'hero-specimen-wall',
    'hero',
    'Parede de peças com painel embaixo',
    'specimen-wall-docked-panel',
    `
<div class="hsw2-wall" aria-hidden="true">${Array.from({ length: 8 }, (_, r) => `<div class="hsw2-row">${Array.from({ length: 14 }, (_, c) => `<i style="background:${TILE[(r + c) % 3]}">${IMG('peça')}</i>`).join('')}</div>`).join('')}</div>
<div class="hsw2-panel"><div class="hsw2-say"><h1 class="esb-d">Mais de 300 peças de cerâmica feitas à mão.</h1><a href="#comecar">{{cta}}</a></div><nav><strong class="esb-d">{{brand}}</strong>${LINKS(4)}</nav></div>`,
    `
.esb-hero-specimen-wall{height:100svh;min-height:640px;padding:0;overflow:hidden}
.esb-hero-specimen-wall .hsw2-wall{display:grid;gap:8px;margin:-40px -60px 0}
.esb-hero-specimen-wall .hsw2-row{display:flex;gap:8px}
.esb-hero-specimen-wall .hsw2-row:nth-child(even){margin-left:calc(-3.9vw - 4px)}
.esb-hero-specimen-wall .hsw2-row i{flex:none;width:7.8vw;height:7.8vw;min-width:72px;min-height:72px;display:grid;place-items:center}
.esb-hero-specimen-wall .hsw2-row img{width:60%;height:60%;object-fit:contain;mix-blend-mode:multiply}
.esb-hero-specimen-wall .hsw2-panel{position:absolute;left:50%;bottom:24px;translate:-50% 0;width:min(800px,92vw);padding:28px;display:grid;gap:20px;background:var(--esb-ink);color:var(--esb-bg)}
.esb-hero-specimen-wall .hsw2-say{display:flex;justify-content:space-between;align-items:center;gap:24px}
.esb-hero-specimen-wall h1{font-size:24px;line-height:1.2;font-weight:600;max-width:24ch}
.esb-hero-specimen-wall .hsw2-say a{flex:none;display:flex;align-items:center;height:48px;padding:0 22px;background:var(--esb-bg);color:var(--esb-ink);font-weight:600;text-decoration:none}
.esb-hero-specimen-wall nav{display:flex;gap:24px;align-items:baseline;font-size:15px}
.esb-hero-specimen-wall nav a{text-decoration:none;opacity:.8}
@media (max-width:640px){.esb-hero-specimen-wall .hsw2-row i{width:22vw;height:22vw;min-width:0;min-height:0}.esb-hero-specimen-wall .hsw2-wall{gap:6px}.esb-hero-specimen-wall .hsw2-row{gap:6px}.esb-hero-specimen-wall .hsw2-panel{left:0;right:0;bottom:0;translate:none;width:auto;min-height:33svh;padding:20px}.esb-hero-specimen-wall .hsw2-say{flex-direction:column;align-items:stretch}.esb-hero-specimen-wall h1{font-size:6vw}.esb-hero-specimen-wall .hsw2-say a{justify-content:center}.esb-hero-specimen-wall nav{flex-wrap:wrap;gap:12px;font-size:14px}}
`
  ),

  b(
    'hero-plinth-list',
    'hero',
    'Uma peça no pedestal e a lista de nomes',
    'single-specimen-name-list',
    `
<header class="hpl3-top"><strong class="esb-d">{{brand}}</strong><p>Uma frase curta de descrição sobre a coleção e quem faz.</p></header>
<div class="hpl3-mid">
  <div class="hpl3-list" role="radiogroup" aria-label="Peças">${['Vaso Baixo', 'Jarra Alta', 'Tigela Funda', 'Prato Raso', 'Caneca'].map((n, i) => `<label><input type="radio" name="hpl3-{{uid}}"${i === 2 ? ' checked' : ''}>${n}</label>`).join('')}</div>
  <div class="hpl3-tile">${[0, 1, 2, 3, 4].map((i) => IMG('peça ' + (i + 1) + ' recortada')).join('')}</div>
</div>
<div class="hpl3-foot"><p>${['Cerâmica, 18 cm', 'Cerâmica, 32 cm', 'Esmalte azul, 14 cm', 'Grés, 26 cm', 'Grés, 300 ml'].map((f) => `<span>${f}</span>`).join('')}</p><a class="hpl3-btn" href="#comecar">{{cta}}</a></div>
<nav class="hpl3-links">${LINKS(3)}</nav>`,
    `
.esb-hero-plinth-list{min-height:100svh;padding:56px}
.esb-hero-plinth-list .hpl3-top{display:flex;justify-content:space-between;align-items:flex-start;gap:24px}
.esb-hero-plinth-list .hpl3-top strong{font-size:clamp(56px,6vw,92px);line-height:.9;font-weight:900;letter-spacing:-.03em}
.esb-hero-plinth-list .hpl3-top p{max-width:30ch;font-size:15px}
.esb-hero-plinth-list .hpl3-mid{display:grid;grid-template-columns:4fr 4fr 4fr;align-items:center;margin-top:24px}
.esb-hero-plinth-list .hpl3-list{display:grid;justify-items:end;gap:6px;padding-right:40px}
.esb-hero-plinth-list .hpl3-list label{cursor:pointer;font-size:14px;opacity:.15;transition:all .2s}
.esb-hero-plinth-list .hpl3-list input{${SR}}
.esb-hero-plinth-list .hpl3-list label:has(+ label input:checked),.esb-hero-plinth-list .hpl3-list label:has(input:checked) + label{font-size:18px;opacity:.6}
.esb-hero-plinth-list .hpl3-list label:has(input:checked){font-size:20px;opacity:1}
.esb-hero-plinth-list .hpl3-list label:has(input:focus-visible){outline:2px solid var(--esb-accent);outline-offset:2px}
.esb-hero-plinth-list .hpl3-tile{position:relative;width:min(400px,100%);aspect-ratio:400/460;justify-self:center;border-radius:16px;background:var(--esb-accent-soft);transition:background .3s}
.esb-hero-plinth-list .hpl3-tile img{position:absolute;inset:10%;width:80%;height:80%;object-fit:contain;mix-blend-mode:multiply;opacity:0;transition:opacity .3s}
${[1, 2, 3, 4, 5].map((n) => `.esb-hero-plinth-list:has(.hpl3-list label:nth-child(${n}) input:checked) :is(.hpl3-tile img:nth-child(${n}),.hpl3-foot span:nth-child(${n})){opacity:1}`).join('\n')}
.esb-hero-plinth-list:has(.hpl3-list label:nth-child(even) input:checked) .hpl3-tile{background:var(--esb-tone2)}
.esb-hero-plinth-list .hpl3-foot{display:grid;justify-items:center;gap:16px;margin-top:20px}
.esb-hero-plinth-list .hpl3-foot p{display:grid;font-size:14px}
.esb-hero-plinth-list .hpl3-foot span{grid-area:1/1;opacity:0;transition:opacity .3s}
.esb-hero-plinth-list .hpl3-btn{display:flex;align-items:center;justify-content:center;width:240px;height:48px;background:var(--esb-ink);color:var(--esb-bg);font-weight:600;text-decoration:none}
.esb-hero-plinth-list .hpl3-links{position:absolute;left:56px;bottom:40px;display:flex;gap:20px;font-size:14px}
.esb-hero-plinth-list .hpl3-links a{text-decoration:none}
@media (max-width:760px){.esb-hero-plinth-list{padding:20px}.esb-hero-plinth-list .hpl3-top{flex-direction:column}.esb-hero-plinth-list .hpl3-top strong{font-size:11vw}.esb-hero-plinth-list .hpl3-mid{display:flex;flex-direction:column-reverse;gap:16px}.esb-hero-plinth-list .hpl3-tile{width:100%;aspect-ratio:4/5}.esb-hero-plinth-list .hpl3-list{display:flex;gap:20px;overflow-x:auto;width:100%;padding:0;white-space:nowrap}.esb-hero-plinth-list .hpl3-list label{opacity:.4;font-size:16px!important}.esb-hero-plinth-list .hpl3-list label:has(input:checked){opacity:1}.esb-hero-plinth-list .hpl3-btn{width:100%}.esb-hero-plinth-list .hpl3-links{display:none}}
`
  ),

  b(
    'hero-shout-photo',
    'hero',
    'Título gritado e foto subindo por baixo',
    'shouted-headline-rising-photo',
    `
<header class="hsh-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}</nav><a class="hsh-act" href="#comecar">{{cta}}</a></header>
<h1 class="hsh-h esb-d">Coleção<br>de verão</h1>
${IMG('retrato 3:4', 'hsh-ph')}
<p class="hsh-l">Uma frase de apoio sobre a coleção, em poucas linhas.</p>
<p class="hsh-r">A partir de R$ 189</p>`,
    `
.esb-hero-shout-photo{height:100svh;min-height:640px;padding:0 24px;overflow:hidden;background:#f6f5f2}
.esb-hero-shout-photo .hsh-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:24px 0;font-size:15px}
.esb-hero-shout-photo .hsh-top strong{font-stretch:condensed;font-size:18px}
.esb-hero-shout-photo .hsh-top nav{display:flex;gap:24px}
.esb-hero-shout-photo .hsh-top a{text-decoration:none}
.esb-hero-shout-photo .hsh-act{justify-self:end;font-weight:600}
.esb-hero-shout-photo .hsh-h{position:relative;z-index:1;margin-top:6svh;text-align:center;font-size:clamp(72px,11.4vw,176px);line-height:.88;letter-spacing:-.02em;font-weight:900;text-transform:uppercase;font-stretch:condensed}
.esb-hero-shout-photo .hsh-ph{position:relative;display:block;width:27vw;margin:-1.2vw auto 0;aspect-ratio:3/4;height:auto;border-radius:0}
.esb-hero-shout-photo .hsh-l,.esb-hero-shout-photo .hsh-r{position:absolute;bottom:32px;font-size:17px}
.esb-hero-shout-photo .hsh-l{left:24px;width:280px}
.esb-hero-shout-photo .hsh-r{right:24px}
@media (max-width:640px){.esb-hero-shout-photo{padding:0 16px}.esb-hero-shout-photo .hsh-top{grid-template-columns:1fr auto}.esb-hero-shout-photo .hsh-top nav{display:none}.esb-hero-shout-photo .hsh-h{font-size:17vw}.esb-hero-shout-photo .hsh-ph{width:64vw}.esb-hero-shout-photo .hsh-l,.esb-hero-shout-photo .hsh-r{display:none}}
`
  ),

  b(
    'hero-counter',
    'hero',
    'Objeto de vitrine e nome bem largo',
    'counter-object-wide-wordmark',
    `
<header class="hct-top"><strong class="esb-d">{{brand}}</strong><a href="#colecao">Coleção</a></header>
<div class="hct-mid">${IMG('objeto em fundo escuro', 'hct-ph')}<h1 class="hct-name" style="--n:{{brandLen}}">{{brand}}</h1><p class="hct-say">Feito para durar mais que a moda.</p><div class="hct-row"><span>Aço escovado</span><a href="#comecar">R$ 2.480 · {{cta}}</a><span>40 mm</span></div></div>`,
    `
.esb-hero-counter{height:100svh;min-height:680px;padding:0 32px;background:#262523;color:#eee9e1}
.esb-hero-counter .hct-top{display:flex;justify-content:space-between;padding:32px 0;font-size:15px}
.esb-hero-counter .hct-top a{text-decoration:none}
.esb-hero-counter .hct-mid{display:flex;flex-direction:column;align-items:center;text-align:center}
.esb-hero-counter .hct-ph{width:31vw;max-width:440px;aspect-ratio:4/5;height:auto;max-height:46svh;object-fit:cover;filter:brightness(.9);border-radius:0}
.esb-hero-counter .hct-name{width:72vw;margin-top:28px;font-size:45px;line-height:1;font-weight:400;letter-spacing:.6em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-align:center;padding-left:.6em}
.esb-hero-counter .hct-say{margin-top:20px;font-family:Georgia,'Times New Roman',serif;font-size:clamp(22px,2.6vw,38px)}
.esb-hero-counter .hct-row{display:flex;align-items:center;gap:48px;margin-top:28px;font-size:15px}
.esb-hero-counter .hct-row a{display:flex;align-items:center;height:44px;padding:0 20px;background:#eee9e1;color:#262523;font-weight:600;text-decoration:none}
@media (max-width:640px){.esb-hero-counter{padding:0 20px}.esb-hero-counter .hct-ph{width:70vw;max-height:none}.esb-hero-counter .hct-name{width:100%;font-size:28px;letter-spacing:.3em}.esb-hero-counter .hct-say{font-size:6vw}.esb-hero-counter .hct-row{flex-direction:column;gap:10px}.esb-hero-counter .hct-row a{width:100%;justify-content:center}}
`
  ),

  b(
    'hero-text-sheet',
    'hero',
    'Faixa de texto e folha de miniaturas',
    'text-band-then-sheet',
    `
<div class="hts-band"><p><b>{{brand}}</b></p><p>Disponível para novos projetos a partir de abril.</p><ul class="hts-l2"><li>Identidade visual</li><li>Sites</li><li>Embalagem</li><li>Fotografia</li><li>Direção de arte</li></ul><ul class="hts-l3"><li>Casa Azul</li><li>Studio Norte</li><li>Padaria Sol</li><li>Clínica Mar</li><li>Café Prado</li><li>Prêmio do Setor 2024</li></ul><p class="hts-links"><a href="#perfil">Perfil</a><br><a href="#contato">{{cta}}</a></p></div>
<h1 style="${SR}">{{brand}}</h1>
<div class="hts-sheet">${['Casa Azul', 'Studio Norte', 'Padaria Sol', 'Clínica Mar', 'Café Prado', 'Loja Terra', 'Escola Viva']
      .map((n, i) => `<div><p>${n}</p>${IMG(n, '', `aspect-ratio:${['4/5', '1/1', '3/4', '4/3', '2/3', '1/1', '3/2'][i]}`)}${IMG(n + ' 2', '', `aspect-ratio:${['1/1', '4/5', '3/2', '3/4', '1/1', '4/5', '3/4'][i]}`)}</div>`)
      .join('')}</div>`,
    `
.esb-hero-text-sheet{padding:20px 14px 40px;background:#0f0f0f;color:#f0eee9;font-size:16px;line-height:1.35}
.esb-hero-text-sheet a{text-decoration:none}
.esb-hero-text-sheet .hts-band{display:grid;grid-template-columns:repeat(7,1fr);gap:14px;min-height:46svh;align-items:start}
.esb-hero-text-sheet .hts-band b{font-weight:400}
.esb-hero-text-sheet .hts-l2{grid-column:3/5}
.esb-hero-text-sheet .hts-l3{grid-column:5/7}
.esb-hero-text-sheet .hts-links{grid-column:7;text-align:right}
.esb-hero-text-sheet .hts-sheet{display:grid;grid-template-columns:repeat(7,1fr);gap:14px;align-items:start;margin-top:40px}
.esb-hero-text-sheet .hts-sheet>div{display:grid;gap:14px}
.esb-hero-text-sheet .hts-sheet img{height:auto;border-radius:0}
@media (max-width:640px){.esb-hero-text-sheet{padding:20px 12px}.esb-hero-text-sheet .hts-band{grid-template-columns:1fr 1fr;gap:12px;min-height:0;font-size:15px}.esb-hero-text-sheet .hts-band>p:nth-child(-n+2){grid-column:1/-1}.esb-hero-text-sheet .hts-l2{grid-column:1}.esb-hero-text-sheet .hts-l3{grid-column:2}.esb-hero-text-sheet .hts-links{position:absolute;right:12px;bottom:12px;z-index:5}.esb-hero-text-sheet .hts-links a:first-child,.esb-hero-text-sheet .hts-links br{display:none}.esb-hero-text-sheet .hts-sheet{grid-template-columns:1fr 1fr;gap:12px;margin-top:80px}}
`
  ),

  b(
    'hero-sheet-cell',
    'hero',
    'Folha de fotos com o texto numa célula',
    'sheet-with-text-cell',
    `
<div class="hsc3-sheet">${[0, -90, -40, -130, -20, -70]
      .map(
        (off, c) =>
          `<div class="hsc3-col" style="margin-top:${off}px">${c === 2 ? `<div class="hsc3-panel"><h1 class="esb-d">{{brand}}</h1><p>Uma frase de apoio, em até três linhas, sobre o que é e para quem.</p><a class="hsc3-btn" href="#comecar">{{cta}}</a><nav>${LINKS(3)}</nav></div>` : ''}${[0, 1, 2, 3]
            .map((k) => `<figure>${IMG(`foto ${c + 1}.${k + 1}`, '', `aspect-ratio:${['4/5', '1/1', '3/4', '4/3'][(c + k) % 4]}`)}<figcaption style="background:${['var(--esb-accent)', 'var(--esb-ink)', 'var(--esb-tone2)', 'var(--esb-deep)'][(c + k) % 4]};color:${(c + k) % 4 === 2 ? 'var(--esb-ink)' : '#fff'}">Título ou lugar</figcaption></figure>`)
            .join('')}</div>`
      )
      .join('')}</div>`,
    `
.esb-hero-sheet-cell{height:100svh;min-height:640px;padding:0 12px;overflow:hidden}
.esb-hero-sheet-cell .hsc3-sheet{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}
.esb-hero-sheet-cell .hsc3-col{display:grid;gap:12px;align-content:start}
.esb-hero-sheet-cell figure{margin:0}
.esb-hero-sheet-cell figure img{height:auto;border-radius:0}
.esb-hero-sheet-cell figcaption{height:28px;display:flex;align-items:center;padding:0 10px;font-size:13px}
.esb-hero-sheet-cell .hsc3-panel{grid-column:span 2;width:calc(200% + 12px);height:410px;margin-top:calc(28svh + 60px);display:flex;flex-direction:column;align-items:flex-start;gap:16px;padding:24px;background:var(--esb-ink);color:var(--esb-bg);position:relative;z-index:1}
.esb-hero-sheet-cell .hsc3-col:nth-child(4){padding-top:calc(28svh + 410px + 12px + 130px)}
.esb-hero-sheet-cell h1{font-size:28px}
.esb-hero-sheet-cell .hsc3-panel p{font-size:20px;max-width:28ch}
.esb-hero-sheet-cell .hsc3-btn{display:flex;align-items:center;height:46px;padding:0 20px;background:var(--esb-bg);color:var(--esb-ink);font-weight:600;text-decoration:none}
.esb-hero-sheet-cell .hsc3-panel nav{margin-top:auto;display:flex;gap:18px;font-size:14px}
.esb-hero-sheet-cell .hsc3-panel nav a{text-decoration:none;opacity:.8}
.esb-hero-sheet-cell .hsc3-col:nth-child(3)>figure:first-of-type{order:-1}
@media (max-width:640px){.esb-hero-sheet-cell{height:auto;min-height:0;max-height:200svh}.esb-hero-sheet-cell .hsc3-sheet{grid-template-columns:1fr 1fr;gap:8px}.esb-hero-sheet-cell .hsc3-col{margin-top:0!important}.esb-hero-sheet-cell .hsc3-col:nth-child(n+3):not(:nth-child(3)){display:none}.esb-hero-sheet-cell .hsc3-col:nth-child(2){margin-top:-60px!important}.esb-hero-sheet-cell .hsc3-col:nth-child(3){grid-column:1/-1;grid-row:1}.esb-hero-sheet-cell .hsc3-col:nth-child(3) figure{display:none}.esb-hero-sheet-cell .hsc3-panel{width:auto;height:auto;min-height:40svh;margin-top:12px}.esb-hero-sheet-cell h1{font-size:7vw}.esb-hero-sheet-cell .hsc3-panel p{font-size:17px}.esb-hero-sheet-cell .hsc3-btn{align-self:stretch;justify-content:center}}
`
  ),

  b(
    'hero-lit-strip',
    'hero',
    'Faixa de fotos acesa no escuro',
    'lit-strip-four-corners',
    `
<p class="hls-c hls-tl"><b>{{brand}}</b></p><a class="hls-c hls-tr" href="#sobre">Sobre</a>
<h1 style="${SR}">{{brand}}</h1>
<div class="hls-strip">${Array.from({ length: 11 }, (_, i) => `<figure>${IMG('foto ' + (i + 1), '', `aspect-ratio:${['4/5', '3/2', '1/1', '3/4', '16/9'][i % 5]}`)}<figcaption>Título da foto ${i + 1}</figcaption></figure>`).join('')}</div>
<p class="hls-c hls-bl">Uma frase dizendo o que é este trabalho e para quem.</p><a class="hls-c hls-br" href="#comecar">{{cta}}</a>`,
    `
.esb-hero-lit-strip{height:100svh;min-height:560px;padding:0;background:#0c0c0c;color:#eee;display:grid;align-items:center}
.esb-hero-lit-strip .hls-c{position:absolute;font-size:14px;font-weight:500;text-decoration:none}
.esb-hero-lit-strip .hls-tl{top:44px;left:72px}.esb-hero-lit-strip .hls-tr{top:44px;right:72px}
.esb-hero-lit-strip .hls-bl{bottom:44px;left:72px;max-width:36ch}.esb-hero-lit-strip .hls-br{bottom:44px;right:72px}
.esb-hero-lit-strip .hls-strip{display:flex;gap:10px;height:34vh;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 calc(50vw - 15vh);scrollbar-width:none}
.esb-hero-lit-strip .hls-strip::-webkit-scrollbar{display:none}
.esb-hero-lit-strip figure{position:relative;flex:none;height:100%;margin:0;scroll-snap-align:center}
.esb-hero-lit-strip figure img{height:100%;width:auto;border-radius:0;filter:brightness(.55);transition:filter .3s}
.esb-hero-lit-strip figure:hover img,.esb-hero-lit-strip figure:first-child img{filter:none}
.esb-hero-lit-strip figcaption{position:absolute;top:calc(100% + 10px);left:0;font-size:14px;opacity:0;white-space:nowrap}
.esb-hero-lit-strip figure:first-child figcaption{opacity:1}
@supports (animation-timeline:view()){.esb-hero-lit-strip figure img{animation:esb-hls linear both;animation-timeline:view(inline)}.esb-hero-lit-strip figure figcaption{animation:esb-hls-c linear both;animation-timeline:view(inline)}.esb-hero-lit-strip figure:first-child img{filter:brightness(.55)}.esb-hero-lit-strip figure:first-child figcaption{opacity:0}}
@keyframes esb-hls{0%,35%{filter:brightness(.55)}45%,55%{filter:none}65%,100%{filter:brightness(.55)}}
@keyframes esb-hls-c{0%,42%{opacity:0}46%,54%{opacity:1}58%,100%{opacity:0}}
@media (max-width:640px){.esb-hero-lit-strip .hls-strip{height:46vh}.esb-hero-lit-strip .hls-tl{top:20px;left:20px}.esb-hero-lit-strip .hls-tr{top:20px;right:20px}.esb-hero-lit-strip .hls-bl{left:20px;bottom:64px;right:20px}.esb-hero-lit-strip .hls-br{left:20px;right:auto;bottom:28px}}
`
  ),

  b(
    'hero-mosaic-masthead',
    'hero',
    'Mosaico no topo e título no eixo',
    'mosaic-masthead-title-on-axis',
    `
<div class="hmm-band">
  <header class="hmm-head"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}</nav><a href="#comecar">{{cta}}</a></header>
  <div class="hmm-mosaic">${IMG('foto 1', 'hmm-a')}<i class="hmm-c1"></i>${IMG('foto 2', 'hmm-b')}<i class="hmm-c2"></i>${IMG('foto 3', 'hmm-c')}<i class="hmm-c3"></i>${IMG('foto 4', 'hmm-d')}</div>
</div>
<div class="hmm-low"><p>Uma frase de abertura sobre a revista, em até 30 caracteres por linha.</p><h1 class="esb-d">Edição de<br>outono</h1></div>`,
    `
.esb-hero-mosaic-masthead{min-height:100svh;padding:0}
.esb-hero-mosaic-masthead .hmm-band{position:relative;height:52svh}
.esb-hero-mosaic-masthead .hmm-head{position:absolute;z-index:1;top:0;left:0;right:0;display:grid;grid-template-columns:auto calc(42% - 140px) 1fr;align-items:stretch;height:48px;font-size:15px}
.esb-hero-mosaic-masthead .hmm-head strong{display:flex;align-items:center;padding:0 20px;width:140px;background:var(--esb-ink);color:var(--esb-bg)}
.esb-hero-mosaic-masthead .hmm-head nav{display:flex;align-items:center;gap:20px;padding:0 20px;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-hero-mosaic-masthead .hmm-head a{text-decoration:none}
.esb-hero-mosaic-masthead .hmm-head>a{justify-self:end;align-self:center;padding-right:20px;color:#fff;mix-blend-mode:difference}
.esb-hero-mosaic-masthead .hmm-mosaic{display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:1fr 1fr;height:100%}
.esb-hero-mosaic-masthead .hmm-mosaic img{border-radius:0;filter:grayscale(1) contrast(1.05)}
.esb-hero-mosaic-masthead .hmm-a{grid-column:span 2}
.esb-hero-mosaic-masthead .hmm-c1{grid-row:span 2;background:var(--esb-accent-soft)}
.esb-hero-mosaic-masthead .hmm-c2{background:var(--esb-tone2)}
.esb-hero-mosaic-masthead .hmm-c3{background:var(--esb-deep)}
.esb-hero-mosaic-masthead .hmm-low{position:relative;display:grid;grid-template-columns:42% 1fr;padding:0 16px 48px}
.esb-hero-mosaic-masthead .hmm-low p{padding-top:40px;max-width:30ch;font-size:20px}
.esb-hero-mosaic-masthead h1{padding-top:40px;font-size:clamp(56px,8.3vw,128px);line-height:.9;letter-spacing:-.06em;font-weight:500}
@media (max-width:640px){.esb-hero-mosaic-masthead .hmm-band{height:auto}.esb-hero-mosaic-masthead .hmm-head{position:static;grid-template-columns:auto 1fr}.esb-hero-mosaic-masthead .hmm-head nav{display:none}.esb-hero-mosaic-masthead .hmm-head>a{color:inherit;mix-blend-mode:normal}.esb-hero-mosaic-masthead .hmm-mosaic{grid-template-columns:repeat(3,1fr);height:38svh}.esb-hero-mosaic-masthead .hmm-mosaic>*{grid-column:auto!important;grid-row:auto!important}.esb-hero-mosaic-masthead .hmm-mosaic>*:nth-child(n+7){display:none}.esb-hero-mosaic-masthead .hmm-low{display:flex;flex-direction:column-reverse}.esb-hero-mosaic-masthead h1{font-size:13vw}.esb-hero-mosaic-masthead .hmm-low p{padding-top:16px;font-size:17px}}
`
  ),

  b(
    'hero-waterline',
    'hero',
    'Título cortado na linha d’água',
    'waterline-headline',
    `
<header class="hwl-top"><strong class="esb-d">{{brand}}</strong><a href="#comecar">{{cta}}</a></header>
<h1 class="hwl-h esb-d"><span class="hwl-a">Mergulhe<br>de cabeça</span><span class="hwl-b" aria-hidden="true">Mergulhe<br>de cabeça</span></h1>
<p class="hwl-sub">Uma frase de apoio que diz para quem é e o que muda.</p>`,
    `
.esb-hero-waterline{height:100svh;min-height:600px;padding:0;background:linear-gradient(#fbfaf7 50%,var(--esb-accent) 50%)}
.esb-hero-waterline .hwl-top{position:absolute;inset:28px 28px auto;display:flex;justify-content:space-between;align-items:center}
.esb-hero-waterline .hwl-top strong{color:#1a1a1a}
.esb-hero-waterline .hwl-top a{display:flex;align-items:center;height:42px;padding:0 18px;background:var(--esb-accent);color:var(--esb-accent-ink);font-weight:600;text-decoration:none}
.esb-hero-waterline .hwl-h{position:absolute;left:0;right:0;top:calc(50% - 1.29em);display:grid;text-align:center;font-size:clamp(72px,9vw,140px);line-height:.86;font-weight:900;text-transform:uppercase;letter-spacing:-.03em}
.esb-hero-waterline .hwl-h span{grid-area:1/1}
.esb-hero-waterline .hwl-a{color:var(--esb-accent);clip-path:inset(0 0 .43em 0)}
.esb-hero-waterline .hwl-b{color:var(--esb-deep);clip-path:inset(1.29em 0 0 0)}
.esb-hero-waterline .hwl-sub{position:absolute;left:0;right:0;bottom:40px;text-align:center;font-size:20px;color:#fbfaf7}
@media (max-width:640px){.esb-hero-waterline{background:linear-gradient(#fbfaf7 46%,var(--esb-accent) 46%)}.esb-hero-waterline .hwl-top{inset:16px 16px auto}.esb-hero-waterline .hwl-h{font-size:15.5vw;top:calc(46% - 1.29em)}.esb-hero-waterline .hwl-sub{left:16px;right:16px;text-align:left;font-size:17px}}
`
  ),

  b(
    'hero-zine',
    'hero',
    'Grito alinhado à esquerda e foto colada',
    'flush-left-shout-seam-photo',
    `
<header class="hzn-top"><strong class="esb-d">{{brand}}</strong><nav>${LINKS(3)}</nav></header>
<h1 class="hzn-h esb-d">Festa<br>no quintal</h1>
${IMG('retrato 3:4', 'hzn-ph')}
<div class="hzn-band"><p>Uma frase de apoio sobre o evento, de até 40 caracteres por linha.</p><a class="hzn-btn" href="#comecar">{{cta}}</a></div>`,
    `
.esb-hero-zine{height:100svh;min-height:600px;padding:0;overflow:hidden;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-hero-zine .hzn-top{position:relative;z-index:3;display:flex;justify-content:space-between;padding:20px;font-size:15px}
.esb-hero-zine .hzn-top nav{display:flex;gap:20px}
.esb-hero-zine .hzn-top a{text-decoration:none}
.esb-hero-zine .hzn-h{position:absolute;z-index:1;left:20px;top:16%;font-size:clamp(72px,12vw,190px);line-height:.84;font-weight:900;letter-spacing:-.04em;text-transform:uppercase}
.esb-hero-zine .hzn-ph{position:absolute;z-index:2;left:58%;top:-6%;width:30vw;height:auto;aspect-ratio:3/4;max-height:96svh;border-radius:999px 999px 0 0;rotate:5deg}
.esb-hero-zine .hzn-band{position:absolute;left:0;right:0;bottom:0;height:18%;display:flex;justify-content:space-between;align-items:center;gap:24px;padding:0 20px;background:var(--esb-ink);color:var(--esb-bg)}
.esb-hero-zine .hzn-band p{max-width:40ch;font-size:20px}
.esb-hero-zine .hzn-btn{display:flex;align-items:center;height:56px;padding:0 28px;background:var(--esb-accent);color:var(--esb-accent-ink);font-weight:800;text-decoration:none}
@media (max-width:640px){.esb-hero-zine .hzn-top nav{display:none}.esb-hero-zine .hzn-h{left:16px;top:12%;font-size:19vw}.esb-hero-zine .hzn-ph{left:auto;right:-6vw;top:auto;bottom:16%;width:58vw}.esb-hero-zine .hzn-band{height:22%;flex-direction:column;align-items:stretch;justify-content:center;gap:12px;padding:16px}.esb-hero-zine .hzn-band p{font-size:16px}.esb-hero-zine .hzn-btn{justify-content:center}}
`
  ),

  b(
    'hero-menu-card',
    'hero',
    'Cartão de cardápio e foto do lugar parada',
    'menu-column-sticky-photo',
    `
<div class="hmc-grid">
  <div class="hmc-card"><header><a href="#cardapio">Cardápio</a><strong class="esb-d">{{brand}}</strong><a href="#reservas">Reservas</a></header><div class="hmc-copy"><h1>Cozinha de estação<br>no centro da cidade</h1><p>Uma frase de apoio de até 40 caracteres por linha sobre a casa.</p><a class="hmc-btn" href="#comecar">{{cta}}</a></div></div>
  <div class="hmc-ph">${IMG('foto do salão')}<p class="hmc-bar"><span>Ter a dom · 12h às 23h</span><span>Rua Exemplo, 123</span></p></div>
</div>`,
    `
.esb-hero-menu-card{padding:12px;overflow:clip}
.esb-hero-menu-card .hmc-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}
.esb-hero-menu-card .hmc-card{min-height:calc(100svh - 24px);padding:24px;border-radius:20px;background:#fbf7ef;text-align:center}
.esb-hero-menu-card .hmc-card header{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;font-size:15px}
.esb-hero-menu-card .hmc-card header a{text-decoration:none}
.esb-hero-menu-card .hmc-card header a:first-child{justify-self:start}
.esb-hero-menu-card .hmc-card header a:last-child{justify-self:end}
.esb-hero-menu-card .hmc-card header strong{font-size:clamp(26px,2.4vw,36px)}
.esb-hero-menu-card .hmc-copy{margin-top:calc(34svh - 80px);display:grid;gap:20px;justify-items:center}
.esb-hero-menu-card h1{font-family:Georgia,'Times New Roman',serif;font-weight:300;font-size:clamp(36px,3.6vw,56px);line-height:1.05;color:var(--esb-accent)}
.esb-hero-menu-card .hmc-copy p{max-width:40ch;font-size:17px}
.esb-hero-menu-card .hmc-btn{display:flex;align-items:center;height:48px;padding:0 24px;background:var(--esb-accent);color:var(--esb-accent-ink);font-weight:600;text-decoration:none}
.esb-hero-menu-card .hmc-ph{position:sticky;top:12px;height:calc(100svh - 24px);border-radius:20px;overflow:hidden}
.esb-hero-menu-card .hmc-ph img{border-radius:0}
.esb-hero-menu-card .hmc-bar{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:center;height:56px;padding:0 20px;background:#fbf7ef;font-size:15px}
@media (max-width:640px){.esb-hero-menu-card .hmc-grid{display:flex;flex-direction:column-reverse;gap:0}.esb-hero-menu-card .hmc-ph{position:sticky;top:12px;width:100%;height:56svh}.esb-hero-menu-card .hmc-bar{font-size:13px}.esb-hero-menu-card .hmc-card{position:relative;z-index:1;width:100%;min-height:0;margin-top:-12svh}.esb-hero-menu-card .hmc-copy{margin-top:40px}.esb-hero-menu-card h1{font-size:9vw}.esb-hero-menu-card .hmc-btn{align-self:stretch;justify-content:center;width:100%}}
`
  ),

  b(
    'hero-name-crossing',
    'hero',
    'Foto parada e nome atravessando por cima',
    'inset-photo-wordmark-crossing',
    `
<div class="hnc-ph">${IMG('retrato vertical')}</div>
<nav class="hnc-nav">${LINKS(4)}<a href="#comecar">{{cta}}</a></nav>
<p class="hnc-say">Uma frase de apoio de até 26 caracteres por linha, em três linhas.</p>
<h1 class="hnc-name esb-d" style="--n:{{brandLen}}">{{brand}}</h1>`,
    `
.esb-hero-name-crossing{height:100svh;min-height:600px;padding:0;background:#161514;color:#efebe4}
.esb-hero-name-crossing .hnc-ph{position:absolute;left:20px;top:20px;bottom:20px;width:calc(47% - 20px);border-radius:12px;overflow:hidden}
.esb-hero-name-crossing .hnc-ph img{border-radius:0}
.esb-hero-name-crossing .hnc-nav{position:absolute;top:32px;right:32px;display:flex;gap:24px;font-size:15px}
.esb-hero-name-crossing .hnc-nav a{text-decoration:none}
.esb-hero-name-crossing .hnc-nav a:last-child{text-decoration:underline;text-underline-offset:4px}
.esb-hero-name-crossing .hnc-say{position:absolute;left:73.5%;top:44%;translate:-50% 0;max-width:26ch;font-size:24px;line-height:1.25}
.esb-hero-name-crossing .hnc-name{position:absolute;right:32px;bottom:40px;left:37%;text-align:right;font-size:min(200px,calc(63vw / (var(--n) * .52)));line-height:.8;letter-spacing:-.04em;font-weight:300;text-transform:lowercase;white-space:nowrap;color:#fff;mix-blend-mode:difference}
@media (max-width:640px){.esb-hero-name-crossing{height:auto;min-height:0;padding-bottom:40px;display:flex;flex-direction:column}.esb-hero-name-crossing .hnc-say{order:3}.esb-hero-name-crossing .hnc-ph{position:relative;inset:auto;width:auto;height:58svh;margin:12px}.esb-hero-name-crossing .hnc-nav{top:24px;right:24px;z-index:1}.esb-hero-name-crossing .hnc-nav a:not(:last-child){display:none}.esb-hero-name-crossing .hnc-name{position:relative;inset:auto;margin:-3vw 20px 0;text-align:left;font-size:min(21vw,calc(90vw / (var(--n) * .52)))}.esb-hero-name-crossing .hnc-say{position:static;translate:none;margin:20px 20px 0;font-size:17px}}
`
  ),

  b(
    'hero-catalogue',
    'hero',
    'Texto embaixo, peça que muda ao rolar',
    'anchored-text-specimen-half',
    `
<div class="hcg-grid">
  <div class="hcg-l"><strong class="esb-d">{{brand}}</strong><div class="hcg-entries">${['Vaso Baixo', 'Jarra Alta', 'Tigela Funda']
      .map((n, i) => `<div class="hcg-e" style="view-timeline:--hcg${i} block">${i === 0 ? `<h1 class="esb-d">Cerâmica feita<br>para a mesa</h1><p>Uma frase de apoio de até 38 caracteres por linha.</p><a class="hcg-btn" href="#comecar">{{cta}}</a>` : `<h2 class="esb-d">${n}</h2><p>Uma frase sobre esta peça e para que ela serve.</p>`}</div>`)
      .join('')}</div></div>
  <div class="hcg-r"><a class="hcg-link" href="#loja">Loja</a><div class="hcg-tile">${[0, 1, 2].map((i) => IMG('peça ' + (i + 1) + ' recortada')).join('')}</div><p class="hcg-cap">${['Vaso Baixo · 18 cm', 'Jarra Alta · 32 cm', 'Tigela Funda · 14 cm'].map((c) => `<span>${c}</span>`).join('')}</p></div>
</div>`,
    `
.esb-hero-catalogue{padding:0;overflow:clip;timeline-scope:--hcg0,--hcg1,--hcg2}
.esb-hero-catalogue .hcg-grid{display:grid;grid-template-columns:1fr 1fr}
.esb-hero-catalogue .hcg-l{padding:40px}
.esb-hero-catalogue .hcg-l>strong{font-size:18px}
.esb-hero-catalogue .hcg-e{min-height:100svh;display:flex;flex-direction:column;justify-content:flex-end;gap:14px;align-items:flex-start;padding-bottom:40px}
.esb-hero-catalogue .hcg-e:first-child{min-height:calc(100svh - 120px)}
.esb-hero-catalogue .hcg-e :is(h1,h2){font-size:clamp(28px,2.6vw,40px);font-weight:500;line-height:1.1}
.esb-hero-catalogue .hcg-e p{max-width:38ch;font-size:18px;color:var(--esb-soft)}
.esb-hero-catalogue .hcg-btn{display:flex;align-items:center;height:48px;padding:0 22px;background:var(--esb-ink);color:var(--esb-bg);font-weight:600;text-decoration:none}
.esb-hero-catalogue .hcg-r{position:sticky;top:0;height:100svh;display:grid;place-items:center;align-content:center;gap:16px;background:var(--esb-accent)}
.esb-hero-catalogue .hcg-link{position:absolute;top:40px;right:40px;color:var(--esb-accent-ink);text-decoration:none}
.esb-hero-catalogue .hcg-tile{position:relative;width:min(450px,31vw);aspect-ratio:1;border-radius:24px;background:var(--esb-accent-soft)}
.esb-hero-catalogue .hcg-tile img{position:absolute;inset:15%;width:70%;height:70%;object-fit:contain;mix-blend-mode:multiply;opacity:0}
.esb-hero-catalogue .hcg-cap{display:grid;width:min(450px,31vw);font-size:15px;color:var(--esb-accent-ink)}
.esb-hero-catalogue .hcg-cap span{grid-area:1/1;opacity:0}
.esb-hero-catalogue .hcg-tile img:first-child,.esb-hero-catalogue .hcg-cap span:first-child{opacity:1}
@supports (animation-timeline:view()){
${[0, 1, 2].map((i) => `.esb-hero-catalogue :is(.hcg-tile img,.hcg-cap span):nth-child(${i + 1}){opacity:0;animation:esb-hcg linear both;animation-timeline:--hcg${i};animation-range:cover 20% cover 80%}`).join('\n')}
}
@keyframes esb-hcg{0%,100%{opacity:0}10%,90%{opacity:1}}
@media (max-width:640px){.esb-hero-catalogue .hcg-grid{display:flex;flex-direction:column-reverse}.esb-hero-catalogue .hcg-r{height:52svh;z-index:0}.esb-hero-catalogue .hcg-tile,.esb-hero-catalogue .hcg-cap{width:62vw}.esb-hero-catalogue .hcg-link{top:20px;right:20px}.esb-hero-catalogue .hcg-l{position:relative;z-index:1;padding:20px;background:var(--esb-bg)}.esb-hero-catalogue .hcg-l>strong{position:absolute;top:-52svh;margin-top:20px}.esb-hero-catalogue .hcg-e,.esb-hero-catalogue .hcg-e:first-child{min-height:60svh}.esb-hero-catalogue .hcg-e :is(h1,h2){font-size:7vw}.esb-hero-catalogue .hcg-btn{align-self:stretch;justify-content:center}}
`
  ),

  b(
    'hero-band-rails',
    'hero',
    'Nome em faixa e trilhos de blocos',
    'name-band-and-rails',
    `
<div class="hbr-board">
  <div class="hbr-t hbr-band"><h1 class="esb-d">{{brand}}</h1></div>
  ${['Como funciona', 'Preços', 'Dúvidas', 'Contato'].map((l) => `<a class="hbr-t hbr-link" href="#">${l}</a>`).join('')}
  <div class="hbr-t hbr-pr">${IMG('retrato')}</div>
  <ul class="hbr-t hbr-facts"><li>Desde 2019</li><li>Sua cidade</li><li>12 pessoas</li><li>300 projetos</li><li>Seg a sex</li></ul>
  <div class="hbr-t hbr-big">${IMG('foto principal')}<p class="hbr-st">Uma frase que diz o que vocês fazem, para quem e por que fazem melhor.</p></div>
  <div class="hbr-rail">${['Resposta em 2h', 'Orçamento grátis', 'Garantia de 1 ano', 'Pix ou cartão'].map((f, i) => `<p class="hbr-t" style="background:${['#ece7de', '#d9d1c4', '#b9ad9a', '#8d8270'][i]};color:${i > 2 ? '#fff' : '#1a1a1a'}">${f}</p>`).join('')}<a class="hbr-t hbr-go" href="#comecar">{{cta}}</a></div>
</div>`,
    `
.esb-hero-band-rails{padding:8px}
.esb-hero-band-rails .hbr-board{display:grid;grid-template-columns:repeat(12,1fr);grid-template-rows:170px 64px 1fr 1fr;gap:8px;height:calc(100svh - 16px);min-height:640px}
.esb-hero-band-rails .hbr-t{overflow:hidden;border-radius:min(var(--esb-radius),8px);background:var(--esb-tone)}
.esb-hero-band-rails .hbr-band{grid-column:1/-1;display:grid;place-items:center;background:var(--esb-ink);color:var(--esb-bg)}
.esb-hero-band-rails .hbr-band h1{font-size:clamp(140px,14.4vw,220px);line-height:1;letter-spacing:-.04em;font-weight:900;white-space:nowrap}
.esb-hero-band-rails .hbr-link{grid-column:span 3;padding:12px 16px;font-size:16px;text-decoration:none}
.esb-hero-band-rails .hbr-pr{grid-column:1/3;grid-row:3}
.esb-hero-band-rails .hbr-pr img{border-radius:0}
.esb-hero-band-rails .hbr-facts{grid-column:1/3;grid-row:4;padding:16px;font-size:15px;line-height:1.6}
.esb-hero-band-rails .hbr-big{grid-column:3/11;grid-row:3/5;position:relative}
.esb-hero-band-rails .hbr-big img{border-radius:0}
.esb-hero-band-rails .hbr-st{position:absolute;left:0;right:0;bottom:0;height:33%;padding:24px;background:var(--esb-bg);font-size:clamp(22px,2.4vw,36px);line-height:1.15}
.esb-hero-band-rails .hbr-rail{grid-column:11/13;grid-row:3/5;display:grid;grid-template-rows:repeat(5,1fr);gap:8px}
.esb-hero-band-rails .hbr-rail p{padding:14px;font-size:15px}
.esb-hero-band-rails .hbr-go{display:flex;align-items:flex-end;padding:14px;background:var(--esb-accent);color:var(--esb-accent-ink);font-weight:700;text-decoration:none}
@media (max-width:760px){.esb-hero-band-rails{padding:6px}.esb-hero-band-rails .hbr-board{grid-template-columns:1fr 1fr;grid-template-rows:none;gap:6px;height:auto;min-height:0}.esb-hero-band-rails .hbr-band{grid-column:1/-1;height:110px}.esb-hero-band-rails .hbr-band h1{font-size:26vw}.esb-hero-band-rails .hbr-link{grid-column:auto;height:56px}.esb-hero-band-rails .hbr-pr,.esb-hero-band-rails .hbr-facts{display:none}.esb-hero-band-rails .hbr-big{grid-column:1/-1;grid-row:auto;aspect-ratio:auto}.esb-hero-band-rails .hbr-big img{aspect-ratio:4/3;height:auto}.esb-hero-band-rails .hbr-st{position:static;height:auto;font-size:6vw}.esb-hero-band-rails .hbr-rail{grid-column:1/-1;grid-row:auto;grid-template-rows:none;grid-template-columns:1fr 1fr 1fr 1fr 2fr;gap:6px;overflow-x:auto}.esb-hero-band-rails .hbr-rail>*{min-width:90px;font-size:13px}}
`
  ),
];
