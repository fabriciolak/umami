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
  '--headless=new', '--remote-debugging-port=9334', `--user-data-dir=${OUT}/chrome-prof`, '--window-size=1440,900',
  '--no-first-run', '--no-default-browser-check', 'about:blank',
], { stdio: 'ignore' });

let ws, seq = 0;
const pending = new Map();
const events = [];
async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:9334/json')).json();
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

// Runs the 36 effects at once on tests/e2e/fxlab (all effects), scrolls, moves the mouse,
// then stops and checks the page is byte-for-byte what it was.
const T = (s) => ev(s);
try {
  await connect(); await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: URL_ });
  await sleep(1500);
  await T(`StudioFX.stop()`); await sleep(200);
  const A = await T(`return document.documentElement.outerHTML`);
  await T(`StudioFX.start()`); await sleep(1500);
  await shot('fx-0');
  const H = await T(`return document.documentElement.scrollHeight`);
  let i = 0;
  for (let y = 0; y < H; y += 450) {
    await T(`window.scrollTo(0, ${y})`); await sleep(260);
    for (let k = 0; k < 6; k++) await mouse('mouseMoved', 300 + k * 140, 300 + (k % 3) * 120, { buttons: 0 });
    if (y % 1800 === 0) await shot('fx-' + (++i));
  }
  const running = await T(`return {rt: document.querySelectorAll('[data-esfx-rt]').length, styled: document.querySelectorAll('[style]').length, canvases: document.querySelectorAll('canvas').length}`);
  check('efeitos rodando (camadas, canvas, estilos)', running.rt > 20 && running.canvases >= 4, JSON.stringify(running));
  await T(`StudioFX.stop()`); await sleep(300);
  const B = await T(`return document.documentElement.outerHTML`);
  let at = 0; while (at < A.length && A[at] === B[at]) at++;
  check('parar devolve a página exatamente como era', A === B, A === B ? `${A.length} bytes` : `difere no byte ${at}: …${A.slice(at - 80, at + 120)}… VS …${B.slice(at - 80, at + 120)}…`);
  await T(`StudioFX.start()`); await sleep(400); await T(`StudioFX.stop()`); await sleep(200);
  check('ligar/desligar de novo continua limpo', (await T(`return document.documentElement.outerHTML`)) === A);
  const errs = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0]);
  const warns = events.filter((e) => e.method === 'Runtime.consoleAPICalled' && /warn|error/.test(e.params.type)).map((e) => e.params.args.map((a) => a.value ?? a.description).join(' '));
  check('sem erros de JS', errs.length === 0 && warns.length === 0, [...errs, ...warns].slice(0, 4).join(' | '));
} catch (e) { results.push('ERRO ' + e.message); } finally { console.log(results.join('\n')); chrome.kill(); process.exit(0); }
