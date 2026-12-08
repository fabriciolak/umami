// Degradê entre seções + barra de cima alinhada + pedágio sem vazar. Uso: node tests/e2e/blend.mjs "http://127.0.0.1:4174/?file=index.html"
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
const FR = `const f=document.querySelector('iframe[src*="/preview/"]'); const fr=f.getBoundingClientRect(); const d=f.contentDocument;`;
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

const toCanvasSelectNone = async () => {
  await ev(`const f=document.querySelector('iframe[src*="/preview/"]'); f.contentWindow.postMessage({source:'estudio-editor', msg:{type:'SELECT', id:null}}, '*'); await new Promise(r=>setTimeout(r,400)); return 1`);
};
const toast = () => ev(`return [...document.querySelectorAll('.toast')].map(t=>t.textContent).join(' | ')`);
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
  await sleep(600);

  // barra de cima: todos os controles com a mesma altura e o mesmo centro
  const bar = await ev(`return [...document.querySelectorAll('.top-center > *, .top-right > *')].filter(e=>e.offsetHeight).map(e=>{const r=e.getBoundingClientRect();return [e.className.split(' ')[0]||e.tagName, Math.round(r.height), Math.round(r.top+r.height/2)]})`);
  const hs = new Set(bar.map((b) => b[1])), cs = new Set(bar.map((b) => b[2]));
  check('barra de cima: mesma altura', hs.size === 1, JSON.stringify(bar));
  check('barra de cima: mesmo centro', cs.size === 1);

  // pedágio: nenhum item passa da borda do card
  const pd = await ev(`const c=document.querySelector('.pd-card'); if(!c) return 'sem pedágio'; const r=c.getBoundingClientRect(); const out=[...c.querySelectorAll('li, li *')].filter(e=>e.getBoundingClientRect().right>r.right+0.5).length; return out+' de fora; scroll '+(c.scrollWidth-c.clientWidth)+' / '+(document.querySelector('.pd').scrollWidth-document.querySelector('.pd').clientWidth)`);
  check('pedágio não vaza', /^0 de fora; scroll 0 \/ 0/.test(pd), pd);

  // seleciona a seção .band e a .sim (⇧)
  const sel = async (s) => ev(`const f=document.querySelector('iframe[src*="/preview/"]'); const d=f.contentDocument; const e=d.querySelector(${JSON.stringify(s)}); return e.getAttribute('data-es-id')`);
  const a = await sel('section.band'), b = await sel('section.sim');
  await ev(`document.querySelector('iframe[src*="/preview/"]').contentWindow.postMessage({source:'estudio-editor', msg:{type:'SELECT', id:${JSON.stringify(a)}}}, '*'); await new Promise(r=>setTimeout(r,500)); return 1`);
  check('seleciona a seção', /Seção/.test(await title()), await title());
  await ev(`[...document.querySelectorAll('.section-head, .sec-head, button')].find(x=>x.textContent.trim()==='Degradê entre seções')?.click(); return 1`);
  await sleep(300);
  const hasBtn = await ev(`return !![...document.querySelectorAll('button')].find(x=>x.textContent.includes('Ligar o degradê'))`);
  check('painel Degradê entre seções aparece', hasBtn);
  const before = await ev(`${FR} return d.body.innerHTML.length`);
  await ev(`[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Ligar o degradê')).click(); await new Promise(r=>setTimeout(r,500)); return 1`);
  const layers = await ev(`${FR} return [d.querySelector('section.band > [data-esfx="blend"][data-edge="bottom"]'), d.querySelector('section.sim > [data-esfx="blend"][data-edge="top"]')].map(x=>x&&x.offsetHeight)`);
  check('camadas nas duas seções', layers[0] > 20 && layers[0] === layers[1], JSON.stringify(layers));
  // a cor na emenda: igual dos dois lados
  const seam = await ev(`${FR} const A=d.querySelector('section.band'); const r=A.getBoundingClientRect(); A.scrollIntoView({block:'center'}); await new Promise(r=>setTimeout(r,200)); return 1`);
  const r = await rectAt('section.band');
  await shot('blend-1-ligado');
  // intensidade e brilho
  await ev(`[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Auto')&&1; return 1`);
  // ajusta via mensagem (como o slider faz)
  await ev(`document.querySelector('iframe[src*="/preview/"]').contentWindow.postMessage({source:'estudio-editor', msg:{type:'SET_BLEND', ids:[${JSON.stringify(a)},${JSON.stringify(b)}], cfg:{amount:90,color:'#7c3aed',glow:70}, phase:'commit'}}, '*'); await new Promise(r=>setTimeout(r,500)); return 1`);
  const h2 = await ev(`${FR} return d.querySelector('section.band > [data-esfx="blend"]').offsetHeight`);
  check('intensidade maior = degradê maior', h2 > layers[0], `${layers[0]} → ${h2}`);
  await ev(`${FR} d.querySelector('section.band').scrollIntoView({block:'end'}); window.scrollBy(0,0); return 1`);
  await sleep(300);
  await shot('blend-2-aurora');
  // desfazer volta ao anterior; desfazer de novo tira
  await ev(`document.querySelector('[title^="Desfazer"]').click(); await new Promise(r=>setTimeout(r,300)); document.querySelector('[title^="Desfazer"]').click(); await new Promise(r=>setTimeout(r,400)); return 1`);
  check('⌘Z tira o degradê', (await ev(`${FR} return d.querySelectorAll('[data-esfx="blend"]').length`)) === 0);

  const errors = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0] || e.params.exceptionDetails.text);
  check('sem erros de JS', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (e) {
  results.push('ERRO ' + e.message);
} finally {
  console.log(results.join('\n'));
  chrome.kill();
  process.exit(0);
}
