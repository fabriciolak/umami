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
  await sleep(500);
  const tab = (t) => ev(`[...document.querySelectorAll('.ins-tabs button')].find(b=>b.textContent.startsWith(${JSON.stringify(t)})).click()`);
  const chip = async (sectionTitle, label) => {
    const q = `[...document.querySelectorAll('.ins-section')].find(s=>s.querySelector('.ins-section-toggle').textContent.includes(${JSON.stringify(sectionTitle)}))`;
    await ev(`const sec=${q}; if(sec && sec.querySelector('.ins-section-toggle').getAttribute('aria-expanded')==='false') sec.querySelector('.ins-section-toggle').click();`);
    await sleep(200);
    return ev(`const sec=${q}; if(!sec) return 'sem seção'; const b=[...sec.querySelectorAll('.motion-chips button')].find(x=>x.textContent===${JSON.stringify(label)}); if(!b) return 'sem chip'; b.click(); return 'ok'`);
  };
  const anims = (sel) => ev(`${FR} const e=d.querySelector(${JSON.stringify(sel)}); return e? e.getAnimations({subtree:true}).length : -1`);

  // card c2: enter "Subir" + loop "Girar 3D" with floor shadow
  const t = await rectIn('#c2 p'); await click(t.x + 6, t.cy);
  await tab('Movimento'); await sleep(200);
  check('aba Movimento abre', !!(await ev(`return !!document.querySelector('.motion-bar')`)));
  check('escolher Subir', (await chip('aparecer', 'Subir')) === 'ok');
  await sleep(250);
  check('salva o movimento no elemento', /fade-up/.test(await ev(`${FR} return d.querySelector('#c2').getAttribute('data-esfx-motion')||''`)));
  check('testa sozinho ao escolher', (await anims('#c2')) > 0);
  { const r = await chip('loop', 'Girar 3D'); const tabs = await ev(`return [...document.querySelectorAll('.ins-tabs button')].map(b=>b.className+':'+b.textContent).join(',') + ' | ' + [...document.querySelectorAll('.ins-section-toggle')].map(x=>x.textContent).join(',')`); check('escolher loop Girar 3D', r === 'ok', r + ' :: ' + tabs); }
  await sleep(250);
  await ev(`const b=[...document.querySelectorAll('.seg button')].find(x=>x.textContent==='Sim' && x.closest('.row')?.textContent.includes('Sombra')); b&&b.click()`);
  await sleep(300);
  check('sombra no chão aparece no teste', await ev(`${FR} return !!d.querySelector('[data-esfx-rt="shadow"]')`));
  await shot('p3-01-card-girando');
  await sleep(4600);
  check('depois do teste o card volta ao normal', (await anims('#c2')) === 0 && !(await ev(`${FR} return !!d.querySelector('[data-esfx-rt]')`)));

  // h1: scroll "Curvar e sumir"
  const h = await rectIn('h1'); await click(h.x + 10, h.cy);
  const hlabel = await ev(`return document.querySelector('.ins-title').textContent`);
  if (!/Título|Texto/.test(hlabel)) { await click(h.x + 10, h.cy); }
  await tab('Movimento'); await sleep(200);
  const origH1 = await ev(`${FR} return d.querySelector('h1').innerHTML`);
  check('texto tem Curvar e sumir', (await chip('scroll', 'Curvar e sumir')) === 'ok');
  await sleep(500);
  check('teste separa as letras', (await ev(`${FR} return d.querySelectorAll('h1 [data-esfx-rt="split"]').length`)) > 5);
  await sleep(4600);
  check('depois do teste o texto volta igual', (await ev(`${FR} return d.querySelector('h1').innerHTML`)) === origH1);

  // Ver mode
  await ev(`[...document.querySelectorAll('.seg button')].find(b=>b.textContent.includes('Ver')).click()`); await sleep(600);
  const splitN = await ev(`${FR} return d.querySelectorAll('h1 [data-esfx-rt="split"]').length`);
  check('modo Ver liga os efeitos', splitN > 5, splitN + ' letras');
  await ev(`${FR} f.contentWindow.scrollTo(0, 260)`); await sleep(400);
  const op = await ev(`${FR} const s=d.querySelectorAll('h1 [data-esfx-rt="split"]'); return getComputedStyle(s[Math.floor(s.length/2)]).opacity`);
  check('rolar faz as letras sumirem', parseFloat(op) < 1, 'opacidade ' + op);
  await shot('p3-02-curvar');
  await ev(`${FR} f.contentWindow.scrollTo(0, 0)`);
  await ev(`[...document.querySelectorAll('.seg button')].find(b=>b.textContent.includes('Editar')).click()`); await sleep(400);
  check('voltar a Editar desliga tudo', (await ev(`${FR} return d.querySelector('h1').innerHTML`)) === origH1);

  // save + standalone
  await ev(`[...document.querySelectorAll('.btn-primary')].find(b=>b.textContent.includes('Salvar')).click()`); await sleep(900);
  const html = fs.readFileSync(PAGE_FILE, 'utf8');
  check('salvo com movimento + motor embutido', /data-esfx-motion/.test(html) && /<script data-esfx-runtime/.test(html));
  check('salvo sem restos do teste', !/data-esfx-rt|data-es-[a-z]/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')));
  await cdp('Page.navigate', { url: 'file://' + PAGE_FILE }); await sleep(1500);
  const pub = await ev(`return { fx: !!window.StudioFX, running: !!window.StudioFX?.running, anims: document.querySelector('#c2').getAnimations({subtree:true}).length, letters: document.querySelectorAll('h1 [data-esfx-rt]').length }`);
  check('página publicada roda sozinha (sem editor)', pub.fx && pub.running && pub.anims > 0 && pub.letters > 5, JSON.stringify(pub));
  await shot('p3-03-publicada');
  const errs = events.filter((e) => e.method === 'Runtime.exceptionThrown').map((e) => e.params.exceptionDetails.exception?.description?.split('\n')[0]);
  check('sem erros de JS', errs.length === 0, errs.slice(0, 3).join(' | '));
} catch (e) { results.push('ERRO ' + e.message); } finally { console.log(results.join('\n')); chrome.kill(); process.exit(0); }
