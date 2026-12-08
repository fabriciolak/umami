// Revisão visual: a IA nunca viu o que fez. Aqui o servidor abre a página num Chrome invisível, encaixa a
// versão no lugar do elemento, tira um print e devolve para a IA olhar e corrigir ANTES de mostrar à pessoa.
// Sem Chrome na máquina (ou ESTUDIO_NO_REVIEW=1), a revisão é pulada e nada quebra.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export function findChrome() {
  const c = [
    process.env.ESTUDIO_CHROME,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean);
  return c.find((p) => { try { return fs.statSync(p).isFile(); } catch { return false; } }) || '';
}
export const reviewEnabled = () => !process.env.ESTUDIO_NO_REVIEW && !!findChrome();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function withChrome(fn) {
  const bin = findChrome();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'estudio-chrome-'));
  const child = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run',
    '--no-default-browser-check', '--hide-scrollbars', '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
  try {
    let port = 0;
    for (let i = 0; i < 100 && !port; i++) {
      await sleep(100);
      try { port = Number(fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]); } catch {}
    }
    if (!port) throw new Error('Chrome não abriu');
    const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    let seq = 0;
    const pend = new Map();
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
    const cdp = (method, params = {}) => new Promise((ok, no) => {
      const id = ++seq;
      pend.set(id, (d) => (d.error ? no(new Error(d.error.message)) : ok(d.result)));
      ws.send(JSON.stringify({ id, method, params }));
    });
    try { return await fn(cdp); } finally { ws.close(); }
  } finally {
    child.kill('SIGKILL');
    setTimeout(() => fs.rmSync(prof, { recursive: true, force: true }), 1500);
  }
}

/**
 * Abre `file` (html no disco), troca `selector` por `html` e salva o print do lugar em `outPng`.
 * @returns {Promise<boolean>} false se não deu para achar/mostrar o elemento
 */
export async function shotVariant({ file, selector, html, outPng, outPng2, timeoutMs = 30000 }) {
  const job = withChrome(async (cdp) => {
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
    await cdp('Page.enable');
    await cdp('Page.navigate', { url: pathToFileURL(file).href });
    await sleep(1800);
    const expr = `(async () => {
      const t = document.querySelector(${JSON.stringify(selector)});
      if (!t) return null;
      if (${JSON.stringify(html == null)}) { t.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 1200)); const r = t.getBoundingClientRect(); return r.width < 4 ? null : { x: r.left, y: r.top, w: r.width, h: r.height }; }
      const tpl = document.createElement('template'); tpl.innerHTML = ${JSON.stringify(String(html))}.trim();
      const nodes = [...tpl.content.childNodes].filter(n => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim()));
      t.replaceWith(...nodes);
      nodes.forEach(n => { if (n.nodeType !== 1) return; const ss = n.tagName === 'SCRIPT' ? [n] : [...n.querySelectorAll('script')];
        ss.forEach(o => { const s = document.createElement('script'); [...o.attributes].forEach(a => s.setAttribute(a.name, a.value)); s.textContent = o.textContent; o.replaceWith(s); }); });
      const el = nodes.find(n => n.nodeType === 1 && !['STYLE','SCRIPT'].includes(n.tagName));
      if (!el) return null;
      el.scrollIntoView({ block: 'center' });
      await new Promise(r => setTimeout(r, 1200));
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4 || getComputedStyle(el).visibility === 'hidden') return null;
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    })()`;
    const res = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    const r = res?.result?.value;
    if (!r) return false;
    const pad = Math.round(Math.max(60, Math.min(r.w, r.h) * 0.35));
    const x = Math.max(0, r.x - pad), y = Math.max(0, r.y - pad);
    const clip = { x, y, width: Math.min(1440 - x, r.w + pad * 2), height: Math.min(900 - y, r.h + pad * 2), scale: 1 };
    const shot = await cdp('Page.captureScreenshot', { format: 'png', clip });
    fs.writeFileSync(outPng, Buffer.from(shot.data, 'base64'));
    if (outPng2) {
      // o mesmo lugar depois de rolar um pouco: mostra o objeto girando/mudando junto com a página
      await cdp('Runtime.evaluate', { expression: 'window.scrollBy(0, Math.round(innerHeight * 0.45))' });
      await sleep(1300);
      const s2 = await cdp('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1440, height: 900, scale: 0.6 } });
      fs.writeFileSync(outPng2, Buffer.from(s2.data, 'base64'));
    }
    return true;
  });
  return Promise.race([job, sleep(timeoutMs).then(() => false)]).catch(() => false);
}

export const REVIEW_SYSTEM = `Você é diretor de arte revisando, pelo PRINT, um elemento que outro designer acabou de fazer para uma landing page.
1) Abra o print com a ferramenta Read (caminho no pedido) e olhe com atenção, como um cliente exigente olharia.
2) Compare com o pedido e com o padrão de estúdio: a forma é reconhecível de primeira e bem desenhada (nada de clip-art infantil)? O material parece o material pedido (luz, reflexo, relevo, espessura)? Ocupa o espaço certo, sem cortar e sem sobras estranhas? Não briga com o que fica por cima (ver "Por cima dele")? Combina com o site? Textos legíveis?
Você recebe 2 ou 3 prints: ANTES (o lugar como era), DEPOIS (com a versão nova) e, se for palco 3D, DEPOIS ROLANDO (a página um pouco mais abaixo, com o objeto girando/trocando de face). A versão nova tem que encaixar na MESMA composição do antes: mesma escala e posição, mesma luz e sombra de chão, mesmo clima, e continuar funcionando quando gira.
3) Se já estiver excelente, devolva o MESMO HTML. Se não, devolva o HTML corrigido e completo, mudando o necessário para ficar excelente (pode refazer a forma, a luz, o material, o enquadramento).
Saída: SOMENTE o HTML final, sem explicação, sem markdown, sem cercas de código.`;
