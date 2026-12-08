// Snap: gruda em vizinhos/seção, espaço igual com medida, distância em px, ⌥ desliga.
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

const segs = () => ev(`${FR} const h=[...d.querySelectorAll('[data-es-internal]')].find(x=>x.shadowRoot); return [...h.shadowRoot.querySelectorAll('.seg-l:not(.hidden)')].map(l=>l.className.replace('seg-l','').trim()+':'+l.textContent)`);
const press = async (x, y, mods = 0) => { await mouse('mouseMoved', x, y, { buttons: 0, modifiers: mods }); await mouse('mousePressed', x, y, { modifiers: mods }); };
const moveTo = async (x0, y0, x, y, mods = 0, steps = 10) => { for (let i = 1; i <= steps; i++) await mouse('mouseMoved', x0 + ((x - x0) * i) / steps, y0 + ((y - y0) * i) / steps, { modifiers: mods }); await sleep(120); };
const release = async (x, y, mods = 0) => { await mouse('mouseReleased', x, y, { modifiers: mods }); await sleep(300); };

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
  await rectIn('#cards');
  const c2 = await rectAt('#c2');
  // seleciona c2
  await click(c2.x + 20, c2.cy);

  // 1) arrastar 4px pro lado: volta pro meio (espaço igual entre c1 e c3), mostrando a medida
  await press(c2.x + 20, c2.cy);
  await moveTo(c2.x + 20, c2.cy, c2.x + 24, c2.cy + 60);
  const mid = await segs();
  check('no meio de dois vizinhos mostra "espaço igual" com a medida', mid.filter((s) => s === 'equal:24').length === 2, mid.join(' '));
  await shot('snap-1-espaco-igual');
  await release(c2.x + 24, c2.cy + 60);
  const t1 = await tr('#c2');
  check('e gruda no espaço igual (x volta a 0)', /^0px 6\dpx$|^0px 60px$/.test(t1) || t1.startsWith('0px'), t1);
  await key('KeyZ', 'z', META);

  // 2) arrastar com ⌥: não gruda
  await press(c2.x + 20, c2.cy, 1);
  await moveTo(c2.x + 20, c2.cy, c2.x + 24, c2.cy + 61, 1);
  await release(c2.x + 24, c2.cy + 61, 1);
  check('com ⌥ não gruda (fica exatamente onde soltou)', (await tr('#c2')) === '4px 61px', await tr('#c2'));
  await key('KeyZ', 'z', META);

  // 3) topo de c2 gruda no topo de c1/c3 quando chega perto (desce 3px → volta)
  const c2b = await rectAt('#c2');
  await click(c2b.x + 20, c2b.cy);
  await press(c2b.x + 20, c2b.cy);
  await moveTo(c2b.x + 20, c2b.cy, c2b.x + 140, c2b.cy + 3);
  await release(c2b.x + 140, c2b.cy + 3);
  const t3 = await tr('#c2');
  check('chegando perto do topo dos vizinhos, gruda no topo', /px 0px$|^\d+px$/.test(t3) || !t3.includes(' '), t3);
  await key('KeyZ', 'z', META);

  // 4) distâncias em px aparecem enquanto arrasta, longe de qualquer snap
  const c1 = await rectAt('#c1');
  await click(c1.x + 20, c1.cy);
  await press(c1.x + 20, c1.cy);
  await moveTo(c1.x + 20, c1.cy, c1.x + 67, c1.cy + 71);
  const dist = await segs();
  check('mostra distância em px até os vizinhos / borda da seção', dist.filter((s) => s.startsWith('dist:')).length >= 2, dist.join(' '));
  await shot('snap-2-distancias');
  await release(c1.x + 67, c1.cy + 71);
  check('as medidas somem ao soltar', (await segs()).length === 0);

  const errors = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0] || e.params.exceptionDetails.text);
  check('sem erros de JS', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (e) {
  results.push('ERRO ' + e.message);
} finally {
  console.log(results.join('\n'));
  chrome.kill();
  process.exit(0);
}
