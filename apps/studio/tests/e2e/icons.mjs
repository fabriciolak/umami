// Galeria de ícones: carrega, busca em PT, insere (traço e preenchido), troca mantendo tamanho, desfaz.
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

const typeIn = async (sel, text) => {
  await ev(`const i=document.querySelector(${JSON.stringify(sel)}); i.focus(); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i, ${JSON.stringify(text)}); i.dispatchEvent(new Event('input',{bubbles:true}));`);
  await sleep(400);
};
const names = (root = '') => ev(`return [...document.querySelectorAll('${root} .ip-grid button')].slice(0,12).map(b=>b.title.split(' · ')[0])`);
const svgCount = () => ev(`${FR} return d.body.querySelectorAll('svg').length`);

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
  await sleep(400);
  // seleciona o card c1 (o ícone entra dentro/depois dele)
  const c1 = await rectIn('#c1');
  await click(c1.x + 20, c1.cy);
  await ev(`[...document.querySelectorAll('.tabs button')].find(b=>b.textContent.includes('Adicionar')).click()`);
  let count = '';
  for (let i = 0; i < 40 && !count; i++) {
    await sleep(250);
    count = await ev(`return document.querySelector('.left .ip-count')?.textContent||''`);
  }
  const total = parseInt(count.replace(/\D/g, ''), 10);
  check('carrega os ~9 mil ícones', total > 9000, count);

  await typeIn('.left .ip-search input', 'casa');
  const casa = await names('.left');
  check('busca "casa" acha home/house no topo', casa.slice(0, 6).some((n) => /^(home|house)/.test(n)), casa.slice(0, 6).join(','));
  await typeIn('.left .ip-search input', 'dinheiro');
  const din = await names('.left');
  check('busca "dinheiro" acha dinheiro/moeda/carteira', din.some((n) => /money|cash|coin|wallet|currency|dollar/.test(n)), din.slice(0, 6).join(','));
  await typeIn('.left .ip-search input', 'seta direita');
  const seta = await names('.left');
  check('busca "seta direita" acha arrow-right', seta.slice(0, 6).some((n) => /arrow.*right/.test(n)), seta.slice(0, 6).join(','));
  await typeIn('.left .ip-search input', 'coraçao');
  const cor = await names('.left');
  check('busca sem acento certo ("coraçao") acha heart', cor.slice(0, 4).some((n) => /heart/.test(n)), cor.slice(0, 4).join(','));
  await shot('icons-1-busca');

  // inserir um de traço
  const n0 = await svgCount();
  await ev(`document.querySelector('.left .ip-grid button').click()`);
  await sleep(500);
  const ins = await ev(`${FR} const s=[...d.body.querySelectorAll('svg')].pop(); return {n:d.body.querySelectorAll('svg').length, vb:s.getAttribute('viewBox'), stroke:s.getAttribute('stroke'), w:s.getBoundingClientRect().width}`);
  check('clicar insere o ícone (traço) na página', ins.n === n0 + 1 && ins.stroke === 'currentColor' && ins.vb === '0 0 24 24', JSON.stringify(ins));

  // inserir um Phosphor (preenchido)
  await ev(`[...document.querySelectorAll('.left .ip-sets button')].find(b=>b.textContent==='Phosphor').click()`);
  await sleep(300);
  await typeIn('.left .ip-search input', 'foguete');
  await ev(`document.querySelector('.left .ip-grid button').click()`);
  await sleep(500);
  const ph = await ev(`${FR} const s=[...d.body.querySelectorAll('svg')].pop(); return {fill:s.getAttribute('fill'), vb:s.getAttribute('viewBox'), stroke:s.getAttribute('stroke')}`);
  check('Phosphor entra preenchido (fill, 256)', ph.fill === 'currentColor' && ph.vb === '0 0 256 256' && !ph.stroke, JSON.stringify(ph));

  // trocar o ícone selecionado pelo inspetor
  const before = await ev(`${FR} const s=[...d.body.querySelectorAll('svg')].pop(); return {inner:s.innerHTML.slice(0,40), w:Math.round(s.getBoundingClientRect().width), color:getComputedStyle(s).color}`);
  check('o ícone colado fica selecionado', /Ícone/.test(await ev(`return document.querySelector('.ins-title')?.textContent||''`)));
  await ev(`[...document.querySelectorAll('.ins-tabs button')].find(b=>b.textContent==='Estilo').click()`);
  await sleep(200);
  await ev(`const h=[...document.querySelectorAll('.ins-section-toggle')].find(x=>x.textContent.includes('Ícone')); if(h&&h.getAttribute('aria-expanded')==='false') h.click();`);
  await sleep(200);
  await ev(`document.querySelector('.ip-swap').click()`);
  await sleep(800);
  await typeIn('.inspector .ip-search input', 'estrela');
  await ev(`[...document.querySelectorAll('.inspector .ip-sets button')].find(b=>b.textContent==='Lucide').click()`);
  await sleep(300);
  const picked = await ev(`const b=document.querySelector('.inspector .ip-grid button'); const t=b.title; b.click(); return t`);
  await sleep(500);
  const after = await ev(`${FR} const s=[...d.body.querySelectorAll('svg')].pop(); return {inner:s.innerHTML.slice(0,40), w:Math.round(s.getBoundingClientRect().width), color:getComputedStyle(s).color, vb:s.getAttribute('viewBox'), stroke:s.getAttribute('stroke'), fill:s.getAttribute('fill')}`);
  check('trocar ícone muda o desenho (Phosphor → Lucide estrela)', after.inner !== before.inner && after.vb === '0 0 24 24' && after.stroke === 'currentColor' && after.fill === 'none', picked + ' ' + JSON.stringify(after));
  check('e mantém tamanho e cor', after.w === before.w && after.color === before.color, `${before.w}/${after.w} ${before.color}/${after.color}`);
  await shot('icons-2-trocar');
  await key('KeyZ', 'z', META);
  const undone = await ev(`${FR} const s=[...d.body.querySelectorAll('svg')].pop(); return s.innerHTML.slice(0,40)`);
  check('⌘Z volta o ícone anterior', undone === before.inner, undone);

  const errors = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0] || e.params.exceptionDetails.text);
  check('sem erros de JS', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (e) {
  results.push('ERRO ' + e.message);
} finally {
  console.log(results.join('\n'));
  chrome.kill();
  process.exit(0);
}
