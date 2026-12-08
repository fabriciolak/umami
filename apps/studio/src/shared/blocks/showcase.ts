import { b } from './base';

// Vitrine (showcase) shelf: 21 taste-skill blueprints (MIT). No scripts: choices with radios + :has(),
// scroll effects with CSS scroll timelines (static fallback where unsupported).

const SR = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
const IMG = (label: string, cls = '', style = '') => `<img class="esb-ph${cls ? ' ' + cls : ''}" src="{{img:${label}}}" alt=""${style ? ` style="${style}"` : ''}>`;
const UI = 'font-family:system-ui,-apple-system,sans-serif';
const SEL = (root: string, group: string, n: number, target: string, rule: string) =>
  Array.from({ length: n }, (_, i) => `${root}:has(${group} label:nth-of-type(${i + 1}) input:checked) ${target}:nth-of-type(${i + 1}){${rule}}`).join('\n');

export const SHOWCASE = [
  b(
    'show-two-words',
    'showcase',
    'Duas palavras gigantes comparadas',
    'showcase-two-giant-words-compared',
    `
<div class="stw-top"><h2 class="esb-d">Antes e depois</h2><p>Um parágrafo curto sobre a comparação: o que mudou entre um e outro e por que isso importa para quem vai usar.</p></div>
<div class="stw-row"><figure><figcaption>Antes</figcaption><p class="esb-d">3h</p></figure><figure><figcaption>Depois</figcaption><p class="esb-d">8m</p></figure></div>`,
    `
.esb-show-two-words{height:min(100svh,900px);padding-top:64px}
.esb-show-two-words .stw-top{display:grid;grid-template-columns:6fr 6fr}
.esb-show-two-words h2{font-size:clamp(28px,2.6vw,36px)}
.esb-show-two-words .stw-top p{font-size:17px;max-width:44ch}
.esb-show-two-words .stw-row{display:grid;grid-template-columns:1fr 1fr;margin-top:12vh}
.esb-show-two-words figure{margin:0}
.esb-show-two-words figcaption{font-size:16px;margin-bottom:8px}
.esb-show-two-words figure p{font-size:clamp(180px,34vw,520px);line-height:.8;font-weight:800;letter-spacing:-.06em}
.esb-show-two-words figure:last-child p{font-weight:200}
@media (max-width:640px){.esb-show-two-words{height:auto;padding:48px 0 0}.esb-show-two-words .stw-top{display:block;padding:0 20px}.esb-show-two-words .stw-top p{margin-top:12px}.esb-show-two-words .stw-row{display:block;margin:32px 0 0}.esb-show-two-words figure{height:38svh;overflow:hidden;padding:16px 20px 0}.esb-show-two-words figure:last-child{background:var(--esb-ink);color:var(--esb-bg)}.esb-show-two-words figure p{font-size:62vw}}
`
  ),

  b(
    'show-two-objects',
    'showcase',
    'Dois objetos em dois campos',
    'showcase-two-objects-two-fields',
    `
${[1, 2]
  .map(
    (i) => `<div class="sto-p">${i === 1 ? '<h2 class="esb-d">Escolha o seu</h2>' : ''}${IMG('objeto ' + i + ' em fundo branco')}<div class="sto-foot"><p><b>Modelo ${i === 1 ? 'Clássico' : 'Compacto'}</b><span>R$ ${i === 1 ? '349' : '279'}</span></p><div><a class="sto-a sto-ink" href="#comprar">Comprar</a><a class="sto-a" href="#detalhes">Detalhes</a></div></div></div>`
  )
  .join('')}`,
    `
.esb-show-two-objects{padding:0;display:grid;grid-template-columns:1fr 1fr}
.esb-show-two-objects .sto-p{position:relative;height:92svh;min-height:560px;overflow:hidden;background:var(--esb-tone)}
.esb-show-two-objects .sto-p:nth-child(2){background:var(--esb-accent-soft)}
.esb-show-two-objects h2{position:absolute;z-index:1;top:28px;left:28px;font-size:clamp(28px,2.8vw,40px)}
.esb-show-two-objects .sto-p img{position:absolute;left:50%;top:-30%;width:140%;height:auto;aspect-ratio:1;translate:-50% 0;mix-blend-mode:multiply}
.esb-show-two-objects .sto-foot{position:absolute;left:28px;right:28px;bottom:28px;display:flex;justify-content:space-between;align-items:flex-end;gap:16px}
.esb-show-two-objects .sto-foot p{display:grid}
.esb-show-two-objects .sto-foot b{font-size:20px;font-weight:500}
.esb-show-two-objects .sto-foot span{font-size:17px}
.esb-show-two-objects .sto-foot div{display:flex;gap:8px}
.esb-show-two-objects .sto-a{display:flex;align-items:center;height:44px;padding:0 18px;background:var(--esb-bg);color:var(--esb-ink);font-size:15px;font-weight:600;text-decoration:none}
.esb-show-two-objects .sto-ink{background:var(--esb-ink);color:var(--esb-bg)}
@media (max-width:640px){.esb-show-two-objects{grid-template-columns:1fr}.esb-show-two-objects .sto-p{height:78svh}.esb-show-two-objects h2{font-size:26px}.esb-show-two-objects .sto-p img{width:150%;left:40%}.esb-show-two-objects .sto-foot{flex-direction:column;align-items:stretch}.esb-show-two-objects .sto-foot div>*{flex:1;justify-content:center}}
`
  ),

  b(
    'show-object-type',
    'showcase',
    'Objeto na frente das letras',
    'showcase-object-in-front-of-type',
    `
<div class="sot-type esb-d"><p class="sot-a">Leve</p><h2>Firme</h2><p class="sot-b">Bonito</p><p class="sot-b">Seu</p></div>
${IMG('objeto recortado', 'sot-obj')}
<div class="sot-facts"><p>Um parágrafo com os fatos: material, tamanho e de onde vem. Sem adjetivo vazio.</p><p>Outro parágrafo: como usar, quanto dura e o que vem na caixa.</p></div>`,
    `
.esb-show-object-type{padding-block:clamp(64px,10vh,120px)}
.esb-show-object-type .sot-type{font-size:clamp(72px,9vw,150px);line-height:.88;font-weight:800;letter-spacing:-.04em;text-transform:uppercase;white-space:nowrap}
.esb-show-object-type .sot-type h2{font:inherit;letter-spacing:inherit}
.esb-show-object-type .sot-a{color:color-mix(in srgb,var(--esb-ink) 45%,var(--esb-bg))}
.esb-show-object-type .sot-b{color:color-mix(in srgb,var(--esb-ink) 18%,var(--esb-bg))}
.esb-show-object-type .sot-obj{position:absolute;z-index:1;right:6vw;top:6vh;width:43vw;aspect-ratio:1;height:auto;rotate:-5deg;mix-blend-mode:multiply}
.esb-show-object-type .sot-facts{position:relative;z-index:2;display:grid;gap:16px;width:41.6%;margin:56px 0 0 auto;font-size:20px}
@media (max-width:640px){.esb-show-object-type .sot-type{font-size:15vw}.esb-show-object-type .sot-obj{right:-12vw;top:calc(15vw * .88 * 2 + 48px);width:78vw}.esb-show-object-type .sot-facts{width:auto;margin-top:40vw;font-size:17px}}
`
  ),

  b(
    'show-band',
    'showcase',
    'Faixa de fotos de larguras diferentes',
    'showcase-band-of-unequal-panels',
    `
<h2 class="sbd-h esb-d">Um passeio pelo espaço</h2>
<div class="sbd-band">${[5, 2, 3, 2].map((g, i) => `<div class="sbd-p" style="--g:${g}">${IMG('vista ' + (i + 1))}${i === 0 ? '<p class="sbd-t esb-d">Sala principal,<br>vista do jardim</p>' : ''}</div>`).join('')}</div>
<p class="sbd-cap">Uma legenda curta sobre o lugar e quando as fotos foram feitas.</p>`,
    `
.esb-show-band{padding:clamp(64px,10vh,120px) 0}
.esb-show-band .sbd-h{margin:0 0 64px 16.6%;font-size:clamp(32px,3vw,44px)}
.esb-show-band .sbd-band{display:flex;height:68svh}
.esb-show-band .sbd-p{position:relative;flex:var(--g) 1 0;min-width:0;transition:flex-grow .5s cubic-bezier(.22,1,.36,1)}
.esb-show-band .sbd-p:hover{flex-grow:6}
.esb-show-band .sbd-p img{border-radius:0}
.esb-show-band .sbd-t{position:absolute;top:0;left:0;padding:24px 48px 48px 24px;font-size:28px;line-height:1.1;color:#f4f1ea;background:radial-gradient(at top left,rgba(0,0,0,.45),transparent 70%)}
.esb-show-band .sbd-cap{margin:16px clamp(20px,4vw,48px) 0;font-size:16px}
@media (max-width:640px){.esb-show-band .sbd-h{margin:0 20px 32px;font-size:28px}.esb-show-band .sbd-band{display:grid;grid-template-columns:repeat(100,1fr);grid-auto-rows:42svh;height:auto}.esb-show-band .sbd-p:nth-child(1),.esb-show-band .sbd-p:nth-child(4){grid-column:span 64}.esb-show-band .sbd-p:nth-child(2),.esb-show-band .sbd-p:nth-child(3){grid-column:span 36}.esb-show-band .sbd-p{transition:none}.esb-show-band .sbd-p:hover{flex-grow:var(--g)}.esb-show-band .sbd-t{font-size:22px}}
`
  ),

  b(
    'show-closeup-card',
    'showcase',
    'Foto de perto e cartão numa coluna',
    'showcase-close-up-with-column-card',
    `
${IMG('detalhe bem de perto', 'scc-bg')}
<div class="scc-card"><h2 class="esb-d">Poltrona Baixa</h2><p>Linho cru · carvalho</p><p>R$ 3.480</p>${IMG('poltrona inteira', 'scc-whole')}<a href="#comprar">{{cta}}</a></div>`,
    `
.esb-show-closeup-card{height:100svh;min-height:640px;padding:0}
.esb-show-closeup-card .scc-bg{position:absolute;inset:0;border-radius:0}
.esb-show-closeup-card .scc-card{position:absolute;left:25%;top:50%;translate:0 -50%;width:22vw;min-width:260px;height:52svh;min-height:420px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:28px 20px 0;text-align:center;background:var(--esb-ink);color:var(--esb-bg);border-radius:4px;overflow:hidden}
.esb-show-closeup-card h2{font-size:clamp(26px,2.2vw,36px);line-height:1.05}
.esb-show-closeup-card .scc-card p{font-size:17px}
.esb-show-closeup-card .scc-whole{width:80%;aspect-ratio:3/2;height:auto;margin:auto 0 16px}
.esb-show-closeup-card .scc-card a{display:flex;align-items:center;justify-content:center;width:calc(100% + 40px);height:52px;background:var(--esb-accent);color:var(--esb-accent-ink);font-weight:600;text-decoration:none}
@media (max-width:640px){.esb-show-closeup-card .scc-card{left:0;right:0;top:auto;bottom:0;translate:none;width:auto;height:46svh;min-height:0;align-items:flex-start;text-align:left;padding:20px 20px 0;border-radius:0}.esb-show-closeup-card .scc-whole{position:absolute;right:20px;top:20px;width:96px;margin:0}.esb-show-closeup-card .scc-card a{margin:auto -20px 0}}
`
  ),

  b(
    'show-live-demo',
    'showcase',
    'Demonstração com controles de verdade',
    'showcase-live-demo-with-controls',
    `
<div class="sld2-col">
  <h2 class="esb-d">Teste aqui mesmo</h2><p class="sld2-s">Mexa nos controles e veja o cartão mudar na hora.</p>
  <div class="sld2-panel" data-ui>
    <div class="sld2-demo"><div class="sld2-card"><p class="sld2-tag">Convite</p><p class="sld2-title">Aniversário da Ana</p><p class="sld2-when">Sábado, 14h · Rua Exemplo, 123</p><span class="sld2-btn">Confirmar presença</span></div></div>
    <div class="sld2-ctl">
      <label class="sld2-row"><span>Modo escuro</span><input type="checkbox" role="switch"><i></i></label>
      <label class="sld2-row"><span>Cantos redondos</span><input type="checkbox" role="switch" checked><i></i></label>
      <label class="sld2-row"><span>Texto grande</span><input type="checkbox" role="switch"><i></i></label>
      <label class="sld2-row"><span>Mostrar botão</span><input type="checkbox" role="switch" checked><i></i></label>
      <label class="sld2-row"><span>Mostrar endereço</span><input type="checkbox" role="switch" checked><i></i></label>
      <label class="sld2-row"><span>Sombra</span><input type="checkbox" role="switch" checked><i></i></label>
      <a class="sld2-link" href="#comecar">Ver todas as opções</a>
    </div>
  </div>
  <p class="sld2-start">Para começar, crie uma conta grátis em dois minutos.</p>
</div>`,
    `
.esb-show-live-demo{padding-block:15vh}
.esb-show-live-demo .sld2-col{width:min(100%,740px);margin:0 auto}
.esb-show-live-demo h2{font-size:clamp(24px,2.2vw,32px)}
.esb-show-live-demo .sld2-s{font-size:16px;margin:6px 0 24px}
.esb-show-live-demo .sld2-panel{display:grid;grid-template-columns:62fr 38fr;height:640px;border-radius:12px;overflow:hidden;background:var(--esb-tone2);${UI}}
.esb-show-live-demo .sld2-demo{display:grid;place-items:center;padding:24px;background:var(--esb-tone)}
.esb-show-live-demo .sld2-card{width:100%;max-width:300px;display:grid;gap:8px;padding:24px;background:#fff;color:#1a1a1a;border-radius:16px;box-shadow:0 12px 30px rgba(0,0,0,.12);transition:all .2s}
.esb-show-live-demo .sld2-tag{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--esb-accent)}
.esb-show-live-demo .sld2-title{font-size:22px;font-weight:700;line-height:1.15}
.esb-show-live-demo .sld2-when{font-size:14px;color:#666}
.esb-show-live-demo .sld2-btn{margin-top:8px;display:grid;place-items:center;height:42px;border-radius:10px;background:var(--esb-accent);color:var(--esb-accent-ink);font-size:14px;font-weight:600}
.esb-show-live-demo .sld2-ctl{position:relative;padding:12px 16px}
.esb-show-live-demo .sld2-row{display:flex;justify-content:space-between;align-items:center;height:44px;font-size:14px;cursor:pointer}
.esb-show-live-demo .sld2-row input{${SR}}
.esb-show-live-demo .sld2-row i{position:relative;width:36px;height:22px;border-radius:99px;background:#bbb;transition:background .2s}
.esb-show-live-demo .sld2-row i::after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .2s}
.esb-show-live-demo .sld2-row:has(input:checked) i{background:var(--esb-ink)}
.esb-show-live-demo .sld2-row:has(input:checked) i::after{left:17px}
.esb-show-live-demo .sld2-row:has(input:focus-visible) i{outline:2px solid var(--esb-accent);outline-offset:2px}
.esb-show-live-demo .sld2-link{position:absolute;left:16px;bottom:16px;font-size:14px}
.esb-show-live-demo .sld2-panel:has(.sld2-row:nth-of-type(1) input:checked) .sld2-card{background:#1d1d1f;color:#f4f4f4}
.esb-show-live-demo .sld2-panel:has(.sld2-row:nth-of-type(2) input:not(:checked)) .sld2-card,.esb-show-live-demo .sld2-panel:has(.sld2-row:nth-of-type(2) input:not(:checked)) .sld2-btn{border-radius:0}
.esb-show-live-demo .sld2-panel:has(.sld2-row:nth-of-type(3) input:checked) .sld2-title{font-size:30px}
.esb-show-live-demo .sld2-panel:has(.sld2-row:nth-of-type(4) input:not(:checked)) .sld2-btn{display:none}
.esb-show-live-demo .sld2-panel:has(.sld2-row:nth-of-type(5) input:not(:checked)) .sld2-when{display:none}
.esb-show-live-demo .sld2-panel:has(.sld2-row:nth-of-type(6) input:not(:checked)) .sld2-card{box-shadow:none}
.esb-show-live-demo .sld2-start{margin-top:16px;font-size:15px;color:var(--esb-soft)}
@media (max-width:640px){.esb-show-live-demo .sld2-panel{grid-template-columns:1fr;height:auto}.esb-show-live-demo .sld2-demo{aspect-ratio:4/3}.esb-show-live-demo .sld2-row{height:52px}.esb-show-live-demo .sld2-row:nth-of-type(n+5){display:none}.esb-show-live-demo .sld2-link{position:static;display:block;padding:8px 0}}
`
  ),

  b(
    'show-three-distances',
    'showcase',
    'Uma foto vista de três distâncias',
    'showcase-one-frame-three-distances',
    `
<div class="s3d-wrap"><div class="s3d-stage">
  <h2 class="s3d-h esb-d"><span class="s3d-a">Feito à mão,</span><span class="s3d-b">ponto a ponto</span></h2>
  <div class="s3d-frame">${IMG('a peça inteira')}</div>
  <p class="s3d-cap">Uma legenda de até 28 caracteres por linha sobre o detalhe que aparece aqui.</p>
</div></div>`,
    `
.esb-show-three-distances{padding:0;overflow:clip}
.esb-show-three-distances .s3d-wrap{height:300svh;view-timeline:--s3d block}
.esb-show-three-distances .s3d-stage{position:sticky;top:0;height:100svh;display:grid;place-items:center;overflow:hidden}
.esb-show-three-distances .s3d-h{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:4svh 0;font-size:clamp(56px,8vw,130px);line-height:1;letter-spacing:-.04em;pointer-events:none}
.esb-show-three-distances .s3d-b{position:relative;z-index:2;margin-top:-.3em}
.esb-show-three-distances .s3d-frame{width:30vw;aspect-ratio:4/5;overflow:hidden}
.esb-show-three-distances .s3d-frame img{border-radius:0;transform-origin:62% 38%}
.esb-show-three-distances .s3d-cap{position:absolute;left:calc(50% + 15vw + 32px);top:calc(50% - 15vw * 1.25);max-width:28ch;font-size:17px}
@supports (animation-timeline:view()){
  .esb-show-three-distances .s3d-frame img{animation:esb-s3d linear both;animation-timeline:--s3d;animation-range:contain 0% contain 100%}
  .esb-show-three-distances .s3d-b{animation:esb-s3d-in linear both;animation-timeline:--s3d;animation-range:contain 25% contain 40%}
  .esb-show-three-distances .s3d-cap{animation:esb-s3d-in linear both;animation-timeline:--s3d;animation-range:contain 62% contain 75%}
}
@keyframes esb-s3d{0%,25%{transform:scale(1)}40%,58%{transform:scale(1.8);transform-origin:62% 38%}75%,100%{transform:scale(3.2);transform-origin:30% 72%}}
@keyframes esb-s3d-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.esb-show-three-distances .s3d-wrap{height:auto}.esb-show-three-distances .s3d-stage{position:relative}}
@media (max-width:640px){.esb-show-three-distances .s3d-frame{width:70vw}.esb-show-three-distances .s3d-h{font-size:13vw;padding:6svh 0}.esb-show-three-distances .s3d-cap{left:20px;right:20px;top:auto;bottom:2svh;max-width:none;text-align:center;font-size:16px}}
`
  ),

  b(
    'show-cut-image',
    'showcase',
    'Uma foto recortada em blocos',
    'showcase-one-image-across-tiles',
    `
<div class="sci-board" style="--img:url('{{img:foto com um assunto claro}}')">
  ${Array.from({ length: 24 }, (_, i) => {
    const c = i % 6;
    const r = Math.floor(i / 6);
    const special: Record<number, string> = {
      0: '<h2 class="esb-d">Feito no detalhe</h2>',
      9: '<p>Madeira de reflorestamento</p>',
      14: '<p>Montagem em 10 minutos</p>',
      19: '<p>Garantia de 5 anos</p>',
      23: '<a href="#comprar">{{cta}} →</a>',
    };
    return special[i] !== undefined
      ? `<div class="sci-t sci-c sci-c${i}">${special[i]}</div>`
      : `<div class="sci-t" style="--x:${c * 20}%;--y:${r * 33.333}%"><i></i></div>`;
  }).join('')}
</div>`,
    `
.esb-show-cut-image{padding:12px}
.esb-show-cut-image .sci-board{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.esb-show-cut-image .sci-t{position:relative;aspect-ratio:1;overflow:hidden;border-radius:min(var(--esb-radius),6px)}
.esb-show-cut-image .sci-t i{position:absolute;inset:0;background:var(--img) var(--x) var(--y)/600% 400% no-repeat;transition:transform .3s}
.esb-show-cut-image .sci-t:hover i{transform:scale(1.08)}
.esb-show-cut-image .sci-c{padding:16px;background:var(--esb-tone2);font-size:18px}
.esb-show-cut-image .sci-c0{background:var(--esb-ink);color:var(--esb-bg)}
.esb-show-cut-image .sci-c0 h2{font-size:2.6vw;line-height:1.05}
.esb-show-cut-image .sci-c14{background:var(--esb-accent-soft)}
.esb-show-cut-image .sci-c23{background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-show-cut-image .sci-c23 a{position:absolute;inset:0;display:flex;align-items:flex-end;padding:16px;font-weight:600;text-decoration:none}
@media (max-width:640px){.esb-show-cut-image{padding:6px}.esb-show-cut-image .sci-board{grid-template-columns:1fr 1fr;gap:6px}.esb-show-cut-image .sci-board::before{content:"";grid-column:1/-1;grid-row:2;aspect-ratio:4/5;background:var(--img) center/cover;border-radius:min(var(--esb-radius),6px)}.esb-show-cut-image .sci-t:not(.sci-c){display:none}.esb-show-cut-image .sci-c0{grid-column:1/-1;aspect-ratio:auto;min-height:120px}.esb-show-cut-image .sci-c0 h2{font-size:7vw}.esb-show-cut-image .sci-c{font-size:15px}}
`
  ),

  b(
    'show-frame-run',
    'showcase',
    'Sequência de fotos com uma em destaque',
    'showcase-frame-run-one-lifted',
    `
<div class="sfr-grid">
  <div class="sfr-side"><h2 class="esb-d">De todos os lados</h2><a class="esb-link" href="#detalhes">Ver ficha completa</a><p class="sfr-note">A costura dupla aparece no detalhe ao lado.</p></div>
  <div class="sfr-run">${[
      ['Inteira', '1,2 kg', '4/5'],
      ['Frente', 'algodão', '3/4'],
      ['Detalhe', 'costura dupla', '1/1'],
      ['Verso', 'bolso interno', '3/4'],
      ['Alça', 'couro', '2/3'],
      ['Fundo', 'reforçado', '1/1'],
    ]
      .map(([n, f, r], i) => `<figure class="${i === 2 ? 'sfr-lift' : ''}">${IMG('vista ' + (i + 1), '', `aspect-ratio:${r}`)}<figcaption><span>${n}</span><span>${f}</span></figcaption></figure>`)
      .join('')}</div>
</div>`,
    `
.esb-show-frame-run{padding:clamp(64px,10vh,120px) 0 clamp(64px,10vh,120px) clamp(20px,4vw,48px);overflow:clip}
.esb-show-frame-run .sfr-grid{display:grid;grid-template-columns:3fr 9fr;gap:24px;align-items:stretch}
.esb-show-frame-run .sfr-side{display:flex;flex-direction:column;gap:10px}
.esb-show-frame-run h2{font-size:clamp(24px,2vw,28px)}
.esb-show-frame-run .sfr-note{margin-top:auto;margin-bottom:calc(30vh + 40px);font-size:15px;color:var(--esb-soft);max-width:24ch}
.esb-show-frame-run .sfr-run{display:flex;align-items:flex-end;gap:6px;min-width:0}
.esb-show-frame-run figure{flex:none;margin:0}
.esb-show-frame-run figure img{height:30vh;width:auto;border-radius:0}
.esb-show-frame-run .sfr-lift img{height:66vh}
.esb-show-frame-run figcaption{display:flex;justify-content:space-between;gap:12px;padding-top:8px;font-size:15px}
.esb-show-frame-run figcaption span:last-child{color:var(--esb-soft)}
@media (max-width:760px){.esb-show-frame-run{padding-right:0}.esb-show-frame-run .sfr-grid{display:block}.esb-show-frame-run .sfr-note{margin:0}.esb-show-frame-run .sfr-run{display:flex;margin-top:24px;overflow-x:auto;scroll-snap-type:x mandatory;gap:4px}.esb-show-frame-run figure{scroll-snap-align:start}.esb-show-frame-run figure img{height:34vw}.esb-show-frame-run .sfr-lift{order:-1;width:calc(100vw - 20px)}.esb-show-frame-run .sfr-lift img{width:100%;height:auto}}
`
  ),

  b(
    'show-slips',
    'showcase',
    'Papéis saindo pela borda da foto',
    'showcase-output-slips-along-the-edge',
    `
${IMG('cena do produto em uso', 'ssl-bg')}
<div class="ssl-copy"><p><b>Recibo na hora:</b> cada venda sai com um papel bonito e claro, sem precisar digitar nada.</p><p>Funciona com qualquer impressora térmica comum e também por WhatsApp.</p></div>
<div class="ssl-row">${[34, 26, 44, 30, 38, 28]
  .map(
    (h, i) =>
      `<div class="ssl-s${i % 3 === 1 ? ' ssl-tilt' : ''}" style="height:${h}svh"><b>{{brand}} · #${1040 + i}</b><p>--------------------</p><p>1x Café coado .... 8,00</p><p>2x Pão de queijo . 12,00</p><p>1x Suco ......... 10,00</p><p>--------------------</p><p>Total .......... 30,00</p><p>Pix · 14:${String(10 + i * 7).padStart(2, '0')}</p></div>`
  )
  .join('')}</div>`,
    `
