// Palco: estados (modo escuro), gatilho sol/lua, efeitos de palco em qualquer coisa; tudo volta igual ao parar.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.dirname(new URL(import.meta.url).pathname);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL_ = process.argv[2] || 'http://127.0.0.1:4174/?file=landing.html';
const PAGE_FILE = process.argv[3];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, [
  '--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${OUT}/chrome-prof`, '--window-size=1440,900',
  '--no-first-run', '--no-default-browser-check', 'about:blank',
], { stdio: 'ignore' });

let ws, seq = 0;
const pending = new Map();
const events = [];
async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:9333/json')).json();
      const page = list.find((t) => t.type === 'page');
      if (page) {
        ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((r) => (ws.onopen = r));
        ws.onmessage = (m) => {
          const d = JSON.parse(m.data);
          if (d.id && pending.has(d.id)) {
            pending.get(d.id)(d);
            pending.delete(d.id);
          } else if (d.method) events.push(d);
        };
        return;
      }
    } catch {}
    await sleep(200);
  }
  throw new Error('no chrome');
}
const cdp = (method, params = {}) =>
  new Promise((res, rej) => {
    const id = ++seq;
    pending.set(id, (d) => (d.error ? rej(new Error(method + ': ' + d.error.message)) : res(d.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
const ev = async (expr) => {
  const r = await cdp('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval error');
  return r.result.value;
};
const shot = async (name) => {
  const r = await cdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.data, 'base64'));
};
const mouse = (type, x, y, extra = {}) => cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, ...extra });
const click = async (x, y) => {
  await mouse('mouseMoved', x, y, { buttons: 0 });
  await mouse('mousePressed', x, y);
  await mouse('mouseReleased', x, y);
  await sleep(250);
};
const drag = async (x1, y1, x2, y2, steps = 12) => {
  await mouse('mouseMoved', x1, y1, { buttons: 0 });
  await mouse('mousePressed', x1, y1);
  for (let i = 1; i <= steps; i++) await mouse('mouseMoved', x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps);
  await mouse('mouseReleased', x2, y2);
  await sleep(300);
};
const results = [];
const check = (name, ok, detail = '') => {
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

// rect of an element inside the iframe, in top-page coordinates
const FR = `const f=document.querySelector('iframe'); const fr=f.getBoundingClientRect(); const d=f.contentDocument;`;
const rectIn = (sel) => ev(`${FR} const e=d.querySelector(${JSON.stringify(sel)}); if(!e) return null; e.scrollIntoView({block:'center'}); await new Promise(r=>setTimeout(r,150)); const r=e.getBoundingClientRect(); return {x:fr.left+r.left,y:fr.top+r.top,w:r.width,h:r.height,cx:fr.left+r.left+r.width/2,cy:fr.top+r.top+r.height/2};`);
const key = async (code, k, mods = 0) => {
  const vk = k.toUpperCase().charCodeAt(0);
  await cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', modifiers: mods, key: k, code, windowsVirtualKeyCode: vk });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', modifiers: mods, key: k, code, windowsVirtualKeyCode: vk });
  await sleep(250);
};
const META = 4, SHIFT = 8;
const rectAt = (sel) => ev(`${FR} const e=d.querySelector(${JSON.stringify(sel)}); if(!e) return null; const r=e.getBoundingClientRect(); return {x:fr.left+r.left,y:fr.top+r.top,w:r.width,h:r.height,cx:fr.left+r.left+r.width/2,cy:fr.top+r.top+r.height/2};`);
const title = () => ev(`return document.querySelector('.ins-title')?.textContent||''`);
const tr = (sel) => ev(`${FR} return getComputedStyle(d.querySelector(${JSON.stringify(sel)})).translate`);
const shiftClick = async (x, y) => {
  await mouse('mouseMoved', x, y, { buttons: 0, modifiers: SHIFT });
  await mouse('mousePressed', x, y, { modifiers: SHIFT });
  await mouse('mouseReleased', x, y, { modifiers: SHIFT });
  await sleep(250);
};

const toCanvas = (msg) => ev(`${FR} f.contentWindow.postMessage({source:'estudio-editor', msg:${JSON.stringify(msg)}}, '*'); await new Promise(r=>setTimeout(r,350)); return true;`);
const esId = (sel) => ev(`${FR} return d.querySelector(${JSON.stringify(sel)}).getAttribute('data-es-id')`);
const cssOf = (sel, prop) => ev(`${FR} return getComputedStyle(d.querySelector(${JSON.stringify(sel)})).getPropertyValue(${JSON.stringify(prop)})`);
const mode = async (m) => { await ev(`[...document.querySelectorAll('.seg button')].find(b=>b.textContent.includes(${JSON.stringify(m)})).click()`); await sleep(900); };

