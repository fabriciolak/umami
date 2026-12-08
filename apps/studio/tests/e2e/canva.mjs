// Jeito Canva: arrastar para selecionar vários, ⇧-clique, cadeado, mover em grupo, alinhar, ⌘C/⌘V, copiar/colar efeito.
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

  // 1) arrastar no fundo da seção (travada por padrão) seleciona os 3 cards
  const s = await rectIn('#cards');
  const c1 = await rectAt('#c1');
  const c3 = await rectAt('#c3');
  await drag(s.x + 8, s.y + 6, c3.x + c3.w + 10, c3.y + c3.h + 10);
  const t1 = await title();
  check('arrastar no fundo da seção seleciona os 3 cards', t1 === '3 elementos', t1);
  check('a seção não se mexeu', (await tr('#cards')) === 'none', await tr('#cards'));
  await shot('canva-1-retangulo');

  // 2) arrastar um deles move os 3 juntos
  await drag(c1.cx, c1.cy, c1.cx + 40, c1.cy + 30);
  const ts = await Promise.all(['#c1', '#c2', '#c3'].map(tr));
  check('arrastar um card move os 3 juntos', ts.every((t) => t === '40px 30px'), ts.join(' | '));
  await shot('canva-2-mover-grupo');

  // 3) um ⌘Z desfaz o movimento dos 3
  await key('KeyZ', 'z', META);
  const ts2 = await Promise.all(['#c1', '#c2', '#c3'].map(tr));
  check('⌘Z desfaz os 3 de uma vez', ts2.every((t) => t === 'none'), ts2.join(' | '));
  check('continua com os 3 selecionados', (await title()) === '3 elementos', await title());

  // 4) estilo no inspetor vale para todos
  await ev(`const h=[...document.querySelectorAll('.ins-section-toggle')].find(x=>x.textContent.includes('Sombra')); if(h&&h.getAttribute('aria-expanded')==='false') h.click();`);
  await sleep(150);
  await ev(`[...document.querySelectorAll('.chips button')].find(x=>x.textContent.includes('Flutuando'))?.click()`);
  await sleep(300);
  const sh = await ev(`${FR} return ['#c1','#c2','#c3'].map(s=>d.querySelector(s).style.boxShadow.includes('60px'))`);
  check('sombra do inspetor vai nos 3', sh.every(Boolean), JSON.stringify(sh));

  // 5) alinhar: mesma altura (topo) depois de bagunçar um
  await ev(`${FR} d.querySelector('#c2').style.translate='0px 50px'`);
  await ev(`document.querySelector('.ins-multi-row button[title="Alinhar em cima"]').click()`);
  await sleep(250);
  const tops = await ev(`${FR} return ['#c1','#c2','#c3'].map(s=>Math.round(d.querySelector(s).getBoundingClientRect().top))`);
  check('alinhar em cima deixa os 3 no mesmo topo', new Set(tops).size === 1, tops.join(','));

  // 6) ⇧-clique tira e põe
  await click(c1.cx, c1.cy); // seleciona só c1
  const c2 = await rectAt('#c2');
  await shiftClick(c2.cx, c2.cy);
  check('⇧-clique junta o segundo card', (await title()) === '2 elementos', await title());
  await shiftClick(c2.cx, c2.cy);
  check('⇧-clique de novo tira ele', /^Card/.test(await title()), await title());

  // 7) cadeado: c1 travado não sai do lugar; arrastar em cima vira seleção
  await ev(`document.querySelector('.ins-actions button').click()`);
  await sleep(250);
  const lockAttr = await ev(`${FR} return d.querySelector('#c1').getAttribute('data-eslock')`);
  check('cadeado grava data-eslock="1"', lockAttr === '1', String(lockAttr));
  const tBefore = await tr('#c1');
  const c1b = await rectAt('#c1');
  await drag(c1b.cx, c1b.cy, c1b.cx + 60, c1b.cy + 40);
  check('card travado não sai do lugar', (await tr('#c1')) === tBefore, `${tBefore} → ${await tr('#c1')}`);
  const lockedRow = await ev(`return document.querySelectorAll('.layer-lock.is-on').length`);
  check('camadas mostram o cadeado', lockedRow >= 1, String(lockedRow));
  // destrava pelo atalho ⌘⇧L
  await click(c1b.cx, c1b.cy);
  await key('KeyL', 'l', META | SHIFT);
  check('⌘⇧L destrava', (await ev(`${FR} return d.querySelector('#c1').getAttribute('data-eslock')`)) === null);

  // 8) copiar efeito de um, colar em dois (Premiere)
  await ev(`${FR} d.querySelector('#c1').setAttribute('data-esfx-motion', JSON.stringify({enter:'fade-up'}))`);
  await click(c1b.cx, c1b.cy);
  await key('KeyC', 'c', META | SHIFT);
  const c2b = await rectAt('#c2');
  const c3b = await rectAt('#c3');
  await click(c2b.cx, c2b.cy);
  await shiftClick(c3b.cx, c3b.cy);
  await key('KeyV', 'v', META | SHIFT);
  const fxs = await ev(`${FR} return ['#c2','#c3'].map(s=>d.querySelector(s).getAttribute('data-esfx-motion'))`);
  check('colar efeito vai nos 2 selecionados', fxs.every((f) => f && f.includes('fade-up')), JSON.stringify(fxs));
  await key('KeyZ', 'z', META);
  const fxs2 = await ev(`${FR} return ['#c2','#c3'].map(s=>d.querySelector(s).getAttribute('data-esfx-motion'))`);
  check('⌘Z tira dos 2 de uma vez', fxs2.every((f) => !f), JSON.stringify(fxs2));

  // 9) ⌘C / ⌘V de elemento
  await click(c1b.cx, c1b.cy);
  await key('KeyC', 'c', META);
  await key('KeyV', 'v', META);
  const order = await ev(`${FR} return [...d.querySelectorAll('#cards > .card')].map(c=>c.id)`);
  check('⌘V cola uma cópia logo depois do original', order.length === 4 && order[0] === 'c1' && order[1] === 'c1-copia', order.join(','));
  const baked = await ev(`return JSON.parse(localStorage.getItem('estudio-clip')).items[0].baked`);
  check('cópia para outra página leva o visual junto', /background-color|box-shadow/.test(baked) && !/data-es-/.test(baked), baked.slice(0, 120));
  await shot('canva-3-colado');

  // 10) ⌘A pega os livres da seção
  const s2 = await rectIn('#cards');
  await click(s2.x + 8, s2.y + 6); // fundo da seção
  await key('KeyA', 'a', META);
  check('⌘A na seção seleciona os 4 cards', (await title()) === '4 elementos', await title());

  // 11) salvar: data-eslock fica, nada do editor vaza
  const c3c = await rectIn('#c3');
  await click(c3c.cx, c3c.cy);
  await ev(`document.querySelector('.ins-actions button').click()`);
  await sleep(200);
  if (PAGE_FILE) {
    await ev(`[...document.querySelectorAll('.btn-primary')].find(b=>b.textContent.includes('Salvar')).click()`);
    await sleep(900);
    const html = fs.readFileSync(PAGE_FILE, 'utf8');
    check('arquivo salvo guarda o cadeado', /id="c3"[^>]*data-eslock="1"|data-eslock="1"[^>]*id="c3"/.test(html));
    check('arquivo salvo sem lixo do editor', !/data-es-|es-edit/.test(html), (html.match(/data-es-[\w-]+/g) || []).slice(0, 3).join(','));
  }
  const errors = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0] || e.params.exceptionDetails.text);
  check('sem erros de JS', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (e) {
  results.push('ERRO ' + e.message);
} finally {
  console.log(results.join('\n'));
  chrome.kill();
  process.exit(0);
}
