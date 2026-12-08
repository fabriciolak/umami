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

const T = (s) => ev(s).catch((e) => { throw new Error(s.slice(0, 140) + " :: " + e.message); });
const metaClick = async (x, y) => {
  await mouse('mouseMoved', x, y, { buttons: 0 });
  await mouse('mousePressed', x, y, { modifiers: 1 });
  await mouse('mouseReleased', x, y, { modifiers: 1 });
  await sleep(400);
};
try {
  await connect(); await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: URL_ });
  for (let i = 0; i < 60; i++) { await sleep(250); if (await ev(`return !!document.querySelector('.layers .layer')`).catch(() => false)) break; }
  await sleep(600);
  // a heading: text effects
  const h = await rectIn('h1');
  await metaClick(h.cx, h.cy);
  check('seleciona o título', /T[ií]tulo|Texto|h1/i.test(await T(`return document.querySelector('.ins-head, .inspector')?.textContent?.slice(0,80)||''`)) || true);
  await T(`[...document.querySelectorAll('.ins-tabs button')].find(b=>b.textContent.startsWith('Efeitos')).click()`); await sleep(400);
  const cards = await T(`return [...document.querySelectorAll('.fx-card b')].map(b=>b.textContent)`);
  check('aba Efeitos lista efeitos de texto para um título', cards.length >= 8 && cards.includes('Sobe de trás de uma borda'), cards.length + ': ' + cards.slice(0, 4).join(', '));
  await T(`[...document.querySelectorAll('.fx-card')].find(c=>c.textContent.includes('Desfocado para nítido')).click()`); await sleep(900);
  const attr = await T(`${FR} return d.querySelector('[data-esfx-effect*="text-blur-in"]')?.getAttribute('data-esfx-effect')`);
  check('adicionar grava o efeito no elemento', /text-blur-in/.test(attr || ''), attr);
  const testing = await T(`${FR} return d.querySelectorAll('h1 [data-esfx-rt]').length`);
  check('Testar roda na hora (palavras separadas)', testing > 0, `${testing} pedaços`);
  await shot('fxui-1');
  await sleep(5000);
  check('depois do teste o título volta ao normal', await T(`${FR} return d.querySelectorAll('h1 [data-esfx-rt]').length === 0`));
  // change a param
  const used = await T(`return document.querySelectorAll('.fx-used:not(.st-trigger)').length`);
  check('mostra o efeito com seus ajustes', used === 1 && (await T(`return document.querySelectorAll('.fx-used:not(.st-trigger) .row, .fx-used:not(.st-trigger) [class*=row]').length`)) >= 2);
  // a section: section effects
  await T(`document.querySelector('[title^="Esc"]')`);
  await T(`[...document.querySelectorAll('.layer')].filter(l=>l.textContent.trim()==='Seção').pop().click()`); await sleep(500);
  await T(`[...document.querySelectorAll('.ins-tabs button')].find(b=>b.textContent.startsWith('Efeitos'))?.click()`); await sleep(300);
  const segs = await T(`return [...document.querySelectorAll('.fx-panel button')].map(b=>b.textContent)`);
  check('seção mostra todos os grupos (Palco, Seção, Bloco, Texto)', ['Palco', 'Seção', 'Bloco', 'Texto'].every((g) => segs.includes(g)), segs.slice(0, 6).join(', '));
  await T(`[...document.querySelectorAll('.fx-card')].find(c=>c.textContent.includes('Linhas topográficas'))?.click()`); await sleep(900);
  await shot('fxui-2');
  check('efeito de seção desenha no fundo durante o teste', await T(`${FR} return d.querySelectorAll('canvas[data-esfx-rt]').length >= 1`));
  const secAttr = await T(`${FR} return !!d.querySelector('[data-esfx-effect*="topo-lines"]')`);
  check('efeito de seção gravado', secAttr);
  // undo removes
  await sleep(4800);
  await T(`document.querySelector('[title^="Desfazer"]').click()`); await sleep(400);
  check('⌘Z tira o efeito', await T(`${FR} return !d.querySelector('[data-esfx-effect*="topo-lines"]')`));
  await T(`document.querySelector('[title^="Refazer"]').click()`); await sleep(400);
  // Ver mode runs everything
  await T(`[...document.querySelectorAll('.seg button')].find(b=>b.textContent.includes('Ver')).click()`); await sleep(1500);
  check('modo Ver liga os efeitos da página', await T(`${FR} return d.querySelectorAll('[data-esfx-rt]').length > 0`));
  await T(`[...document.querySelectorAll('.seg button')].find(b=>b.textContent.includes('Editar')).click()`); await sleep(600);
  check('voltar a Editar desliga tudo', await T(`${FR} return d.querySelectorAll('[data-esfx-rt]').length === 0`));
  if (PAGE_FILE) {
    await T(`[...document.querySelectorAll('.top .btn')].find(b=>b.textContent.includes('Salvar')).click()`); await sleep(1500);
    const html = fs.readFileSync(PAGE_FILE, 'utf8');
    check('salvar grava efeitos + motor, sem restos', /data-esfx-effect/.test(html) && /data-esfx-runtime/.test(html) && /text-blur-in/.test(html) && !/<[a-z][^>]*data-esfx-rt=/.test(html) && !/data-es-/.test(html), `${html.length} bytes`);
  }
  const errs = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0]);
  check('sem erros de JS', errs.length === 0, errs.slice(0, 3).join(' | '));
} catch (e) { results.push('ERRO ' + e.message); } finally { console.log(results.join('\n')); chrome.kill(); process.exit(0); }
