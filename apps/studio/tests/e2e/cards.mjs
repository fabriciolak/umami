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
  await connect();
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: URL_ });
  for (let i = 0; i < 60; i++) { await sleep(250); if (await ev(`return !!document.querySelector('.layers .layer')`).catch(() => false)) break; }
  await sleep(800);
  // visual cards: rounded boxes with own bg/border/shadow, mid size
  const n = await ev(`${FR}
    const vis=[...d.querySelectorAll('body *')].filter(e=>{ if(e.closest('[data-es-internal]')) return false; const cs=getComputedStyle(e); const r=e.getBoundingClientRect();
      const own = cs.backgroundColor!=='rgba(0, 0, 0, 0)'||cs.backgroundImage!=='none'||parseFloat(cs.borderTopWidth)>0||cs.boxShadow!=='none';
      return own && parseFloat(cs.borderTopLeftRadius)>=8 && r.width>=160 && r.width<=760 && r.height>=90; });
    vis.forEach((e,i)=>e.setAttribute('data-vc', i)); return vis.length;`);
  results.push('cards visuais: ' + n);
  for (let i = 0; i < n; i++) {
    await ev(`document.querySelector('.ins-crumbs button')?.click()`); await sleep(200);
    const info = await ev(`${FR} const e=d.querySelector('[data-vc="${i}"]'); e.scrollIntoView({block:'center'}); await new Promise(r=>setTimeout(r,250));
      const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); const k=Math.min(parseFloat(cs.borderTopLeftRadius)||0, r.width/2, r.height/2)*0.35+6;
      // a point inside the card but on its background: try corners inset by 6px, skipping points covered by children
      const pts=[[r.left+k,r.top+k],[r.right-k,r.top+k],[r.left+k,r.bottom-k],[r.right-k,r.bottom-k],[r.left+r.width/2,r.bottom-k]];
      for(const [x,y] of pts){ const hit=d.elementFromPoint(x,y); if(hit===e) return {x:fr.left+x,y:fr.top+y,id:e.getAttribute('data-es-id'),cls:e.className.toString().slice(0,40),onBg:true}; }
      const [x,y]=pts[0]; const hit=d.elementFromPoint(x,y);
      return {x:fr.left+x,y:fr.top+y,id:e.getAttribute('data-es-id'),cls:e.className.toString().slice(0,40),onBg:false,hit:hit?(hit.tagName+'.'+hit.className.toString().slice(0,30)):null,hitPE:hit?getComputedStyle(hit).pointerEvents:null};`);
    if (!info) continue;
    await click(info.x, info.y);
    const sel = await ev(`return document.body.dataset.esSelected||''`);
    let label = await ev(`return document.querySelector('.ins-title')?.textContent||''`);
    const ok = sel === info.id; if(!ok){ const why = await ev(`${FR} const e=d.querySelector('[data-es-id="${sel}"]'); return e? (e.tagName+'.'+e.className.toString().slice(0,30)) : '-'`); label += '  ['+why+']'; }
    results.push(`${ok ? 'OK  ' : 'ERRO'} card .${info.cls} ${info.onBg ? '(fundo)' : '(coberto por ' + info.hit + ' pe=' + info.hitPE + ')'} → selecionou: ${label}`);
  }
} catch (e) { results.push('ERRO ' + e.message); } finally { console.log(results.join('\n')); chrome.kill(); process.exit(0); }