.esb-show-slips{height:96svh;min-height:640px;padding:0;overflow:hidden}
.esb-show-slips .ssl-bg{position:absolute;inset:0;border-radius:0}
.esb-show-slips .ssl-copy{position:absolute;left:18%;top:10svh;max-width:min(560px,60vw);display:grid;gap:12px;padding:24px;font-size:clamp(22px,2.2vw,32px);line-height:1.2;color:#f4f1ea;background:rgba(0,0,0,.35)}
.esb-show-slips .ssl-row{position:absolute;left:12px;right:12px;bottom:0;display:flex;align-items:flex-end;gap:12px}
.esb-show-slips .ssl-s{flex:1;min-width:0;padding:18px 16px;background:#f7f4ee;color:#1a1a1a;font-family:ui-monospace,Menlo,monospace;font-size:15px;line-height:1.45;white-space:nowrap;overflow:hidden;box-shadow:0 -4px 20px rgba(0,0,0,.15)}
.esb-show-slips .ssl-tilt{rotate:1.5deg;transform-origin:bottom}
.esb-show-slips .ssl-s b{display:block;margin-bottom:4px}
@media (max-width:640px){.esb-show-slips{height:100svh}.esb-show-slips .ssl-copy{left:16px;right:16px;max-width:none;font-size:22px}.esb-show-slips .ssl-row{left:0;right:0;overflow-x:auto;padding:0 12px}.esb-show-slips .ssl-s{flex:none;width:30vw;min-width:190px;font-size:14px}}
`
  ),

  b(
    'show-disc',
    'showcase',
    'Objeto sobre um disco colorido',
    'showcase-object-on-a-disc',
    `
<div class="sdc-wrap">
  <div class="sdc-stage"><i class="sdc-disc"></i>${[1, 2, 3, 4].map((i) => IMG('sabor ' + i + ' recortado', 'sdc-obj')).join('')}<p class="sdc-fact">${['Notas de caramelo', 'Cítrico e leve', 'Encorpado', 'Floral'].map((f) => `<span>${f}</span>`).join('')}</p></div>
  <div class="sdc-list" role="radiogroup" aria-label="Sabores"><h2 class="esb-d esb-soft">Nossos cafés</h2>${['Serra', 'Mantiqueira', 'Cerrado', 'Sul de Minas'].map((n, i) => `<label class="esb-d"><input type="radio" name="sdc-{{uid}}"${i === 0 ? ' checked' : ''}>${n}</label>`).join('')}</div>
</div>`,
    `
.esb-show-disc{min-height:100svh;padding-block:48px}
.esb-show-disc .sdc-wrap{position:relative;min-height:calc(100svh - 96px)}
.esb-show-disc .sdc-stage{position:absolute;left:58%;top:50%;width:64vh;height:64vh;translate:-50% -50%}
.esb-show-disc .sdc-disc{position:absolute;inset:0;border-radius:50%;background:var(--esb-accent);transition:background .3s}
.esb-show-disc .sdc-obj{position:absolute;left:50%;bottom:6%;width:auto;height:78%;aspect-ratio:3/4;translate:-50% 0;margin-top:-10%;opacity:0;transition:opacity .3s;mix-blend-mode:multiply}
.esb-show-disc .sdc-fact{position:absolute;left:100%;top:50%;margin-left:24px;display:grid;width:20ch;font-size:17px}
.esb-show-disc .sdc-fact span{grid-area:1/1;opacity:0;transition:opacity .3s}
.esb-show-disc .sdc-list{position:absolute;left:0;bottom:calc(50% - 32vh);display:grid;font-size:clamp(28px,2.9vw,44px);line-height:1.15}
.esb-show-disc .sdc-list h2{font:inherit;color:var(--esb-soft)}
.esb-show-disc .sdc-list label{position:relative;cursor:pointer;color:color-mix(in srgb,var(--esb-ink) 25%,var(--esb-bg));transition:color .2s}
.esb-show-disc .sdc-list input{${SR}}
.esb-show-disc .sdc-list label:has(input:checked){color:var(--esb-ink)}
.esb-show-disc .sdc-list label:has(input:focus-visible){outline:2px solid var(--esb-accent);outline-offset:2px}
${SEL('.esb-show-disc .sdc-wrap', '.sdc-list', 4, '.sdc-obj', 'opacity:1')}
${SEL('.esb-show-disc .sdc-wrap', '.sdc-list', 4, '.sdc-fact span', 'opacity:1')}
.esb-show-disc .sdc-wrap:has(.sdc-list label:nth-of-type(2) input:checked) .sdc-disc{background:var(--esb-deep)}
.esb-show-disc .sdc-wrap:has(.sdc-list label:nth-of-type(3) input:checked) .sdc-disc{background:var(--esb-tone2)}
.esb-show-disc .sdc-wrap:has(.sdc-list label:nth-of-type(4) input:checked) .sdc-disc{background:var(--esb-accent-soft)}
@media (max-width:760px){.esb-show-disc .sdc-wrap{display:flex;flex-direction:column;gap:24px;min-height:0}.esb-show-disc .sdc-stage{position:relative;left:auto;top:auto;translate:none;width:86vw;height:86vw;align-self:center}.esb-show-disc .sdc-fact{left:0;top:calc(100% + 64px);margin:0;width:auto;font-size:16px}.esb-show-disc .sdc-wrap{padding-bottom:40px}.esb-show-disc .sdc-list{position:static;display:flex;gap:24px;overflow-x:auto;white-space:nowrap;font-size:26px}}
`
  ),

  b(
    'show-square-plate',
    'showcase',
    'Foto quadrada e texto enxuto',
    'showcase-square-plate-spare-text',
    `
<div class="ssp-grid">
  <div class="ssp-ph">${IMG('capa quadrada')}<i class="ssp-ring"></i><i class="ssp-dot"></i></div>
  <div class="ssp-side">
    <div class="ssp-tabs" role="radiogroup" aria-label="Edição">${['Edição 2025', 'Edição 2024', 'Especial'].map((t, i) => `<label><input type="radio" name="ssp-{{uid}}"${i === 0 ? ' checked' : ''}>${t}</label>`).join('')}</div>
    <div><h2 class="esb-d">Disco de verão</h2><p class="ssp-d">Uma descrição de até 34 caracteres por linha: o que tem dentro, quem fez e por que vale ouvir do começo ao fim.</p></div>
    <div class="ssp-act"><a class="ssp-a ssp-ink" href="#comprar">Comprar · R$ 189</a><a class="ssp-a" href="#ouvir">Ouvir trecho</a></div>
  </div>
</div>`,
    `
.esb-show-square-plate{padding:0;background:var(--esb-tone)}
.esb-show-square-plate .ssp-grid{display:grid;grid-template-columns:1fr 1fr;min-height:88svh}
.esb-show-square-plate .ssp-ph{position:relative;align-self:center;margin:40px;aspect-ratio:1}
.esb-show-square-plate .ssp-ph img{border-radius:0}
.esb-show-square-plate .ssp-ring{position:absolute;inset:7%;border:6px solid var(--esb-bg);border-radius:50%;opacity:.85}
.esb-show-square-plate .ssp-dot{position:absolute;left:50%;top:50%;width:14px;height:14px;translate:-50% -50%;border-radius:50%;background:var(--esb-bg)}
.esb-show-square-plate .ssp-side{display:flex;flex-direction:column;justify-content:space-between;padding:40px 40px 40px 0}
.esb-show-square-plate .ssp-tabs{display:flex;gap:24px;font-size:18px}
.esb-show-square-plate .ssp-tabs label{cursor:pointer;opacity:.4}
.esb-show-square-plate .ssp-tabs label:has(input:checked){opacity:1}
.esb-show-square-plate .ssp-tabs input{${SR}}
.esb-show-square-plate h2{font-size:clamp(30px,3vw,40px);font-weight:700}
.esb-show-square-plate .ssp-d{margin-top:48px;max-width:34ch;font-size:17px}
.esb-show-square-plate .ssp-act{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.esb-show-square-plate .ssp-a{display:flex;align-items:center;height:72px;padding:0 20px;background:var(--esb-tone2);color:var(--esb-ink);font-weight:600;text-decoration:none}
.esb-show-square-plate .ssp-ink{background:var(--esb-ink);color:var(--esb-bg)}
@media (max-width:640px){.esb-show-square-plate .ssp-grid{grid-template-columns:1fr}.esb-show-square-plate .ssp-ph{margin:16px}.esb-show-square-plate .ssp-side{gap:28px;padding:8px 16px 32px}.esb-show-square-plate .ssp-tabs{font-size:17px;gap:16px}.esb-show-square-plate h2{font-size:28px}.esb-show-square-plate .ssp-d{margin-top:16px}.esb-show-square-plate .ssp-act{grid-template-columns:1fr}.esb-show-square-plate .ssp-a{height:60px}}
`
  ),

  b(
    'show-big-control',
    'showcase',
    'Um controle do produto em tamanho cartaz',
    'showcase-one-control-blown-up',
    `
<label class="sbc-field">
  <div class="sbc-copy"><h2 class="esb-d">Modo <span class="sbc-off">trabalho</span><span class="sbc-on">descanso</span></h2><p>Um toque e as notificações param até amanhã de manhã.</p></div>
  <input type="checkbox" role="switch" aria-label="Modo descanso">
  <span class="sbc-ctl" data-ui><span class="sbc-lab">Descanso</span><i></i></span>
</label>`,
    `
.esb-show-big-control{padding:0}
.esb-show-big-control .sbc-field{position:relative;display:block;height:92svh;min-height:560px;overflow:hidden;padding:48px clamp(20px,4vw,48px);background:var(--esb-accent);color:var(--esb-accent-ink);cursor:pointer;transition:background .3s}
.esb-show-big-control h2{font-size:clamp(28px,2.6vw,40px)}
.esb-show-big-control .sbc-on{display:none}
.esb-show-big-control .sbc-copy p{margin-top:8px;font-size:17px;max-width:36ch}
.esb-show-big-control input{${SR}}
.esb-show-big-control .sbc-ctl{position:absolute;right:-3vw;bottom:-4vh;display:flex;align-items:center;gap:.5em;font-size:23vh;${UI};font-weight:600}
.esb-show-big-control .sbc-lab{font-size:.4em}
.esb-show-big-control .sbc-ctl i{position:relative;width:1.9em;height:1.1em;border-radius:99em;background:rgba(0,0,0,.25);transition:background .3s}
.esb-show-big-control .sbc-ctl i::after{content:"";position:absolute;left:.1em;top:.1em;width:.9em;height:.9em;border-radius:50%;background:#fff;box-shadow:0 .04em .12em rgba(0,0,0,.25);transition:left .3s cubic-bezier(.22,1,.36,1)}
.esb-show-big-control .sbc-field:has(input:checked){background:var(--esb-deep);color:#fff}
.esb-show-big-control .sbc-field:has(input:checked) .sbc-ctl i{background:#34c759}
.esb-show-big-control .sbc-field:has(input:checked) .sbc-ctl i::after{left:.9em}
.esb-show-big-control .sbc-field:has(input:checked) .sbc-on{display:inline}
.esb-show-big-control .sbc-field:has(input:checked) .sbc-off{display:none}
.esb-show-big-control .sbc-field:has(input:focus-visible) .sbc-ctl i{outline:.03em solid currentColor;outline-offset:.04em}
@media (max-width:640px){.esb-show-big-control .sbc-field{height:86svh}.esb-show-big-control h2{font-size:26px}.esb-show-big-control .sbc-copy p{font-size:16px}.esb-show-big-control .sbc-ctl{left:20px;right:auto;bottom:6vh;font-size:30vw}.esb-show-big-control .sbc-lab{display:none}}
`
  ),

  b(
    'show-documents',
    'showcase',
    'Lista de documentos e a folha ao lado',
    'showcase-output-index-live-sheet',
    `
<div class="sdo-grid">
  <div class="sdo-names" role="radiogroup" aria-label="Documentos">${['Nota de serviço', 'Recibo', 'Relatório do mês', 'E-mail ao cliente'].map((n, i) => `<label class="esb-d"><input type="radio" name="sdo-{{uid}}"${i === 0 ? ' checked' : ''}>${n}</label>`).join('')}</div>
  <div class="sdo-stage">
    <div class="sdo-doc" data-ui style="width:560px"><p class="sdo-from"><b>{{brand}}</b><span>CNPJ 00.000.000/0001-00</span></p><h3>Nota de serviço nº 1042</h3><p class="sdo-meta">Cliente: Ana Souza · 12/03/2025</p><table><tr><td>Consultoria (4h)</td><td>R$ 480,00</td></tr><tr><td>Relatório</td><td>R$ 120,00</td></tr><tr><td>Deslocamento</td><td>R$ 40,00</td></tr><tr class="sdo-tot"><td>Total</td><td>R$ 640,00</td></tr></table></div>
    <div class="sdo-doc" data-ui style="width:300px"><p class="sdo-from"><b>{{brand}}</b></p><h3>Recibo</h3><p class="sdo-meta">12/03/2025 · 14:32</p><table><tr><td>Café</td><td>8,00</td></tr><tr><td>Pão de queijo</td><td>12,00</td></tr><tr class="sdo-tot"><td>Total</td><td>R$ 20,00</td></tr></table><p class="sdo-meta">Pago com Pix</p></div>
    <div class="sdo-doc" data-ui style="width:560px"><p class="sdo-from"><b>{{brand}}</b><span>Março 2025</span></p><h3>Relatório do mês</h3><table><tr><td>Atendimentos</td><td>124</td></tr><tr><td>Faturamento</td><td>R$ 18.600,00</td></tr><tr><td>Ticket médio</td><td>R$ 150,00</td></tr><tr><td>Faltas</td><td>3</td></tr></table><p class="sdo-meta">124 × R$ 150,00 = R$ 18.600,00</p></div>
    <div class="sdo-doc" data-ui style="width:440px"><p class="sdo-from"><b>Para: ana@exemplo.com</b><span>Assunto: Seu horário de amanhã</span></p><p>Oi, Ana! Passando para lembrar do seu horário amanhã às 10:30.</p><p>Se precisar remarcar, é só responder este e-mail.</p><p>Até lá,<br>{{brand}}</p></div>
  </div>
</div>`,
    `
.esb-show-documents{padding:clamp(64px,10vh,120px) 0 0 clamp(20px,4vw,48px)}
.esb-show-documents .sdo-grid{display:grid;grid-template-columns:5fr 1fr 6fr;align-items:start}
.esb-show-documents .sdo-names{display:grid;font-size:clamp(32px,4vw,64px);line-height:1.1;letter-spacing:-.02em}
.esb-show-documents .sdo-names label{cursor:pointer;color:var(--esb-soft);transition:color .2s}
.esb-show-documents .sdo-names input{${SR}}
.esb-show-documents .sdo-names label:has(input:checked){color:var(--esb-ink)}
.esb-show-documents .sdo-names label:has(input:focus-visible){outline:2px solid var(--esb-accent);outline-offset:2px}
.esb-show-documents .sdo-stage{grid-column:3;position:relative;height:88svh;overflow:hidden;background:var(--esb-tone2)}
.esb-show-documents .sdo-doc{position:absolute;left:64px;top:72px;max-width:calc(100% - 64px);display:grid;gap:12px;padding:32px;background:#fff;color:#1a1a1a;box-shadow:0 10px 30px rgba(0,0,0,.12);${UI};font-size:14px;opacity:0;visibility:hidden;transition:opacity .2s}
.esb-show-documents .sdo-from{display:flex;justify-content:space-between;gap:12px;color:#666}
.esb-show-documents .sdo-from b{color:#1a1a1a}
.esb-show-documents .sdo-doc h3{font-size:22px}
.esb-show-documents .sdo-meta{color:#777;font-size:13px}
.esb-show-documents .sdo-doc table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.esb-show-documents .sdo-doc td{padding:8px 0;border-bottom:1px solid #eee}
.esb-show-documents .sdo-doc td:last-child{text-align:right}
.esb-show-documents .sdo-tot td{font-weight:700;border-bottom:0}
${SEL('.esb-show-documents .sdo-grid', '.sdo-names', 4, '.sdo-doc', 'opacity:1;visibility:visible')}
@media (max-width:760px){.esb-show-documents{padding-right:0}.esb-show-documents .sdo-grid{display:block}.esb-show-documents .sdo-names{display:flex;gap:20px;overflow-x:auto;white-space:nowrap;scroll-snap-type:x mandatory;font-size:22px;padding-bottom:16px}.esb-show-documents .sdo-names label{scroll-snap-align:start}.esb-show-documents .sdo-stage{height:70svh}.esb-show-documents .sdo-doc{left:16px;top:16px;max-width:none}}
`
  ),

  b(
    'show-three-states',
    'showcase',
    'A mesma linha em três estados',
    'showcase-one-row-three-states',
    `
<div class="s3s-grid">
  <h2 class="s3s-h esb-d">Um pedido, três momentos</h2>
  <p class="s3s-w">Chegou</p><div class="s3s-row" data-ui><i class="s3s-chk"></i><div><b>Pedido #1042 · Ana Souza</b><small>2 itens · R$ 86,00 · agora</small></div><span class="s3s-st">Novo</span></div>
  <p class="s3s-w">Em mãos</p><label class="s3s-row s3s-live" data-ui><input type="checkbox" aria-label="Marcar como entregue"><i class="s3s-chk"></i><div><b>Pedido #1042 · Ana Souza</b><small>2 itens · R$ 86,00 · há 12 min</small></div><span class="s3s-acts"><em>Imprimir</em><em>Chamar</em><em class="s3s-go">Entregar</em></span><span class="s3s-st s3s-done">Entregue</span></label>
  <p class="s3s-w">Pronto</p><div class="s3s-row s3s-fin" data-ui><i class="s3s-chk on"></i><div><b>Pedido #1042 · Ana Souza</b><small>2 itens · R$ 86,00 · entregue às 14:20</small></div><span class="s3s-st s3s-done">Entregue</span></div>
</div>`,
    `
.esb-show-three-states{padding-block:clamp(80px,14vh,150px)}
.esb-show-three-states .s3s-grid{display:grid;grid-template-columns:3fr 6fr 3fr;column-gap:24px;row-gap:56px;align-items:center}
.esb-show-three-states .s3s-h{grid-column:2;font-size:clamp(26px,2.4vw,32px);margin-bottom:40px}
.esb-show-three-states .s3s-w{grid-column:1;text-align:right;font-size:22px;color:var(--esb-soft)}
.esb-show-three-states .s3s-row{grid-column:2;width:640px;max-width:100%;display:flex;align-items:center;gap:14px;padding:14px 16px;border:1px solid #e3e3e3;border-radius:10px;background:#fff;color:#1a1a1a;${UI};font-size:14px}
.esb-show-three-states .s3s-row>div{flex:1;display:grid}
.esb-show-three-states .s3s-row small{color:#777}
.esb-show-three-states .s3s-chk{width:18px;height:18px;border-radius:5px;border:1.5px solid #bbb;flex:none}
.esb-show-three-states .s3s-chk.on{background:#2e8b57;border-color:#2e8b57}
.esb-show-three-states .s3s-st{padding:3px 10px;border-radius:99px;font-size:12px;font-weight:600;background:#eef0ff;color:#3a46a0}
.esb-show-three-states .s3s-done{background:#e6f4ea;color:#21613a}
.esb-show-three-states .s3s-fin{opacity:.7}
.esb-show-three-states .s3s-live{cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.08);border-color:#ccc}
.esb-show-three-states .s3s-live input{${SR}}
.esb-show-three-states .s3s-acts{display:flex;gap:6px}
.esb-show-three-states .s3s-acts em{font-style:normal;padding:6px 10px;border-radius:6px;border:1px solid #ddd;font-size:12px}
.esb-show-three-states .s3s-go{background:#1a1a1a;color:#fff;border-color:#1a1a1a!important}
.esb-show-three-states .s3s-live .s3s-done{display:none}
.esb-show-three-states .s3s-live:has(input:checked) .s3s-acts{display:none}
.esb-show-three-states .s3s-live:has(input:checked) .s3s-done{display:inline}
.esb-show-three-states .s3s-live:has(input:checked) .s3s-chk{background:#2e8b57;border-color:#2e8b57}
.esb-show-three-states .s3s-live:has(input:focus-visible){outline:2px solid var(--esb-accent);outline-offset:2px}
@media (max-width:760px){.esb-show-three-states .s3s-grid{display:flex;flex-direction:column;align-items:stretch;gap:10px}.esb-show-three-states .s3s-h{font-size:26px;margin-bottom:8px}.esb-show-three-states .s3s-w{text-align:left;font-size:17px;margin-top:38px}.esb-show-three-states .s3s-row{width:640px;max-width:none;overflow:hidden}}
`
  ),

  b(
    'show-try-it',
    'showcase',
    'Título que é um campo de busca',
    'showcase-headline-you-can-type',
    `
<div class="sti-f" data-ui>
  <h2 style="${SR}">Experimente a busca</h2>
  <div class="sti-in esb-d"><span>vestido azul até 200</span><span>tênis de corrida 40</span><span>presente para mãe</span></div>
  <div class="sti-out">${[
      ['Vestido midi azul-marinho', 'R$ 189', 'Vestido curto azul-céu', 'R$ 149', 'Vestido longo azul royal', 'R$ 199'],
      ['Tênis Leve Run, nº 40', 'R$ 329', 'Tênis Trilha Pro, nº 40', 'R$ 399', 'Tênis Básico, nº 40', 'R$ 219'],
      ['Kit café da manhã', 'R$ 129', 'Vela aromática', 'R$ 69', 'Manta de tricô', 'R$ 159'],
    ]
      .map((r) => `<ul>${[0, 2, 4].map((k) => `<li><i></i><span>${r[k]}</span><b>${r[k + 1]}</b></li>`).join('')}</ul>`)
      .join('')}</div>
  <div class="sti-ex" role="radiogroup" aria-label="Exemplos">${['vestido azul até 200', 'tênis de corrida 40', 'presente para mãe'].map((e, i) => `<label><input type="radio" name="sti-{{uid}}"${i === 0 ? ' checked' : ''}>${e}</label>`).join('')}</div>
</div>`,
    `
.esb-show-try-it{min-height:88svh;padding-block:12svh 48px}
.esb-show-try-it .sti-f{min-height:calc(88svh - 12svh - 48px);display:flex;flex-direction:column}
.esb-show-try-it .sti-in{display:grid;font-size:clamp(48px,8vw,132px);line-height:1;letter-spacing:-.04em;white-space:nowrap;overflow:hidden}
.esb-show-try-it .sti-in span{grid-area:1/1;opacity:0}
.esb-show-try-it .sti-in span::after{content:"";display:inline-block;width:.08em;height:.85em;margin-left:.04em;vertical-align:-.08em;background:var(--esb-accent);animation:esb-sti 1s steps(1) infinite}
@keyframes esb-sti{50%{opacity:0}}
.esb-show-try-it .sti-out{display:grid;margin-top:48px}
.esb-show-try-it .sti-out ul{grid-area:1/1;width:min(100%,560px);display:grid;gap:4px;padding:8px;border-radius:12px;background:#fff;color:#1a1a1a;box-shadow:0 10px 30px rgba(0,0,0,.08);${UI};font-size:15px;opacity:0;visibility:hidden;transition:opacity .2s}
.esb-show-try-it .sti-out li{display:grid;grid-template-columns:40px 1fr auto;align-items:center;gap:12px;padding:8px}
.esb-show-try-it .sti-out li i{width:40px;height:40px;border-radius:8px;background:#eee}
.esb-show-try-it .sti-ex{display:flex;gap:24px;margin-top:auto;padding-top:40px;font-size:17px}
.esb-show-try-it .sti-ex label{cursor:pointer;text-decoration:underline;text-underline-offset:4px;color:var(--esb-soft)}
.esb-show-try-it .sti-ex label:has(input:checked){color:var(--esb-ink)}
.esb-show-try-it .sti-ex input{${SR}}
${[1, 2, 3].map((n) => `.esb-show-try-it .sti-f:has(.sti-ex label:nth-child(${n}) input:checked) :is(.sti-in span:nth-child(${n}),.sti-out ul:nth-child(${n})){opacity:1;visibility:visible}`).join('\n')}
@media (max-width:640px){.esb-show-try-it .sti-in{font-size:11vw}.esb-show-try-it .sti-out{margin-top:28px}.esb-show-try-it .sti-ex{flex-wrap:wrap;gap:8px;margin-top:20px}.esb-show-try-it .sti-ex label{display:grid;place-items:center;min-height:44px;padding:0 14px;border-radius:8px;background:var(--esb-tone);text-decoration:none}}
`
  ),

  b(
    'show-in-out',
    'showcase',
    'Entrada de um lado, resultado do outro',
    'showcase-input-half-output-half',
    `
<div class="sio-l"><p class="sio-raw" contenteditable="true" spellcheck="false">ana souza 11 9 0000 0000 corte+escova sab 10h30 paga no pix</p><h2 class="sio-h1 esb-d">Você cola</h2></div>
<div class="sio-r"><div class="sio-card" data-ui><b>Ana Souza</b><dl><div><dt>Telefone</dt><dd>(11) 90000-0000</dd></div><div><dt>Serviço</dt><dd>Corte + escova</dd></div><div><dt>Quando</dt><dd>Sábado, 10:30</dd></div><div><dt>Pagamento</dt><dd>Pix</dd></div></dl><span>Agendado ✓</span></div><p class="sio-h2 esb-d" aria-hidden="true">a gente organiza</p></div>`,
    `
.esb-show-in-out{padding:0;display:grid;grid-template-columns:1fr 1fr}
.esb-show-in-out .sio-l,.esb-show-in-out .sio-r{position:relative;height:90svh;min-height:560px;padding:30svh 0 0 8.3vw}
.esb-show-in-out .sio-l{background:#151515;color:#f4f1ea}
.esb-show-in-out .sio-r{background:#faf8f4;color:#1a1a1a;padding-left:4vw}
.esb-show-in-out .sio-raw{max-width:34ch;font-family:ui-monospace,Menlo,monospace;font-size:clamp(18px,1.6vw,24px);line-height:1.4;outline:none;border-bottom:1px dashed rgba(255,255,255,.3)}
.esb-show-in-out .sio-card{width:min(480px,90%);display:grid;gap:12px;padding:24px;border-radius:12px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.1);${UI};font-size:14px}
.esb-show-in-out .sio-card b{font-size:20px}
.esb-show-in-out .sio-card dl div{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eee}
.esb-show-in-out .sio-card dt{color:#777}
.esb-show-in-out .sio-card dd{margin:0}
.esb-show-in-out .sio-card span{justify-self:start;padding:4px 10px;border-radius:99px;background:#e6f4ea;color:#21613a;font-weight:600;font-size:12px}
.esb-show-in-out .sio-h1,.esb-show-in-out .sio-h2{position:absolute;bottom:32px;font-size:clamp(40px,5vw,80px);line-height:1;letter-spacing:-.03em}
.esb-show-in-out .sio-h1{left:8.3vw}
.esb-show-in-out .sio-h2{right:32px}
@media (max-width:640px){.esb-show-in-out{grid-template-columns:1fr}.esb-show-in-out .sio-l,.esb-show-in-out .sio-r{height:62svh;min-height:420px;padding:48px 20px}.esb-show-in-out .sio-raw{font-size:18px}.esb-show-in-out .sio-h1,.esb-show-in-out .sio-h2{font-size:11vw}.esb-show-in-out .sio-h1{left:20px;bottom:16px}.esb-show-in-out .sio-h2{position:static;margin-bottom:24px;order:-1}.esb-show-in-out .sio-r{display:flex;flex-direction:column}}
`
  ),

  b(
    'show-board',
    'showcase',
    'Lista como painel de rodoviária',
    'showcase-rows-as-a-board',
    `
<div class="sbo-board" data-ui role="radiogroup" aria-label="Pedidos">${[
      ['Padaria do Bairro', '2 itens', '14:02', 'R$ 86', 'Entregue', 'ok'],
      ['Studio Norte', '1 item', '14:10', 'R$ 240', 'Entregue', 'ok'],
      ['Clínica Mar', '4 itens', '14:18', 'R$ 412', 'Em rota', 'go'],
      ['Café Prado', '3 itens', '14:25', 'R$ 129', 'Separando', 'wait'],
      ['Loja Terra', '1 item', '14:31', 'R$ 59', 'Separando', 'wait'],
      ['Escola Viva', '6 itens', '14:40', 'R$ 680', 'Novo', 'new'],
      ['Ateliê Rosa', '2 itens', '14:44', 'R$ 98', 'Novo', 'new'],
      ['Banco Ponte', '1 item', '14:52', 'R$ 35', 'Novo', 'new'],
    ]
      .map(
        ([n, a, t, v, s, c], i) =>
          `<label class="sbo-r"><input type="radio" name="sbo-{{uid}}"${i === 3 ? ' checked' : ''}><span class="sbo-n">${n}</span><span>${a}</span><span>${t}</span><span>${v}</span><span class="sbo-st sbo-${c}">${s}</span><p class="sbo-d">Saiu da cozinha às ${t} · motorista Bruno · previsão 15 min<br>Endereço: Rua Exemplo, 123 · pagamento ${v} no Pix</p></label>`
      )
      .join('')}</div>`,
    `
.esb-show-board{padding:0 12px;background:#121212;color:#f2f0ec;max-height:calc(8 * 76px - 40px);overflow:hidden}
.esb-show-board .sbo-board{display:grid;gap:4px;margin-top:-36px;${UI}}
.esb-show-board .sbo-r{display:grid;grid-template-columns:5fr 2fr 2fr 2fr 1.4fr;align-items:center;column-gap:12px;min-height:72px;padding:0 20px;background:#1e1e1e;font-size:clamp(18px,2vw,28px);font-variant-numeric:tabular-nums;cursor:pointer;transition:min-height .3s}
.esb-show-board .sbo-r input{${SR}}
.esb-show-board .sbo-st{justify-self:end;padding:4px 10px;font-size:.6em;font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.esb-show-board .sbo-ok{background:#2e8b57}.esb-show-board .sbo-go{background:#2f6fd6}.esb-show-board .sbo-wait{background:#c98a1b}.esb-show-board .sbo-new{background:#555}
.esb-show-board .sbo-d{grid-column:1/-1;display:none;font-size:17px;line-height:1.5}
.esb-show-board .sbo-r:has(input:checked){min-height:216px;align-content:center;background:var(--esb-accent);color:var(--esb-accent-ink)}
.esb-show-board .sbo-r:has(input:checked) .sbo-n{font-size:1.3em;font-weight:700}
.esb-show-board .sbo-r:has(input:checked) .sbo-d{display:block;margin-top:12px}
.esb-show-board .sbo-r:has(input:focus-visible){outline:2px solid #fff;outline-offset:-4px}
@media (max-width:640px){.esb-show-board{padding:0 8px;max-height:calc(6 * 68px + 140px)}.esb-show-board .sbo-r{grid-template-columns:1fr auto;min-height:64px;font-size:20px;padding:0 14px}.esb-show-board .sbo-r>span:nth-child(3),.esb-show-board .sbo-r>span:nth-child(4),.esb-show-board .sbo-r>span:nth-child(5){display:none}.esb-show-board .sbo-r:has(input:checked){min-height:200px}.esb-show-board .sbo-d{font-size:16px}}
`
  ),

  b(
    'show-lit-panels',
    'showcase',
    'Painéis do app numa fileira, um aceso',
    'showcase-lit-panel-drag-row',
    `
<div class="slp-row">${[
      ['Agenda', 'Todos os horários num lugar só. Arraste para remarcar.', '<p><b>09:00</b> Ana Souza</p><p><b>10:30</b> Bruno Lima</p><p><b>14:00</b> Carla Dias</p>'],
      ['Cobrança', 'Pix, cartão ou boleto, com recibo automático.', '<p>Total</p><p class="big">R$ 180,00</p><p class="btn">Cobrar no Pix</p>'],
      ['Mensagens', 'Lembretes e respostas no WhatsApp, sem digitar.', '<p class="msg">Oi, Ana! Seu horário é amanhã às 10:30.</p><p class="msg me">Combinado, obrigada!</p>'],
      ['Relatórios', 'O mês inteiro num gráfico que dá para entender.', '<div class="bars"><i style="height:40%"></i><i style="height:65%"></i><i style="height:50%"></i><i style="height:85%"></i><i style="height:72%"></i></div>'],
      ['Equipe', 'Cada pessoa vê só o que precisa.', '<p>Ana · Recepção</p><p>Bruno · Atendimento</p><p>Carla · Financeiro</p>'],
    ]
      .map(([n, d, ui]) => `<article class="slp-p"><div class="slp-ui" data-ui><b>${n}</b>${ui}</div><div class="slp-txt"><h3>${n}</h3><p>${d}</p></div></article>`)
      .join('')}</div>`,
    `
.esb-show-lit-panels{padding:0;background:#111;color:#f2f0ec;height:96svh;min-height:600px;display:grid;align-items:center}
.esb-show-lit-panels .slp-row{display:flex;gap:26vw;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 calc(50vw - 190px);scrollbar-width:none;align-items:center}
.esb-show-lit-panels .slp-row::-webkit-scrollbar{display:none}
.esb-show-lit-panels .slp-p{position:relative;flex:none;scroll-snap-align:center;animation:esb-slp linear both;animation-timeline:view(inline)}
.esb-show-lit-panels .slp-ui{width:380px;display:grid;gap:10px;padding:20px;border-radius:14px;background:#fff;color:#1a1a1a;${UI};font-size:14px}
.esb-show-lit-panels .slp-ui>b{font-size:16px}
.esb-show-lit-panels .slp-ui .big{font-size:30px;font-weight:700}
.esb-show-lit-panels .slp-ui .btn{display:grid;place-items:center;height:40px;border-radius:8px;background:#1a1a1a;color:#fff;font-weight:600}
.esb-show-lit-panels .slp-ui .msg{justify-self:start;max-width:80%;padding:8px 12px;border-radius:12px;background:#f0f0f0}
.esb-show-lit-panels .slp-ui .me{justify-self:end;background:#dcf8c6}
.esb-show-lit-panels .slp-ui .bars{display:flex;align-items:flex-end;gap:8px;height:120px}
.esb-show-lit-panels .slp-ui .bars i{flex:1;background:var(--esb-accent);border-radius:4px 4px 0 0}
.esb-show-lit-panels .slp-txt{position:absolute;left:calc(100% + 40px);top:0;width:24ch;opacity:0;transition:opacity .3s}
.esb-show-lit-panels .slp-txt h3{font-size:24px;font-weight:300}
.esb-show-lit-panels .slp-txt p{margin-top:8px;font-size:16px;opacity:.75}
@keyframes esb-slp{0%,30%{opacity:.22}45%,55%{opacity:1}70%,100%{opacity:.22}}
@supports not (animation-timeline:view()){.esb-show-lit-panels .slp-p{opacity:.22}.esb-show-lit-panels .slp-p:first-child{opacity:1}}
.esb-show-lit-panels .slp-p:first-child .slp-txt{opacity:1}
@supports (animation-timeline:view()){.esb-show-lit-panels .slp-txt{animation:esb-slp-t linear both;animation-timeline:view(inline)}.esb-show-lit-panels .slp-p:first-child .slp-txt{opacity:0}}
@keyframes esb-slp-t{0%,42%{opacity:0}48%,52%{opacity:1}58%,100%{opacity:0}}
@media (max-width:640px){.esb-show-lit-panels{height:auto;min-height:62svh;padding:40px 0}.esb-show-lit-panels .slp-row{gap:7vw;padding:0 7vw}.esb-show-lit-panels .slp-ui{width:86vw}.esb-show-lit-panels .slp-txt{position:static;width:auto;margin-top:20px}}
`
  ),

  b(
    'show-cards-cross',
    'showcase',
    'Cartões passando sobre uma foto parada',
    'showcase-cards-cross-a-held-photograph',
    `
<div class="scx-wrap"><div class="scx-stage">
  ${IMG('paisagem ou textura do lugar', 'scx-bg')}
  <h2 class="scx-h esb-d">O roteiro</h2>
  <div class="scx-track">${['Chegada|Café da manhã na varanda, com vista para o vale.', 'A trilha|Duas horas de caminhada leve até a cachoeira.', 'O almoço|Comida da fazenda, feita no fogão a lenha.', 'O mirante|Pôr do sol do ponto mais alto da região.', 'A volta|Jantar e fogueira antes de dormir.']
    .map((s, i) => {
      const [n, d] = s.split('|');
      return `<article class="scx-c" style="--t:${['var(--esb-deep)', '#6b5a43', '#4f5b4a', '#7a4e3c', '#5a5450'][i]}">${IMG('parada ' + (i + 1))}<div><h3 class="esb-d">${n}</h3><p>${d}</p></div></article>`;
    })
    .join('')}</div>
</div></div>`,
    `
.esb-show-cards-cross{padding:0;overflow:clip}
.esb-show-cards-cross .scx-wrap{height:350svh;view-timeline:--scx block}
.esb-show-cards-cross .scx-stage{position:sticky;top:0;height:100svh;overflow:hidden}
.esb-show-cards-cross .scx-bg{position:absolute;inset:0;filter:brightness(.6);border-radius:0}
.esb-show-cards-cross .scx-h{position:absolute;z-index:1;top:48px;left:clamp(20px,4vw,48px);font-size:clamp(40px,4.4vw,68px);color:#f4f1ea}
.esb-show-cards-cross .scx-track{position:absolute;top:50%;left:0;display:flex;gap:40px;padding-left:calc(100vw - 300px);translate:0 -50%}
.esb-show-cards-cross .scx-c{flex:none;width:720px;height:560px;display:grid;grid-template-rows:68fr 32fr;color:#f4f1ea}
.esb-show-cards-cross .scx-c img{border-radius:0}
.esb-show-cards-cross .scx-c>div{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;padding:28px;background:var(--t)}
.esb-show-cards-cross .scx-c h3{font-size:clamp(32px,3vw,48px);line-height:1}
.esb-show-cards-cross .scx-c p{max-width:28ch;text-align:right;font-size:16px}
@supports (animation-timeline:view()){.esb-show-cards-cross .scx-track{animation:esb-scx linear both;animation-timeline:--scx;animation-range:contain 0% contain 100%}.esb-show-cards-cross .scx-h{animation:esb-scx-h linear both;animation-timeline:--scx;animation-range:contain 0% contain 15%}}
@keyframes esb-scx{from{transform:translateX(0)}to{transform:translateX(calc(-100% + 100vw - 40px))}}
@keyframes esb-scx-h{to{transform:translateX(-120%);opacity:0}}
@supports not (animation-timeline:view()){.esb-show-cards-cross .scx-wrap{height:auto}.esb-show-cards-cross .scx-stage{position:relative;height:auto;padding:140px 0 60px}.esb-show-cards-cross .scx-track{position:relative;top:auto;translate:none;padding:0 clamp(20px,4vw,48px);overflow-x:auto}}
@media (max-width:760px){.esb-show-cards-cross .scx-wrap{height:auto}.esb-show-cards-cross .scx-stage{position:relative;height:auto;padding-bottom:40px}.esb-show-cards-cross .scx-bg{position:relative;inset:auto;aspect-ratio:4/5;height:auto}.esb-show-cards-cross .scx-h{font-size:9vw;top:24px}.esb-show-cards-cross .scx-track{position:static;translate:none;flex-direction:column;gap:24px;padding:24px 16px 0;animation:none!important}.esb-show-cards-cross .scx-c{width:auto;height:auto;grid-template-rows:auto 140px}.esb-show-cards-cross .scx-c img{aspect-ratio:4/3;height:auto}.esb-show-cards-cross .scx-c h3{font-size:26px}.esb-show-cards-cross .scx-c>div{flex-direction:column;align-items:flex-start;padding:20px}.esb-show-cards-cross .scx-c p{text-align:left}}
`
  ),

  b(
    'show-chapters',
    'showcase',
    'Capítulos, cada um na cor da própria foto',
    'showcase-portrait-on-its-own-ground',
    `
${[
  ['A casa', '#3b2a20', 'Uma frase sobre este capítulo, de até 32 caracteres por linha.'],
  ['O jardim', '#2c3a2e', 'Uma frase sobre este capítulo, de até 32 caracteres por linha.'],
  ['A cozinha', '#3a3433', 'Uma frase sobre este capítulo, de até 32 caracteres por linha.'],
]
  .map(
    ([t, c, s], i) =>
      `<div class="sch-f" style="--bg:${c}"><div class="sch-in">${i === 0 ? `<h2 class="sch-t esb-d">${t}</h2>` : `<h3 class="sch-t esb-d">${t}</h3>`}${IMG('retrato 3:4 · ' + t.toLowerCase(), 'sch-ph')}<p class="sch-s">${s}</p><a class="sch-l" href="#">Ver ${t.toLowerCase()} →</a></div></div>`
  )
  .join('')}`,
    `
.esb-show-chapters{padding:0;overflow:clip;color:#f2ede4}
.esb-show-chapters .sch-f{height:100svh;min-height:760px;view-timeline:--sch block}
.esb-show-chapters .sch-in{position:relative;height:100%;background:var(--bg)}
.esb-show-chapters .sch-t{position:absolute;top:32px;left:32px;font-size:clamp(28px,2.4vw,36px)}
.esb-show-chapters .sch-ph{position:absolute;left:50%;top:112px;width:auto;height:75%;aspect-ratio:3/4;translate:-50% 0;border-radius:0}
.esb-show-chapters .sch-s{position:absolute;left:32px;bottom:32px;max-width:32ch;font-size:17px}
.esb-show-chapters .sch-l{position:absolute;right:32px;bottom:32px;font-size:17px;text-decoration:none}
@supports (animation-timeline:view()){.esb-show-chapters .sch-in{animation:esb-sch-in ease-out both;animation-timeline:--sch;animation-range:entry 0% entry 90%}.esb-show-chapters .sch-ph{animation:esb-sch-ph ease-out both;animation-timeline:--sch;animation-range:entry 0% entry 100%}}
@keyframes esb-sch-in{from{clip-path:inset(20px round 12px)}to{clip-path:inset(0)}}
@keyframes esb-sch-ph{from{transform:scale(.92)}to{transform:none}}
@media (max-width:640px){.esb-show-chapters .sch-f{min-height:0}.esb-show-chapters .sch-t{font-size:24px;left:20px;top:24px}.esb-show-chapters .sch-ph{width:80%;height:auto;top:45%;translate:-50% -50%}.esb-show-chapters .sch-s{left:20px;bottom:56px;font-size:16px}.esb-show-chapters .sch-l{left:20px;right:auto;bottom:24px;font-size:16px}}
`
  ),
];
