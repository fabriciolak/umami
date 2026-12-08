// Vídeo no scroll: seleciona a seção, Efeitos → Vídeo no scroll, sobe um vídeo, espera o ffmpeg, Ver rola o vídeo, salva limpo.
// uso: node scrollvideo.mjs <url do editor> <arquivo da página> <vídeo.mp4>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.dirname(new URL(import.meta.url).pathname);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL_ = process.argv[2] || 'http://127.0.0.1:4174/?file=landing.html';
const PAGE_FILE = process.argv[3];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, [
  '--headless=new', '--remote-debugging-port=9334', `--user-data-dir=${OUT}/chrome-prof-sv`, '--window-size=1440,900',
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

const T = (s) => ev(s).catch((e) => { throw new Error(s.slice(0, 140) + " :: " + e.message); });
const metaClick = async (x, y) => {
  await mouse('mouseMoved', x, y, { buttons: 0 });
  await mouse('mousePressed', x, y, { modifiers: 1 });
  await mouse('mouseReleased', x, y, { modifiers: 1 });
  await sleep(400);
};
const VIDEO = process.argv[4];
try {
  await connect(); await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('DOM.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: URL_ });
  for (let i = 0; i < 60; i++) { await sleep(250); if (await ev(`return !!document.querySelector('.layers .layer')`).catch(() => false)) break; }
  await sleep(600);
  await T(`[...document.querySelectorAll('.layer')].filter(l=>l.textContent.trim()==='Seção')[0].click()`); await sleep(500);
  await T(`[...document.querySelectorAll('.ins-tabs button')].find(b=>b.textContent.startsWith('Efeitos')).click()`); await sleep(300);
  const has = await T(`return [...document.querySelectorAll('.fx-card b')].map(b=>b.textContent).includes('Vídeo no scroll')`);
  check('"Vídeo no scroll" aparece entre os efeitos de seção', has);
  await T(`[...document.querySelectorAll('.fx-card')].find(c=>c.textContent.includes('Vídeo no scroll')).click()`); await sleep(800);
  check('mostra o botão Subir vídeo', await T(`return !!document.querySelector('.fx-video label.btn') && document.querySelector('.fx-video label.btn').textContent.includes('Subir vídeo')`));
  const { root } = await cdp('DOM.getDocument', { depth: -1 });
  const { nodeId } = await cdp('DOM.querySelector', { nodeId: root.nodeId, selector: '.fx-video input[type=file]' });
  await cdp('DOM.setFileInputFiles', { nodeId, files: [VIDEO] });
  let sawProgress = false;
  for (let i = 0; i < 240; i++) {
    await sleep(500);
    const st = await T(`return {p: document.querySelector('.fx-video-progress')?.textContent || '', thumb: !!document.querySelector('.fx-video-thumb'), err: document.querySelector('.fx-video-err')?.textContent || ''}`);
    if (st.p) { if (!sawProgress) await shot('scrollvideo-1'); sawProgress = true; }
    if (st.err) { check('sem erro na conversão', false, st.err); break; }
    if (st.thumb) break;
  }
  check('mostra o progresso (enviando / preparando)', sawProgress);
  const attr = await T(`${FR} return d.querySelector('[data-esfx-effect*="scroll-video"]')?.getAttribute('data-esfx-effect') || ''`);
  check('grava o vídeo no efeito', /\.estudio\/uploads\/vid_/.test(attr), attr.slice(0, 120));
  check('mostra a miniatura do vídeo', await T(`return document.querySelector('.fx-video-thumb')?.naturalWidth > 0`));
  await sleep(4500); // deixa o "Testar" automático terminar
  const bg = await T(`${FR} const s=d.querySelector('[data-esfx-effect*="scroll-video"]'); return s.style.backgroundImage`);
  check('a capa vira o fundo da seção (modo Editar)', /vid_.*\.jpg/.test(bg), bg);
  await T(`[...document.querySelectorAll('.seg button')].find(b=>b.textContent.includes('Ver')).click()`); await sleep(1500);
  await T(`${FR} const s=d.querySelector('[data-esfx-effect*="scroll-video"]'); const top=s.parentElement.parentElement.getBoundingClientRect().top + f.contentWindow.scrollY; f.contentWindow.scrollTo(0, top + f.contentWindow.innerHeight * 1.5)`);
  let t = 0;
  for (let i = 0; i < 20 && !(t > 0); i++) { await sleep(400); t = await T(`${FR} return d.querySelector('video[data-esfx-rt]')?.currentTime || 0`); }
  await shot('scrollvideo-2');
  check('no Ver o vídeo anda com a rolagem', t > 0.5, `currentTime=${t.toFixed?.(2)}`);
  await T(`[...document.querySelectorAll('.seg button')].find(b=>b.textContent.includes('Editar')).click()`); await sleep(600);
  check('voltar a Editar desliga e devolve a seção', await T(`${FR} return d.querySelectorAll('[data-esfx-rt]').length === 0 && !!d.querySelector('[data-esfx-effect*="scroll-video"]').parentElement.matches('body, main, div, article')`));
  if (PAGE_FILE) {
    await T(`[...document.querySelectorAll('.top .btn')].find(b=>b.textContent.includes('Salvar')).click()`); await sleep(1500);
    const html = fs.readFileSync(PAGE_FILE, 'utf8');
    check('salvar grava efeito + capa + motor, sem restos', /scroll-video/.test(html) && /vid_[a-z0-9]+\.jpg/.test(html) && /data-esfx-runtime/.test(html) && !/<[a-z][^>]*data-esfx-rt=/.test(html) && !/data-es-/.test(html) && !/<video/.test(html), `${html.length} bytes`);
  }
  const errs = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0]);
  check('sem erros de JS', errs.length === 0, errs.slice(0, 3).join(' | '));
} catch (e) { results.push('ERRO ' + e.message); } finally { console.log(results.join('\n')); chrome.kill(); process.exit(0); }
