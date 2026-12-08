// Ajustes: cadeado trava o que está dentro, Editar/Ver com cor + aviso no Ver, pedágio na direita, aviso de atualização.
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

const toCanvasSelectNone = async () => {
  await ev(`const f=document.querySelector('iframe[src*="/preview/"]'); f.contentWindow.postMessage({source:'estudio-editor', msg:{type:'SELECT', id:null}}, '*'); await new Promise(r=>setTimeout(r,400)); return 1`);
};
const toast = () => ev(`return [...document.querySelectorAll('.toast')].map(t=>t.textContent).join(' | ')`);
const bg = (sel) => ev(`const e=document.querySelector(${JSON.stringify(sel)}); return e?getComputedStyle(e).backgroundColor:null`);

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

  // 1) cadeado no card trava o que está dentro
  await rectIn('#cards');
  const c1 = await rectAt('#c1');
  await click(c1.x + 20, c1.cy);
  await ev(`document.querySelector('.ins-actions button').click()`);
  await sleep(300);
  const h3 = await rectAt('#c1 h3');
  await click(h3.x + 10, h3.cy); // 2º clique: entra no título
  const info = await ev(`return document.querySelector('.ins-actions button')?.title||''`);
  check('o título dentro do card travado aparece travado junto', /Travado junto com/.test(info), info);
  await drag(h3.x + 10, h3.cy, h3.x + 70, h3.cy + 50);
  check('e não sai do lugar ao arrastar', (await tr('#c1 h3')) === 'none', await tr('#c1 h3'));
  await shot('ux-1-cadeado');
  // destravar o card libera
  await ev(`[...document.querySelectorAll('.layer')].find(l=>l.textContent.trim().startsWith('Card · c1')).click()`); // pela lista de Camadas
  await sleep(300);
  await ev(`document.querySelector('iframe[src*="/preview/"]').contentWindow.focus()`);
  await key('KeyL', 'l', META | SHIFT);
  await sleep(200);
  check('destravar o card tira o cadeado', (await ev(`${FR} return d.querySelector('#c1').getAttribute('data-eslock')`)) === null);

  // 2) seção: travar tudo
  await sleep(900); // a seleção pela lista rola a página suavemente
  const s = await rectAt('#cards');
  await click(s.x + 8, s.y + 6);
  const tip = await ev(`return document.querySelector('.ins-actions button')?.title||''`);
  check('na seção, o cadeado explica "só o fundo travado"', /Só o fundo/.test(tip), tip);
  await ev(`document.querySelector('.ins-actions button').click()`);
  await sleep(300);
  const c2 = await rectAt('#c2');
  await drag(c2.cx, c2.cy, c2.cx + 50, c2.cy + 40);
  check('seção travada: os cards de dentro não saem do lugar', (await tr('#c2')) === 'none', await tr('#c2'));
  await click(s.x + 8, s.y + 6);
  await ev(`document.querySelector('.ins-actions button').click()`);
  await sleep(300);

  // 3) Editar/Ver: cores diferentes, aviso no Ver
  check('Editar ligado é azul', (await bg('.mode-switch .m-edit')) === 'rgb(37, 99, 235)', await bg('.mode-switch .m-edit'));
  check('tem a divisória entre Editar e Ver', await ev(`return !!document.querySelector('.mode-switch .mode-div')`));
  await ev(`document.querySelector('.mode-switch .m-view').click()`);
  await sleep(800);
  check('Ver ligado é verde', (await bg('.mode-switch .m-view')) === 'rgb(5, 150, 105)', await bg('.mode-switch .m-view'));
  check('no Ver aparece a faixa "Modo Ver"', /Modo Ver/.test(await ev(`return document.querySelector('.view-banner')?.textContent||''`)));
  const t = await rectAt('h1');
  await mouse('mouseMoved', t.cx, t.cy, { buttons: 0 });
  await mouse('mousePressed', t.cx, t.cy, { clickCount: 1 });
  await mouse('mouseReleased', t.cx, t.cy, { clickCount: 1 });
  await mouse('mousePressed', t.cx, t.cy, { clickCount: 2 });
  await mouse('mouseReleased', t.cx, t.cy, { clickCount: 2 });
  await sleep(500);
  check('clique duplo no Ver avisa para ir ao Editar', /modo Ver/.test(await toast()), await toast());
  await shot('ux-2-ver');
  await ev(`document.querySelector('.view-banner .btn').click()`);
  await sleep(600);
  check('o botão da faixa volta para Editar', await ev(`return document.querySelector('.mode-switch .m-edit').classList.contains('on')`));

  // 4) pedágio na direita: com algo selecionado é uma barrinha; sem nada, aparece inteiro
  check('com algo selecionado o pedágio é só uma barrinha', await ev(`return !!document.querySelector('.right .pd-bar') && !document.querySelector('.right .pd')`));
  await ev(`document.querySelector('.right .pd-bar').click()`);
  await sleep(200);
  check('clicar na barrinha abre o pedágio por cima do inspetor', await ev(`return !!document.querySelector('.right .pd.is-float')`));
  await key('Escape', 'Escape');
  await key('Escape', 'Escape');
  await key('Escape', 'Escape');
  await ev(`document.querySelector('.right .pd.is-float .pd-min')?.click()`);
  await toCanvasSelectNone();
  check('pedágio aparece na barra da direita com os 4 itens', (await ev(`return document.querySelectorAll('.right .pd li').length`)) === 4);
  await ev(`const a=document.querySelector('.right .pd .pd-go'); a.removeAttribute('href'); a.click()`);
  await sleep(200);
  check('clicar num item marca como pago', /1 de 4/.test(await ev(`return document.querySelector('.pd-progress')?.textContent||''`)));
  await shot('ux-3-pedagio');
  await ev(`document.querySelector('.pd-min').click()`);
  await sleep(200);
  check('dá para minimizar o pedágio', /1 de 4 pagos/.test(await ev(`return document.querySelector('.pd-bar')?.textContent||''`)));

  // 5) atualização
  const upd = await ev(`return document.querySelector('.upd-pill')?.textContent||''`);
  check('aviso de atualização aparece no canto de cima', /Atualização v\d/.test(upd), upd);
  await ev(`document.querySelector('.upd-pill').click()`);
  await sleep(300);
  check('mostra comandos para atualizar e o link do GitHub', /git pull/.test(await ev(`return document.querySelector('.upd-cmd')?.textContent||''`)) && (await ev(`return !!document.querySelector('.upd-pop a[href*="github.com"]')`)));
  await shot('ux-4-atualizacao');

  const errors = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0] || e.params.exceptionDetails.text);
  check('sem erros de JS', errors.length === 0, errors.slice(0, 3).join(' | '));
} catch (e) {
  results.push('ERRO ' + e.message);
} finally {
  console.log(results.join('\n'));
  chrome.kill();
  process.exit(0);
}
