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
  await sleep(600);
  check('botão Seções saiu da barra de cima', !(await ev(`return !![...document.querySelectorAll('.top .btn')].find(b=>b.textContent.trim()==='Seções')`)));
  // expand to see top-level sections then click the swap icon on "duvidas"
  await ev(`[...document.querySelectorAll('.layer')].find(l=>l.textContent.trim()==='Seção')?.querySelector('.layer-caret')?.click()`); await sleep(300);
  const hasRow = await ev(`return !![...document.querySelectorAll('.layer')].find(l=>l.textContent.includes('duvidas'))`);
  check('camadas mostram a seção duvidas', hasRow);
  await ev(`[...document.querySelectorAll('.layer')].find(l=>l.textContent.includes('duvidas')).querySelector('.layer-swap').click()`); await sleep(1200);
  const shelf = await ev(`return document.querySelector('.lib-cats button.on')?.textContent||''`);
  check('abre direto em Perguntas', /Perguntas/.test(shelf), shelf);
  const head = await ev(`return document.querySelector('.lib-head')?.textContent||''`);
  check('diz qual seção está trocando', /duvidas/.test(head), head.slice(0, 80));
  const origId = await ev(`${FR} return !!d.querySelector('#duvidas')`);
  await ev(`document.querySelector('.lib-pick').click()`); await sleep(700);
  const pv1 = await ev(`${FR} return {orig: !!d.querySelector('#duvidas'), esb: d.querySelectorAll('section[data-esb]').length, bar: !!document.querySelector('.pv-bar'), name: document.querySelector('.pv-name strong')?.textContent}`);
  check('Visualizar troca a seção na página', origId && !pv1.orig && pv1.esb === 1 && pv1.bar, JSON.stringify(pv1));
  await shot('pv-1');
  await ev(`document.querySelector('.pv-bar [title^="Próxima"]').click()`); await sleep(600);
  const pv2 = await ev(`${FR} return {esb: d.querySelectorAll('section[data-esb]').length, name: document.querySelector('.pv-name strong')?.textContent, id: d.querySelector('section[data-esb]')?.getAttribute('data-esb')}`);
  check('› passa para a próxima opção', pv2.esb === 1 && pv2.name !== pv1.name, JSON.stringify(pv2));
  await shot('pv-2');
  await ev(`[...document.querySelectorAll('.pv-bar .btn')].find(b=>b.textContent.includes('Cancelar')).click()`); await sleep(500);
  const c = await ev(`${FR} return {orig: !!d.querySelector('#duvidas'), esb: d.querySelectorAll('section[data-esb]').length, bar: !!document.querySelector('.pv-bar')}`);
  check('Cancelar devolve a seção original', c.orig && c.esb === 0 && !c.bar, JSON.stringify(c));
  // approve flow via inspector button
  const r = await rectIn('#duvidas'); 
  await ev(`[...document.querySelectorAll('.layer')].find(l=>l.textContent.includes('duvidas')).click()`); await sleep(300);
  check('inspetor tem Trocar seção', await ev(`return !![...document.querySelectorAll('.ins-section-actions .btn')].find(b=>b.textContent.includes('Trocar'))`));
  await ev(`[...document.querySelectorAll('.ins-section-actions .btn')].find(b=>b.textContent.includes('Trocar')).click()`); await sleep(1100);
  await ev(`document.querySelector('.lib-pick').click()`); await sleep(600);
  await ev(`[...document.querySelectorAll('.pv-bar .btn')].find(b=>b.textContent.includes('Aprovar')).click()`); await sleep(500);
  const a = await ev(`${FR} return {orig: !!d.querySelector('#duvidas'), esb: d.querySelectorAll('section[data-esb]').length, undo: !document.querySelector('[title^="Desfazer"]').disabled}`);
  check('Aprovar mantém a nova e pode desfazer', !a.orig && a.esb === 1 && a.undo, JSON.stringify(a));
  await ev(`document.querySelector('[title^="Desfazer"]').click()`); await sleep(400);
  check('desfazer volta a original', await ev(`${FR} return !!d.querySelector('#duvidas') && !d.querySelector('section[data-esb]')`));
  // floating toolbar swap button + double click on section background
  await ev(`[...document.querySelectorAll('.layer')].find(l=>l.textContent.includes('precos')).click()`); await sleep(400);
  const swapVisible = await ev(`${FR} const host=[...d.documentElement.children].find(n=>n.shadowRoot); const b=host.shadowRoot.querySelector('.bar .swap'); return b && !b.classList.contains('hidden')`);
  check('barrinha da seção mostra "Trocar"', swapVisible);
  // save to gallery
  const g0 = (await (await fetch('http://127.0.0.1:4174/api/library')).json()).blocks.length;
  await ev(`[...document.querySelectorAll('.ins-section-actions .btn')].find(b=>b.textContent.includes('galeria')).click()`); await sleep(900);
  const g1 = (await (await fetch('http://127.0.0.1:4174/api/library')).json()).blocks.length;
  check('Salvar na galeria guarda a seção', g1 === g0 + 1, `${g0} → ${g1}`);
  await ev(`[...document.querySelectorAll('.ins-section-actions .btn')].find(b=>b.textContent.includes('Trocar')).click()`); await sleep(1000);
  await ev(`[...document.querySelectorAll('.lib-cats button')].find(b=>b.textContent.includes('galeria')).click()`); await sleep(1500);
  check('Minha galeria lista a seção salva', (await ev(`return document.querySelectorAll('.lib-card').length`)) >= 1);
  await shot('pv-gallery');
  // cleanup the gallery item we created
  const lib = await (await fetch('http://127.0.0.1:4174/api/library')).json();
  await fetch('http://127.0.0.1:4174/api/library/block/' + lib.blocks[0].id, { method: 'DELETE' });
  const errs = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0]);
  check('sem erros de JS', errs.length === 0, errs.slice(0, 3).join(' | '));
} catch (e) { results.push('ERRO ' + e.message); } finally { console.log(results.join('\n')); chrome.kill(); process.exit(0); }
