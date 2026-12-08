// Dirige o editor num Chromium headless e confere o básico: camadas, inserir seção e elemento,
// selecionar um texto (Design com tipografia), Dados da página, zoom, chat da IA (motor Terminal,
// respondido pelo próprio teste, sem gastar token), visão de cliente e nenhum erro.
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
const frame = p.frameLocator('.pl-frame iframe');
const antes = await p.locator('.ed-sec').count();
ok(antes > 0, `camadas listam ${antes} seções`);
await shot('01-camadas');

await p.getByRole('button', { name: 'Adicionar seção' }).click();
await p.getByRole('menuitem', { name: /Duas colunas/ }).click();
await p.locator('.pl-el').waitFor();
ok(await p.getByRole('tab', { name: 'Design' }).getAttribute('aria-selected') === 'true', 'seção nova fica selecionada com a aba Design');
await p.locator('.ed-sec').nth(antes).waitFor({ timeout: 3000 }).catch(() => {});
ok((await p.locator('.ed-sec').count()) === antes + 1, 'a seção nova entra nas camadas');

await p.getByRole('button', { name: 'Inserir', exact: true }).click();
const h2Antes = await frame.locator('h2').count();
await p.locator('.pl-tile', { hasText: 'Título' }).click();
await p.waitForTimeout(300);
ok((await frame.locator('h2').count()) === h2Antes + 1, 'painel Inserir põe um título na página');
await shot('02-inserir');

const h2 = frame.locator('h2').first();
await h2.scrollIntoViewIfNeeded();
await h2.click();
await p.waitForTimeout(300);
await h2.click();
await p.waitForTimeout(400);
ok(/Título/.test(await p.locator('.pl-el-txt').innerText()), 'clicar no título seleciona o texto');
ok(await p.locator('.ins-section-toggle', { hasText: 'Texto' }).first().isVisible(), 'Design mostra a tipografia do texto');
await shot('03-texto');

await p.getByRole('tab', { name: 'Dados da página' }).click();
const titulo = p.getByRole('textbox', { name: 'Título' });
await titulo.fill('Título trocado pelo teste');
await titulo.blur();
await p.waitForTimeout(400);
const docTitle = await p.locator('.pl-frame iframe').evaluate((f) => f.contentDocument?.title);
ok(docTitle === 'Título trocado pelo teste', 'Dados da página muda o <title>');
await shot('04-dados');

// chat da IA: pedido para o título selecionado, respondido aqui como se fosse o terminal, e descartado
await p.getByRole('tab', { name: 'IA' }).click();
const motorAntes = await p.getByLabel('Motor da IA').inputValue();
await p.getByLabel('Motor da IA').selectOption('terminal');
const pedido = p.waitForResponse((r) => r.url().endsWith('/api/agent/request'));
await p.getByLabel('Pedido para a IA').fill('Teste: só responda');
await p.keyboard.press('Enter');
const { id: job } = await (await pedido).json();
await p.request.post(`${BASE}/api/agent/reply`, { data: { id: job, html: '<h2>Título do teste</h2>' } });
await p.locator('.pl-msg.ia', { hasText: 'Pronto' }).waitFor({ timeout: 5000 }).catch(() => {});
ok(await p.locator('.pl-msg.ia', { hasText: 'Pronto' }).isVisible(), 'chat da IA envia o pedido do elemento e mostra a resposta');
ok(await p.locator('.ai-review').isVisible(), 'a resposta abre a revisão para aceitar ou descartar');
await p.locator('.ai-review button', { hasText: 'Descartar' }).click();
await shot('05-chat');
await p.getByRole('button', { name: 'Limpar' }).click();
if (motorAntes !== 'terminal') await p.request.post(`${BASE}/api/agent/config`, { data: { engine: motorAntes } });

await p.getByRole('button', { name: 'Zoom' }).click();
await p.getByRole('menuitemradio', { name: '50%' }).click();
ok((await p.getByRole('button', { name: 'Zoom' }).innerText()).includes('50%'), 'zoom em 50%');

await p.getByRole('button', { name: 'Vendo como' }).click();
await p.getByRole('menuitemradio', { name: /Cliente/ }).click();
await p.locator('.ed-csec-head').first().click();
const campo = p.locator('.ed-csec-body input.ed-input, .ed-csec-body textarea.ed-input').first();
await campo.waitFor();
const id = (await campo.getAttribute('id'))?.replace(/^f-/, '');
await campo.fill('Texto trocado pelo teste');
await campo.blur();
await p.waitForTimeout(400);
const noCanvas = await frame.locator(`[data-es-id="${id}"]`).innerText().catch(() => '');
ok(noCanvas.includes('Texto trocado pelo teste'), 'visão de cliente muda o texto pelo formulário');
ok(await p.getByText('Não salvo').isVisible(), 'mostra que há mudança não salva');
await shot('06-cliente');

ok(erros.length === 0, `sem erro na página${erros.length ? `: ${erros.join(' | ')}` : ''}`);
await b.close();
process.exit(falhas.length ? 1 : 0);
