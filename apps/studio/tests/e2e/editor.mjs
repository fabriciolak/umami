// Dirige o editor (formato Site Editor) num Chromium headless e confere o básico:
// lista de seções, adicionar seção, propriedades, modo Conteúdo editando texto e nenhum erro na página.
// Uso: node editor.mjs http://127.0.0.1:4174 <id-do-workspace> [pasta-dos-prints]
import { createRequire } from 'node:module';

// require (e não import) para achar também o Playwright instalado fora do projeto
const { chromium } = createRequire(import.meta.url)('playwright');

const [BASE = 'http://127.0.0.1:4174', WS, OUT] = process.argv.slice(2);
if (!WS) {
  console.error('Uso: node editor.mjs <url-base> <id-do-workspace> [pasta-dos-prints]');
  process.exit(2);
}
const falhas = [];
const ok = (cond, msg) => (cond ? console.log('ok  ', msg) : (falhas.push(msg), console.log('FALHA', msg)));

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const erros = [];
p.on('pageerror', (e) => erros.push(e.message));
const shot = async (n) => OUT && p.screenshot({ path: `${OUT}/${n}.png` });

await p.goto(`${BASE}/?ws=${WS}&v=editor`);
await p.locator('.ed-sec').first().waitFor({ timeout: 15000 });
await p.waitForTimeout(500);
const antes = await p.locator('.ed-sec').count();
ok(antes > 0, `lista ${antes} seções`);
await shot('01-secoes');

await p.getByRole('button', { name: 'Adicionar seção' }).click();
await p.getByRole('menuitem', { name: /Duas colunas/ }).click();
await p.locator('.ed-props').waitFor();
ok(true, 'seção nova fica selecionada e abre as propriedades');
await p.getByRole('button', { name: 'Voltar para as seções' }).click();
await p.locator('.ed-sec').nth(antes).waitFor({ timeout: 3000 }).catch(() => {});
ok((await p.locator('.ed-sec').count()) === antes + 1, 'a seção nova entra na lista');
await shot('02-secao-nova');

await p.getByRole('button', { name: 'Adicionar elemento' }).click();
ok(await p.getByRole('dialog', { name: 'Adicionar elemento' }).isVisible(), 'menu de elementos abre');
await p.keyboard.press('Escape');

await p.getByRole('radio', { name: /Conteúdo/ }).click();
await p.locator('.ed-csec-head').first().click();
const campo = p.locator('.ed-csec-body input.ed-input, .ed-csec-body textarea.ed-input').first();
await campo.waitFor();
const id = (await campo.getAttribute('id'))?.replace(/^f-/, '');
await campo.fill('Texto trocado pelo teste');
await campo.blur();
await p.waitForTimeout(400);
const noCanvas = await p.frameLocator('iframe').locator(`[data-es-id="${id}"]`).innerText().catch(() => '');
ok(noCanvas.includes('Texto trocado pelo teste'), 'modo Conteúdo muda o texto na página');
ok(await p.getByText('Não salvo').isVisible(), 'mostra que há mudança não salva');
await shot('03-conteudo');

ok(erros.length === 0, `sem erro na página${erros.length ? `: ${erros.join(' | ')}` : ''}`);
await b.close();
process.exit(falhas.length ? 1 : 0);