try {
  await connect();
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: URL_ });
  let ready = false;
  for (let i = 0; i < 60 && !ready; i++) {
    await sleep(250);
    ready = await ev(`return !!document.querySelector('.layers .layer')`).catch(() => false);
  }
  check('editor carrega', ready);
  await sleep(500);
  const h1Color0 = await cssOf('h1', 'color');
  const bodyBg0 = await cssOf('body', 'background-color');

  // 1) Site → Criar modo escuro
  await ev(`[...document.querySelectorAll('.tabs button')].find(b=>b.textContent.includes('Site')).click()`);
  await sleep(300);
  await ev(`[...document.querySelectorAll('.st-card button')].find(b=>b.textContent.includes('Criar modo escuro')).click()`);
  await sleep(800);
  const bodyBgDark = await cssOf('body', 'background-color');
  check('criar modo escuro escurece a página (editando ele)', bodyBgDark !== bodyBg0 && (bodyBgDark.match(/\d+/g) || [255]).slice(0, 3).every((n) => +n < 60), `${bodyBg0} → ${bodyBgDark}`);
  check('aparece o aviso "Editando Modo escuro"', /Modo escuro/.test(await ev(`return document.querySelector('.st-banner')?.textContent||''`)));
  check('botão (cor forte) continua igual no escuro', (await cssOf('#cta', 'background-color')) === 'rgb(124, 74, 50)', await cssOf('#cta', 'background-color'));
  await shot('palco-1-escuro');

  // 2) mudar a cor do título só no escuro
  const h1id = await esId('h1');
  await toCanvas({ type: 'SELECT', id: h1id });
  await toCanvas({ type: 'SET_STYLE', id: h1id, styles: { color: 'rgb(255, 0, 0)' }, phase: 'commit' });
  check('no escuro o título fica vermelho', (await cssOf('h1', 'color')) === 'rgb(255, 0, 0)');
  const st = await ev(`${FR} return d.querySelector('h1').getAttribute('data-esfx-st')`);
  check('a cor foi guardada no estado (data-esfx-st)', /"escuro".*rgb\(255, 0, 0\)/.test(st || ''), st);
  await ev(`document.querySelector('.st-banner button').click()`);
  await sleep(500);
  check('voltando ao normal o título volta à cor original', (await cssOf('h1', 'color')) === h1Color0, await cssOf('h1', 'color'));
  check('e o fundo volta ao normal', (await cssOf('body', 'background-color')) === bodyBg0);
  const h1style = await ev(`${FR} return d.querySelector('h1').getAttribute('style')`);
  check('o normal fica limpo (sem estilo do escuro)', !h1style || !/255, 0, 0|important/.test(h1style), String(h1style));

  // 3) botão sol/lua
  await ev(`[...document.querySelectorAll('.st-card button')].find(b=>b.textContent.includes('sol/lua')).click()`);
  await sleep(700);
  const tg = await ev(`${FR} const b=d.querySelector('[data-esfx-tg]'); return b ? {in: b.closest('header')?.tagName||b.parentElement.tagName, tg:b.getAttribute('data-esfx-tg')} : null`);
  check('botão sol/lua entra no topo com o gatilho', tg && /escuro/.test(tg.tg), JSON.stringify(tg));

  // 4) efeitos de palco: o painel oferece Palco para um card
  const c1 = await rectIn('#c1');
  await click(c1.x + 20, c1.cy);
  await ev(`[...document.querySelectorAll('.ins-tabs button')].find(b=>b.textContent.startsWith('Efeitos')).click()`);
  await sleep(300);
  await ev(`[...document.querySelectorAll('.fx-panel .seg button, .fx-panel [role=radio], .fx-panel button')].find(b=>b.textContent.trim()==='Palco')?.click()`);
  await sleep(300);
  const pal = await ev(`return [...document.querySelectorAll('.fx-card b')].map(b=>b.textContent)`);
  check('aba Efeitos tem a prateleira Palco com os 6', ['Gruda e cresce', 'Texto em círculo girando', 'Grifo desenhado à mão', 'Sai do quadro', 'Faixa curva rolando', 'Voa até outro elemento'].every((n) => pal.includes(n)), pal.join(', '));
  check('tem o "Ao clicar neste elemento"', await ev(`return !!document.querySelector('.st-trigger')`));

  // põe os 6 efeitos em coisas diferentes
  const put = async (sel, uses) => toCanvas({ type: 'SET_EFFECTS', id: await esId(sel), effects: uses });
  await put('#c2', [{ id: 'circle-text', o: { text: 'ASSESSORIA PREMIUM' } }]);
  await put('#c3 h3', [{ id: 'draw-mark', o: { shape: 'circle' } }]);
  await put('.hero p', [{ id: 'curved-marquee', o: {} }]);
  await put('header strong', [{ id: 'fly-to', o: { target: 'c3' } }]);
  await put('#cta', [{ id: 'pop-out', o: {} }]);
  await put('.hero h1', [{ id: 'pin-grow', o: {} }]);
  await toCanvas({ type: 'SELECT', id: null });
  const before = await ev(`${FR} return d.body.innerHTML`);

  // 5) salvar: estados + gatilho + motor; normal limpo
  await ev(`[...document.querySelectorAll('.btn-primary')].find(b=>b.textContent.includes('Salvar')).click()`);
  await sleep(1100);
  const raw = fs.readFileSync(PAGE_FILE, 'utf8');
  const html = raw.replace(/<script data-esfx-runtime[^>]*>[\s\S]*?<\/script>/, '');
  check('arquivo salvo leva estados, gatilho e o motor', /data-esfx-st=/.test(raw) && /data-esfx-tg=/.test(raw) && /data-esfx-runtime/.test(raw));
  check('arquivo salvo sem estado ligado nem lixo', !/data-esstate|!important|data-es-/.test(html), (html.match(/data-esstate|!important|data-es-[\w-]+/g) || []).slice(0, 3).join(','));

  // 6) Ver: efeitos rodando
  await mode('Ver');
  await sleep(600);
  const run = await ev(`${FR} return {
    ring: !!d.querySelector('#c2 [data-esfx-rt] textPath'),
    mark: !!d.querySelector('#c3 h3 [data-esfx-rt] path'),
    curve: !!d.querySelector('.hero p svg textPath'),
    pin: getComputedStyle(d.querySelector('.hero h1')).position,
    pop: getComputedStyle(d.querySelector('#cta')).zIndex }`);
  check('texto em círculo monta o anel', run.ring, JSON.stringify(run));
  check('grifo desenha o traço', run.mark);
  check('faixa curva monta o texto na curva', run.curve);
  check('gruda e cresce prende o elemento', run.pin === 'sticky', run.pin);
  check('sai do quadro sobe por cima', run.pop === '3', run.pop);
  const t0 = await ev(`${FR} return getComputedStyle(d.querySelector('header strong')).transform`);
  await ev(`${FR} f.contentWindow.scrollTo(0, 400); await new Promise(r=>setTimeout(r,400)); return 1`);
  const t1 = await ev(`${FR} return getComputedStyle(d.querySelector('header strong')).transform`);
  check('voa até outro elemento: anda com a rolagem', t0 !== t1, `${t0} → ${t1}`);
  await ev(`${FR} f.contentWindow.scrollTo(0, 0); return 1`);
  await sleep(300);

  // 7) clicar no sol troca para o escuro com o ícone de lua, e volta
  const tgr = await ev(`${FR} const b=d.querySelector('[data-esfx-tg]'); b.scrollIntoView({block:'center'}); const r=b.getBoundingClientRect(); return {x:fr.left+r.left+r.width/2, y:fr.top+r.top+r.height/2}`);
  const sunInner = await ev(`${FR} return d.querySelector('[data-esfx-tg] svg').innerHTML.slice(0,30)`);
  await click(tgr.x, tgr.y);
  await sleep(1100);
  const dark = await ev(`${FR} return {st: d.documentElement.getAttribute('data-esstate'), bg: getComputedStyle(d.body).backgroundColor, icon: d.querySelector('[data-esfx-tg] svg').innerHTML.slice(0,30), h1: getComputedStyle(d.querySelector('h1')).color}`);
  check('clicar no sol liga o modo escuro', dark.st === 'escuro' && dark.bg !== bodyBg0, JSON.stringify(dark));
  check('o sol vira lua', dark.icon !== sunInner, dark.icon);
  check('e o título fica com a cor do escuro', dark.h1 === 'rgb(255, 0, 0)', dark.h1);
  await shot('palco-2-ver-escuro');
  await click(tgr.x, tgr.y);
  await sleep(1100);
  const light = await ev(`${FR} return {st: d.documentElement.getAttribute('data-esstate'), bg: getComputedStyle(d.body).backgroundColor, icon: d.querySelector('[data-esfx-tg] svg').innerHTML.slice(0,30)}`);
  check('clicar de novo volta ao claro com o sol', !light.st && light.bg === bodyBg0 && light.icon === sunInner, JSON.stringify(light));

  // 8) voltar a Editar: tudo volta exatamente como era
  await mode('Editar');
  const after = await ev(`${FR} return d.body.innerHTML`);
  let di = 0;
  while (di < after.length && after[di] === before[di]) di++;
  check('parar os efeitos devolve a página byte a byte', after === before, after.length + ' vs ' + before.length + ' @' + di + ' antes:' + JSON.stringify(before.slice(di - 10, di + 60)) + ' || depois:' + JSON.stringify(after.slice(di - 10, di + 90)));

  const errors = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0] || e.params.exceptionDetails.text);
  check('sem erros de JS', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (e) {
  results.push('ERRO ' + e.message);
} finally {
  console.log(results.join('\n'));
  chrome.kill();
  process.exit(0);
}
