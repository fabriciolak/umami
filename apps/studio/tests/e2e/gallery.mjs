// Minha galeria: salvar (com CSS/efeitos), colar em OUTRA página, aplicar estilo, importar arquivo (limpo).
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
const FR = `const f=document.querySelector('iframe[src*="/preview/"]'); const fr=f.getBoundingClientRect(); const d=f.contentDocument;`;
const rectIn = (sel) => ev(`${FR} const e=d.querySelector(${JSON.stringify(sel)}); if(!e) return null; e.scrollIntoView({block:'center'}); await new Promise(r=>setTimeout(r,150)); const r=e.getBoundingClientRect(); return {x:fr.left+r.left,y:fr.top+r.top,w:r.width,h:r.height,cx:fr.left+r.left+r.width/2,cy:fr.top+r.top+r.height/2};`);
const URL2 = process.argv[4];
// the gallery is global (data/library.json): keep the real one and put it back at the end
const LIB_FILE = path.join(OUT, '../../data/library.json');
const LIB_BACKUP = fs.existsSync(LIB_FILE) ? fs.readFileSync(LIB_FILE, 'utf8') : null;
const EVIL = process.argv[5];
const lib = () => fetch('http://127.0.0.1:4174/api/library').then((r) => r.json()).then((d) => d.blocks);
const title = () => ev(`return document.querySelector('.ins-title')?.textContent||''`);
const waitReady = async () => {
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    if (await ev(`return !!document.querySelector('.layers .layer')`).catch(() => false)) return true;
  }
  return false;
};
const btn = (txt) => ev(`const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(${JSON.stringify(txt)})&&!b.disabled); if(!b) return false; b.click(); return true;`);

