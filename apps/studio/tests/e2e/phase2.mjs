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
  await sleep(500);
  const openSection = (name) => ev(`const h=[...document.querySelectorAll('.ins-section-toggle')].find(x=>x.textContent.includes(${JSON.stringify(name)})); if(h&&h.getAttribute('aria-expanded')==='false') h.click(); return !!h`);
  const clickBtn = (sel, text) => ev(`const b=[...document.querySelectorAll(${JSON.stringify(sel)})].find(x=>x.textContent.includes(${JSON.stringify(text)})||x.title===${JSON.stringify(text)}); if(!b) return false; b.click(); return true`);
  const css = (sel, prop) => ev(`${FR} const e=d.querySelector(${JSON.stringify(sel)}); return e?getComputedStyle(e).getPropertyValue(${JSON.stringify(prop)}):'(sem elemento)'`);

  // select card c2 (click card text once → card)
  const t = await rectIn('#c2 p');
  await click(t.x + 6, t.cy);
  check('card selecionado', /Card/.test(await ev(`return document.querySelector('.ins-title').textContent`)));
  check('painel Recorte existe', await openSection('Recorte'));
  await sleep(150);
  check('clicar Chanfro', await clickBtn('.clip-grid button', 'Chanfro'));
  await sleep(300);
  const cp = await css('#c2', 'clip-path');
  check('chanfro aplica clip-path', cp.startsWith('polygon'), cp.slice(0, 50));
  await shot('p2-01-chanfro');
  check('opção Só o fundo existe', await ev(`const b=[...document.querySelectorAll('.seg button')].find(x=>x.textContent==='Só o fundo'); if(!b) return false; b.click(); return true`));
  await sleep(400);
  const sc = await ev(`${FR} const c=d.querySelector('#c2'); const l=c.querySelector(':scope > [data-esfx="bg"]'); return {layer: !!l, layerClip: l? getComputedStyle(l).clipPath.slice(0,20):'', cardClip: getComputedStyle(c).clipPath, cardBg: getComputedStyle(c).backgroundColor, layerBg: l? getComputedStyle(l).backgroundColor:''}`);
  check('só o fundo: camada de fundo criada e recortada', sc.layer && sc.layerClip.startsWith('polygon'), JSON.stringify(sc));
  check('só o fundo: card e texto sem recorte', sc.cardClip === 'none' && sc.cardBg === 'rgba(0, 0, 0, 0)');
  await shot('p2-01b-so-fundo');
  await ev(`document.querySelector('.ins-crumbs button')?.click()`); await sleep(250);
  const cr = await rectIn('#c2'); await click(cr.x + cr.w - 30, cr.y + cr.h - 14);
  const lb = await ev(`return document.querySelector('.ins-title')?.textContent||''`);
  check('card com fundo separado continua clicável pelo fundo', /Card · c2/.test(lb), lb);
  await ev(`[...document.querySelectorAll('.seg button')].find(x=>x.textContent==='Card inteiro').click()`); await sleep(400);
  const sc2 = await ev(`${FR} const c=d.querySelector('#c2'); return {layer: !!c.querySelector(':scope > [data-esfx="bg"]'), clip: getComputedStyle(c).clipPath.slice(0,20), bg: getComputedStyle(c).backgroundColor}`);
  check('voltar para card inteiro devolve o fundo', !sc2.layer && sc2.clip.startsWith('polygon') && sc2.bg !== 'rgba(0, 0, 0, 0)', JSON.stringify(sc2));

  check('esmaecer embaixo', await ev(`const b=[...document.querySelectorAll('.seg button')].find(x=>x.title==='Embaixo'); if(!b) return false; b.click(); return true`));
  await sleep(300);
  const mk = await ev(`${FR} const e=d.querySelector('#c2'); const cs=getComputedStyle(e); return cs.maskImage||cs.webkitMaskImage`);
  check('esmaecer usa máscara', /gradient/.test(mk), String(mk).slice(0, 50));

  await clickBtn('.clip-grid button', 'Furo'); await sleep(300);
  const mk2 = await ev(`${FR} const cs=getComputedStyle(d.querySelector('#c2')); return cs.maskImage||cs.webkitMaskImage`);
  check('furo usa máscara radial', /radial/.test(mk2), String(mk2).slice(0, 50));
  const cp2 = await css('#c2', 'clip-path');
  check('furo tira o clip-path anterior', cp2 === 'none', cp2);
  await shot('p2-02-furo');

  await ev(`document.querySelector('[title^="Desfazer"]').click()`); await sleep(300);
  const mk3 = await ev(`${FR} const cs=getComputedStyle(d.querySelector('#c2')); return cs.maskImage||cs.webkitMaskImage`);
  check('desfazer volta para o esmaecer', /linear/.test(mk3), String(mk3).slice(0, 40));

  // section transitions
  await ev(`${FR} `); 
  await ev(`[...document.querySelectorAll('.layer')].find(l=>l.textContent.includes('Seção · cards')).click()`); await sleep(300);
  check('seção selecionada', /Seção/.test(await ev(`return document.querySelector('.ins-title').textContent`)));
  check('painel Transição existe', await openSection('Transição'));
  await sleep(150);
  await ev(`const ed=[...document.querySelectorAll('.edge-editor')][1]; [...ed.querySelectorAll('.link-btn')].find(b=>b.textContent.includes('adicionar')).click()`); await sleep(400);
  const edge1 = await ev(`${FR} const e=d.querySelector('#cards > [data-esfx="edge"][data-edge="bottom"]'); return e? e.style.background : null`);
  check('degradê embaixo criado', !!edge1 && /linear-gradient/.test(edge1), String(edge1).slice(0, 60));
  await ev(`const ed=[...document.querySelectorAll('.edge-editor')][1]; [...ed.querySelectorAll('.edge-grid button')].find(b=>b.title==='Onda').click()`); await sleep(400);
  const edge2 = await ev(`${FR} return !!d.querySelector('#cards > [data-esfx="edge"][data-edge="bottom"] svg path')`);
  check('trocar para onda vira SVG', edge2);
  const pos = await css('#cards', 'position');
  check('seção ficou relativa', pos === 'relative', pos);
  await shot('p2-03-onda');

  // decorative shape
  await ev(`[...document.querySelectorAll('.tabs button')].find(b=>b.textContent.includes('Adicionar')).click()`); await sleep(200);
  await clickBtn('.shape-grid button', 'Brilho'); await sleep(400);
  const sh = await ev(`${FR} const e=d.querySelector('#cards > [data-esfx="shape"]'); return e? e.getAttribute('data-shape') : null`);
  check('forma Brilho entra na seção', sh === 'glow', String(sh));
  const lbl = await ev(`return document.querySelector('.ins-title')?.textContent||''`);
  check('forma fica selecionada', /Forma/.test(lbl), lbl);
  await shot('p2-04-forma');

  // save
  if (PAGE_FILE) {
    await ev(`[...document.querySelectorAll('.btn-primary')].find(b=>b.textContent.includes('Salvar')).click()`);
    await sleep(800);
    const html = fs.readFileSync(PAGE_FILE, 'utf8');
    check('salvo com recorte/transição/forma', /data-esfx-fade|data-esfx-clip/.test(html) && /data-esfx="edge"/.test(html) && /data-esfx="shape"/.test(html));
    check('sem lixo do editor', !/data-es-[a-z]|__es_canvas|es-edit/.test(html), (html.match(/data-es-[a-z]+|__es_canvas|es-edit/g) || []).slice(0, 3).join(','));
  }
  const errs = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0]);
  check('sem erros de JS', errs.length === 0, errs.slice(0, 2).join(' | '));
} catch (e) { results.push('ERRO ' + e.message); } finally { console.log(results.join('\n')); chrome.kill(); process.exit(0); }
