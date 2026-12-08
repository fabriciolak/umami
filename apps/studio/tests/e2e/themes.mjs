// Drives the Estúdio editor in headless Chrome via CDP and reports what happened.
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

const T = (s) => ev(s);
try {
  await connect(); await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: URL_ });
  for (let i = 0; i < 60; i++) { await sleep(250); if (await ev(`return !!document.querySelector('.layers .layer')`).catch(() => false)) break; }
  await sleep(600);
  const read = () => T(`${FR} const cs=getComputedStyle(d.body); const b=d.querySelector('.btn,button,a.cta'); const h=d.querySelector('h1'); return {bg:cs.backgroundColor, ink:cs.color, btn:b?getComputedStyle(b).backgroundColor:'', h1:h?getComputedStyle(h).fontFamily:'', body:cs.fontFamily}`);
  const before = await read();
  await T(`[...document.querySelectorAll('.tabs button')].find(b=>b.textContent.includes('Site')).click()`); await sleep(400);
  check('aba Site mostra paletas e fontes', await T(`return document.querySelectorAll('.pal').length>=18 && document.querySelectorAll('.fpair').length>=12`));
  await T(`const i=document.querySelector('.theme-search'); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i,'padaria'); i.dispatchEvent(new Event('input',{bubbles:true}))`); await sleep(300);
  const found = await T(`return [...document.querySelectorAll('.pal-name')].map(n=>n.textContent)`);
  check('busca acha por tipo de negócio', found.some((n) => /Padaria/.test(n)), found.join(', '));
  // hover preview
  const r = await T(`const b=document.querySelector('.pal').getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}`);
  await mouse('mouseMoved', r.x, r.y, { buttons: 0 }); await sleep(700);
  const pv = await read();
  check('passar o mouse mostra a paleta na página', pv.bg !== before.bg || pv.btn !== before.btn, JSON.stringify([before.bg, pv.bg, before.btn, pv.btn]));
  await mouse('mouseMoved', 5, 5, { buttons: 0 }); await sleep(600);
  const back = await read();
  check('tirar o mouse volta como era', back.bg === before.bg && back.btn === before.btn, JSON.stringify(back));
  await click(r.x, r.y); await sleep(700);
  const applied = await read();
  check('clicar aplica a paleta', applied.bg !== before.bg, JSON.stringify(applied));
  await shot('theme-pal');
  await T(`document.querySelector('[title^="Desfazer"]').click()`); await sleep(400);
  const undone = await read();
  check('⌘Z desfaz a paleta inteira de uma vez', undone.bg === before.bg && undone.btn === before.btn, JSON.stringify(undone));
  await T(`document.querySelector('[title^="Refazer"]')?.click()`); await sleep(400);
  check('refazer aplica de novo', (await read()).bg === applied.bg);
  // fonts
  const fr = await T(`const b=[...document.querySelectorAll('.fpair')][0].getBoundingClientRect(); return {x:b.left+20,y:b.top+10}`);
  await click(fr.x, fr.y); await sleep(1200);
  const f = await read();
  check('par de fontes troca título e texto', /Playfair/.test(f.h1) && /Inter/.test(f.body), JSON.stringify([f.h1, f.body]));
  await shot('theme-font');
  if (PAGE_FILE) {
    await T(`[...document.querySelectorAll('.top .btn')].find(b=>b.textContent.includes('Salvar')).click()`); await sleep(1500);
    const html = fs.readFileSync(PAGE_FILE, 'utf8');
    check('salvar grava as cores e fontes no arquivo', /#fef3c7/i.test(html) && /Playfair Display/.test(html) && !/data-es-/.test(html) && !/es-color-probe/.test(html), `${html.length} bytes`);
  }
  const errs = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0]);
  check('sem erros de JS', errs.length === 0, errs.slice(0, 3).join(' | '));
} catch (e) { results.push('ERRO ' + e.message); } finally { console.log(results.join('\n')); chrome.kill(); process.exit(0); }
