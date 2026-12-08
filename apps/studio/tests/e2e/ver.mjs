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

try {
  await connect(); await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: URL_ });
  for (let i = 0; i < 60; i++) { await sleep(250); if (await ev(`return !!document.querySelector('.layers .layer')`).catch(() => false)) break; }
  await sleep(500);
  const layers = await ev(`return document.querySelectorAll('.layer').length`);
  check('camadas começam fechadas (só o 1º nível)', layers <= 6, layers + ' linhas');
  const t = await rectIn('#c2 p'); await click(t.x + 6, t.cy);
  const open = await ev(`return [...document.querySelectorAll('.ins-section-toggle')].filter(b=>b.getAttribute('aria-expanded')==='true').length`);
  check('seções do inspetor começam fechadas', open === 0, open + ' abertas');
  // open one, reselect, it should stay open
  await ev(`[...document.querySelectorAll('.ins-section-toggle')].find(b=>b.textContent.includes('Fundo')).click()`); await sleep(150);
  const t2 = await rectIn('#c1 p'); await click(t2.x + 6, t2.cy); await sleep(150);
  const fundoOpen = await ev(`return [...document.querySelectorAll('.ins-section-toggle')].find(b=>b.textContent.includes('Fundo'))?.getAttribute('aria-expanded')`);
  check('seção que você abriu continua aberta', fundoOpen === 'true');
  // give c1 an enter effect
  await ev(`[...document.querySelectorAll('.ins-tabs button')].find(b=>b.textContent.startsWith('Movimento')).click()`); await sleep(150);
  await ev(`[...document.querySelectorAll('.ins-section-toggle')].find(b=>b.textContent.includes('aparecer')).click()`); await sleep(200);
  await ev(`[...document.querySelectorAll('.motion-chips button')].find(b=>b.textContent==='Subir').click()`); await sleep(300);
  // Ver + scroll + Recarregar
  await ev(`[...document.querySelectorAll('.seg button')].find(b=>b.textContent.includes('Ver')).click()`); await sleep(500);
  await ev(`${FR} f.contentWindow.scrollTo(0, 300)`); await sleep(300);
  check('botão Recarregar aparece no Ver', await ev(`return !![...document.querySelectorAll('.btn')].find(b=>b.textContent.includes('Recarregar'))`));
  await ev(`[...document.querySelectorAll('.btn')].find(b=>b.textContent.includes('Recarregar')).click()`); await sleep(120);
  const st = await ev(`${FR} const a=d.querySelector('#c1').getAnimations(); return {y: f.contentWindow.scrollY, n: a.length, t: a[0]? Math.round(a[0].currentTime||0) : -1}`);
  check('Recarregar volta ao topo e toca do zero', st.y === 0 && st.n > 0 && st.t < 400, JSON.stringify(st));
  // visitor tab
  await ev(`document.querySelector('[title^="Abrir como visitante"]').click()`); await sleep(1200);
  const v = await (await fetch('http://127.0.0.1:4174/visit/fixture.html')).text();
  check('aba de visitante recebe a página sem o editor', v.includes('Card dois') && !v.includes('__es_canvas') && v.includes('data-esfx-runtime'));
  const errs = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0]);
  check('sem erros de JS', errs.length === 0, errs.slice(0, 3).join(' | '));
} catch (e) { results.push('ERRO ' + e.message); } finally { console.log(results.join('\n')); chrome.kill(); process.exit(0); }
