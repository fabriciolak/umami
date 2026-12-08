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
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: URL_ });
  let ready = false;
  for (let i = 0; i < 60 && !ready; i++) {
    await sleep(250);
    ready = await ev(`return !!document.querySelector('.layers .layer')`).catch(() => false);
  }
  check('editor carrega e lista camadas', ready);
  await sleep(500);
  await shot('01-editor');

  const errors = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text);
  check('sem erros de JS no carregamento', errors.length === 0, errors.slice(0, 2).join(' | '));

  // 1) click a button
  const b = await rectIn('#ctaSim') || await rectIn('#cta');
  if (b) {
    await click(b.cx, b.cy);
    const t = await ev(`return document.querySelector('.ins-title')?.textContent||''`);
    check('clique no botão seleciona o botão', /Botão/.test(t), t);
  }

  // 2) find a card (box-like with shadow/bg, mid width) and click its inner text
  const cardSel = await ev(`${FR}
    const fx=d.querySelector('#c2'); if(fx){fx.setAttribute('data-e2e','card'); fx.querySelector('p').setAttribute('data-e2e','cardtext'); return true;}
    const cands=[...d.querySelectorAll('div,article,li')].filter(e=>{const cs=getComputedStyle(e);const r=e.getBoundingClientRect();return r.width>180&&r.width<700&&r.height>80&&(cs.boxShadow!=='none'||(cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&cs.backgroundColor!==getComputedStyle(e.parentElement).backgroundColor)||parseFloat(cs.borderTopWidth)>0)&&e.querySelector('h3,h4,p');});
    const c=cands[0]; if(!c) return null; c.setAttribute('data-e2e','card'); const t=c.querySelector('h3,h4,p'); t.setAttribute('data-e2e','cardtext'); return true;`);
  if (cardSel) {
    const t = await rectIn('[data-e2e=cardtext]');
    await click(t.x + 8, t.cy);
    const title1 = await ev(`return document.querySelector('.ins-title')?.textContent||''`);
    check('1º clique no texto do card seleciona o CARD', /^Card|^Bloco/.test(title1), title1);
    await click(t.x + 8, t.cy);
    const title2 = await ev(`return document.querySelector('.ins-title')?.textContent||''`);
    check('2º clique entra no texto', /Texto|Título/.test(title2), title2);
    await ev(`document.querySelector('.ins-crumbs button:nth-last-child(2)')?.click()`);
    await sleep(250);
    await shot('02-card-selecionado');

    // 3) resize card from the right edge: +80px, left edge must stay
    const c0 = await rectIn('[data-e2e=card]');
    await drag(c0.x + c0.w, c0.cy, c0.x + c0.w + 80, c0.cy);
    const c1 = await rectIn('[data-e2e=card]');
    check('esticar pela borda direita aumenta a largura', Math.abs(c1.w - c0.w - 80) < 6, `${Math.round(c0.w)} → ${Math.round(c1.w)}`);
    check('borda esquerda fica parada', Math.abs(c1.x - c0.x) < 4, `x ${Math.round(c0.x)} → ${Math.round(c1.x)}`);
    await shot('03-card-esticado');

    // 4) style change via inspector: shadow preset "Flutuando"
    await ev(`[...document.querySelectorAll('.ins-tabs button')].find(b=>b.textContent==='Estilo')?.click()`);
    await sleep(150);
    await ev(`const h=[...document.querySelectorAll('.ins-section-toggle')].find(x=>x.textContent.includes('Sombra')); if(h&&h.getAttribute('aria-expanded')==='false') h.click();`);
    await sleep(150);
    const shadowOk = await ev(`const b=[...document.querySelectorAll('.chips button')].find(x=>x.textContent.includes('Flutuando')); if(!b) return 'sem botão'; b.click(); await new Promise(r=>setTimeout(r,300)); ${FR} return getComputedStyle(d.querySelector('[data-e2e=card]')).boxShadow;`);
    check('sombra do inspetor aplica no card', /rgba/.test(shadowOk) && shadowOk.includes('60px'), String(shadowOk).slice(0, 60));
    const textUntouched = await ev(`${FR} return d.querySelector('[data-e2e=cardtext]').getAttribute('style')||''`);
    check('estilo do card não mexe no texto de dentro', textUntouched === '', textUntouched);

    // 5) rotate via handle
    const c2 = await rectIn('[data-e2e=card]');
    await drag(c2.cx, c2.y - 23, c2.x + c2.w + 40, c2.cy - 10);
    const rot = await ev(`${FR} return getComputedStyle(d.querySelector('[data-e2e=card]')).rotate`);
    check('bolinha de girar gira o card', rot && rot !== 'none', rot);
    await shot('04-card-girado');

    // 6) undo twice → rotate gone, shadow gone
    await ev(`document.querySelector('[title^="Desfazer"]').click()`);
    await sleep(200);
    const rotAfter = await ev(`${FR} return getComputedStyle(d.querySelector('[data-e2e=card]')).rotate`);
    check('desfazer remove o giro', rotAfter === 'none', rotAfter);
  } else check('achar um card na página', false);

  // 7) move by dragging the selected element
  const B2SEL = (await rectIn('#ctaSim')) ? '#ctaSim' : '#cta'; const b2 = await rectIn(B2SEL);
  await click(b2.cx, b2.cy);
  await drag(b2.cx, b2.cy, b2.cx + 40, b2.cy + 25);
  const tr = await ev(`${FR} return getComputedStyle(d.querySelector('${B2SEL}')).translate`);
  check('arrastar move o botão', /px/.test(tr), tr);

  // 8) insert a card from "Adicionar"
  const before = await ev(`${FR} return d.querySelectorAll('*').length`);
  await ev(`[...document.querySelectorAll('.tabs button')].find(b=>b.textContent.includes('Adicionar')).click()`);
  await sleep(150);
  await ev(`[...document.querySelectorAll('.add-grid button')].find(b=>b.textContent.includes('Card')).click()`);
  await sleep(400);
  const after = await ev(`${FR} return d.querySelectorAll('*').length`);
  const title = await ev(`return document.querySelector('.ins-title')?.textContent||''`);
  check('adicionar card insere e seleciona', after > before && /Card/.test(title), `${before} → ${after} · ${title}`);
  await shot('05-card-inserido');

  // 9) page background via body
  await ev(`[...document.querySelectorAll('.tabs button')].find(b=>b.textContent.includes('Site')).click()`);
  await sleep(200);
  const tokens = await ev(`return document.querySelectorAll('.token-row').length`);
  check('aba Site lista cores/fontes globais', tokens > 0, `${tokens} tokens`);
  await shot('06-site');

  // 10) inline text edit via double click
  const h = await rectIn('h1');
  if (h) {
    await mouse('mouseMoved', h.x + 10, h.cy, { buttons: 0 });
    await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: h.x + 10, y: h.cy, button: 'left', buttons: 1, clickCount: 1 });
    await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: h.x + 10, y: h.cy, button: 'left', buttons: 0, clickCount: 1 });
    await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: h.x + 10, y: h.cy, button: 'left', buttons: 1, clickCount: 2 });
    await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: h.x + 10, y: h.cy, button: 'left', buttons: 0, clickCount: 2 });
    await sleep(200);
    const editing = await ev(`${FR} return !!d.querySelector('[data-es-editing]')`);
    check('duplo clique no título abre edição de texto', editing);
    await cdp('Input.insertText', { text: 'XYZ ' });
    await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(200);
    const ht = await ev(`${FR} return d.querySelector('h1').textContent`);
    check('texto digitado entra no título', ht.includes('XYZ'), ht.slice(0, 60));
  }

  // 11) save and inspect file on disk
  if (PAGE_FILE) {
    await ev(`[...document.querySelectorAll('.btn-primary')].find(b=>b.textContent.includes('Salvar')).click()`);
    await sleep(800);
    const html = fs.readFileSync(PAGE_FILE, 'utf8');
    check('salvar grava o arquivo', html.includes('XYZ'));
    check('arquivo salvo sem lixo do editor', !/data-es-|__es_canvas|es-edit|data-e2e-x/.test(html), (html.match(/data-es-[\w-]+|__es_canvas|es-edit/g) || []).slice(0, 3).join(','));
  }
  const leaked = await ev(`${FR} return [f.contentWindow.__pageSawPointer||0, f.contentWindow.__pageSawClick||0]`).catch(()=>[0,0]);
  check('página não recebe cliques enquanto edita', leaked[0]===0 && leaked[1]===0, JSON.stringify(leaked));
  const errors2 = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0] || e.params.exceptionDetails.text);
  check('sem erros de JS no fim', errors2.length === 0, errors2.slice(0, 3).join(' | '));
} catch (e) {
  results.push('ERRO ' + e.message);
} finally {
  console.log(results.join('\n'));
  chrome.kill();
  process.exit(0);
}