try {
  await connect();
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('DOM.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp('Page.navigate', { url: URL_ });
  check('editor carrega', await waitReady());
  await sleep(400);
  const n0 = (await lib()).length;

  // 1) card com movimento → Salvar na galeria
  await ev(`${FR} d.querySelector('#c1').setAttribute('data-esfx-motion', JSON.stringify({enter:'fade-up'}))`);
  const c1 = await rectIn('#c1');
  await click(c1.cx, c1.cy);
  check('seleciona o card', /^Card/.test(await title()), await title());
  await btn('Salvar na galeria');
  await sleep(700);
  const items = await lib();
  const it = items[0];
  check('salvou um item novo do tipo bloco', items.length === n0 + 1 && it.kind === 'block', `${items.length - n0} novo(s), ${it?.kind}`);
  check('o item leva o CSS dele e o efeito', /:where\(\[data-esg/.test(it.html) && /:is\(\.card\)\{/.test(it.html) && /data-esfx-motion/.test(it.html) && /--card:/.test(it.html), it.html.slice(0, 160));
  check('o item não leva lixo do editor', !/data-es-(id|internal)/.test(it.html));

  // 2) Salvar estilo (sem HTML)
  await btn('Salvar estilo');
  await sleep(700);
  const st = (await lib())[0];
  check('salvar estilo grava só visual + efeitos', st.kind === 'fx' && !st.html && st.fx?.motion?.includes('fade-up') && st.fx?.style?.['box-shadow'] !== undefined, JSON.stringify(st.fx || {}).slice(0, 100));

  // 3) a galeria aparece na aba Adicionar
  await ev(`[...document.querySelectorAll('.tabs button')].find(b=>b.textContent.includes('Adicionar')).click()`);
  await sleep(300);
  await ev(`[...document.querySelectorAll('.mg-shelves button')].find(b=>b.textContent.startsWith('Blocos')).click()`);
  await sleep(600);
  check('aba Adicionar mostra Minha galeria → Blocos', (await ev(`return document.querySelectorAll('.mg-item').length`)) >= 1);
  await shot('gal-1-painel');

  // 4) importar um arquivo "presente" cheio de armadilhas
  const { root } = await cdp('DOM.getDocument', { depth: -1, pierce: true });
  const { nodeId } = await cdp('DOM.querySelector', { nodeId: root.nodeId, selector: '.mg input[type=file]' });
  await cdp('DOM.setFileInputFiles', { nodeId, files: [EVIL] });
  await sleep(1000);
  const imp = (await lib())[0];
  check('importar arquivo .estudio.json adiciona na galeria', imp?.name === 'Presente' && imp.imported === true, imp?.name);
  check('importado vem limpo (sem script, onerror, javascript:, iframe, link estranho)', !/<script|onerror|onclick|javascript:|<iframe|evil\.example/i.test(imp?.html || ''), imp?.html);

  // 5) OUTRA página: colar o card salvo
  await cdp('Page.navigate', { url: URL2 });
  check('abre a outra página', await waitReady());
  await sleep(400);
  const own = await rectIn('#own');
  await click(own.cx, own.cy);
  await ev(`[...document.querySelectorAll('.tabs button')].find(b=>b.textContent.includes('Adicionar')).click()`);
  await sleep(300);
  await ev(`[...document.querySelectorAll('.mg-shelves button')].find(b=>b.textContent.startsWith('Blocos')).click()`);
  await sleep(500);
  await ev(`const it=[...document.querySelectorAll('.mg-item')].find(i=>i.querySelector('.mg-name').value.startsWith('Card')); it.querySelector('.mg-pick').click()`);
  await sleep(700);
  const look = await ev(`${FR} const n=d.querySelector('[data-esg]'); if(!n) return null; const cs=getComputedStyle(n); const o=getComputedStyle(d.querySelector('#own')); return {bg:cs.backgroundColor, r:cs.borderTopLeftRadius, sh:cs.boxShadow!=='none', pad:cs.paddingTop, own:o.backgroundColor, ownPad:o.paddingTop}`);
  check('card colado em outra página mantém o visual dele', look && look.bg === 'rgb(255, 255, 255)' && look.r === '18px' && look.sh && look.pad === '24px', JSON.stringify(look));
  check('e não bagunça o card da página nova', look && look.own === 'rgb(255, 0, 0)' && look.ownPad === '4px', JSON.stringify(look));
  await shot('gal-2-outra-pagina');

  // 6) aplicar o estilo salvo no card da página nova
  await sleep(900); // the inserted card scrolls into view smoothly
  const ownNow = await rectIn('#own');
  await click(ownNow.x + 30, ownNow.cy); // longe da bolinha de girar do card selecionado
  await ev(`[...document.querySelectorAll('.mg-shelves button')].find(b=>b.textContent.startsWith('Estilos')).click()`);
  await sleep(400);
  await ev(`document.querySelector('.mg-item .mg-pick').click()`);
  await sleep(600);
  const applied = await ev(`${FR} const o=d.querySelector('#own'); return {bg:getComputedStyle(o).backgroundColor, m:o.getAttribute('data-esfx-motion')}`);
  check('aplicar estilo da galeria muda visual + efeito', applied.bg === 'rgb(255, 255, 255)' && /fade-up/.test(applied.m || ''), JSON.stringify(applied));

  // 7) salvar a outra página: CSS e motor de efeitos vão junto
  if (PAGE_FILE) {
    await ev(`[...document.querySelectorAll('.btn-primary')].find(b=>b.textContent.includes('Salvar')).click()`);
    await sleep(1000);
    const html = fs.readFileSync(PAGE_FILE, 'utf8');
    check('página salva leva o card com o CSS dele e o motor de efeitos', /data-esg=/.test(html) && /:where\(\[data-esg/.test(html) && /data-esfx-runtime/.test(html));
  }
  const pwned = await ev(`${FR} return [window.__pwned||0, f.contentWindow.__pwned||0]`);
  check('nada do arquivo importado rodou', pwned[0] === 0 && pwned[1] === 0, JSON.stringify(pwned));
  const errors = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0] || e.params.exceptionDetails.text);
  check('sem erros de JS', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (e) {
  results.push('ERRO ' + e.message);
} finally {
  if (LIB_BACKUP !== null) fs.writeFileSync(LIB_FILE, LIB_BACKUP);
  console.log(results.join('\n'));
  chrome.kill();
  process.exit(0);
}
