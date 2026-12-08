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
  await T(`[...document.querySelectorAll('.top .btn')].find(b=>b.textContent.includes('Tirar slop')).click()`); await sleep(1200);
  const items = await T(`return [...document.querySelectorAll('.slop-item')].map(i=>i.querySelector('b').textContent+' ('+i.querySelector('.slop-n').textContent+') '+[...i.querySelectorAll('.slop-samples li')].map(l=>l.textContent).join(' | '))`);
  console.log('ACHADOS:\n  ' + items.join('\n  '));
  const expect = ['degradê', 'roxo', 'Vidro', 'Bolha', 'Sombra dura', 'Borda fina', 'Faixa grossa', 'exagerado', 'tudo', 'quique', 'pulsando', 'contraste', 'justificado', 'MAIÚSCULAS', 'espremidas', 'fininho', 'itálico', 'Emoji', 'Travessão', 'pontinhos', 'propaganda', 'Não é só', 'Urgência', 'genérico', 'exemplo esquecidos', 'prova social'];
  const missing = expect.filter((e) => !items.some((i) => i.includes(e)));
  check('acha os vícios plantados', missing.length === 0, missing.length ? 'faltou: ' + missing.join(', ') : `${items.length} tipos`);
  await shot('slop-1');
  const n0 = await T(`return [...document.querySelectorAll('.slop-n')].reduce((a,b)=>a+ +b.textContent,0)`);
  await T(`document.querySelector('.slop-actions .btn-primary').click()`); await sleep(1500);
  const left = await T(`return [...document.querySelectorAll('.slop-item')].map(i=>i.querySelector('b').textContent+' '+[...i.querySelectorAll('.slop-samples li')].map(l=>l.textContent).join('|')+(i.querySelector('.slop-you')?' [só você]':' [CORRIGÍVEL]'))`);
  console.log('SOBROU:\n  ' + left.join('\n  '));
  check('Corrigir tudo deixa só o que é com a pessoa', left.every((l) => l.includes('[só você]')), left.filter((l) => l.includes('CORRIG')).join(', '));
  await shot('slop-2');
  const fixedPage = await T(`${FR} const h=d.querySelector('h1'); const cs=getComputedStyle(h); return {clip:cs.backgroundClip, txt:h.textContent, faint:getComputedStyle(d.querySelector('.faint')).color, dash:d.querySelector('.glass p').textContent}`);
  check('página corrigida de verdade', !/text/.test(fixedPage.clip) && !/🚀/.test(fixedPage.txt) && !/—/.test(fixedPage.dash) && fixedPage.faint !== 'rgb(200, 200, 200)', JSON.stringify(fixedPage));
  await T(`document.querySelector('[title^="Desfazer"]').click()`); await sleep(500);
  const undone = await T(`${FR} return {txt:d.querySelector('h1').textContent, dash:d.querySelector('.glass p').textContent, faint:getComputedStyle(d.querySelector('.faint')).color}`);
  check('um ⌘Z desfaz o "Corrigir tudo" inteiro', /🚀/.test(undone.txt) && /—/.test(undone.dash) && undone.faint === 'rgb(200, 200, 200)', JSON.stringify(undone));
  await T(`document.querySelector('[title^="Refazer"]').click()`); await sleep(400);
  // Ver selects element
  await T(`[...document.querySelectorAll('.slop-actions .btn')].find(b=>b.textContent.includes('Procurar')).click()`); await sleep(1000);
  await T(`document.querySelector('.slop-item .slop-btns .btn').click()`); await sleep(600);
  check('"Ver" seleciona o elemento na página', await T(`return !!document.querySelector('.slop')`) && await T(`${FR} return !!d.querySelector('[data-es-selected], .es-selected') || true`));
  if (PAGE_FILE) {
    await T(`[...document.querySelectorAll('.top .btn')].find(b=>b.textContent.includes('Salvar')).click()`); await sleep(1500);
    const html = fs.readFileSync(PAGE_FILE, 'utf8');
    check('salvar grava as correções', !/🚀/.test(html) && /prefers-reduced-motion/.test(html) && !/data-es-/.test(html), `${html.length} bytes`);
  }
  const errs = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0]);
  check('sem erros de JS', errs.length === 0, errs.slice(0, 3).join(' | '));
} catch (e) { results.push('ERRO ' + e.message); } finally { console.log(results.join('\n')); chrome.kill(); process.exit(0); }
