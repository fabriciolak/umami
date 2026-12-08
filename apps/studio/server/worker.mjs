// Runs ONE AI request in a fresh, minimal headless process (claude -p / codex exec).
// No conversation history, no tools, no skills, no MCP: the model sees only the
// short system rules + the element brief. ~1–3k tokens per request.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const which = (bin) => {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [bin], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() : '';
};

export function detectEngines() {
  const engines = [];
  if (which('claude')) engines.push('claude');
  if (which('codex')) engines.push('codex');
  return engines;
}

export const QUALITY_MODELS = {
  claude: { fast: 'haiku', good: 'sonnet', max: 'opus' },
  codex: { fast: '', good: '', max: '' }, // use the user's configured Codex model
};

export const SWAP_SYSTEM = `Você é um designer front-end sênior trocando UM elemento dentro de uma landing page existente.
Saída: SOMENTE HTML, sem explicação, sem markdown, sem cercas de código.
Regras:
- Combine com o site: use as variáveis CSS do tema (var(--nome)) e a fonte da página. Não invente paleta nova, a não ser que o pedido peça cor específica.
- CSS num <style> no topo, escopado em classes com prefixo único (ex.: .esx-<algo>), nunca em tags soltas (a, div, body).
- Preserve id, href, textos e acessibilidade do original, salvo se o pedido mudar isso. Ícones: SVG inline, nunca emoji.
- As classes do HTML original puxam o visual ANTIGO do CSS da página (fundo, borda, textura). Se o pedido é trocar o elemento por outra coisa, NÃO reaproveite essas classes: use só as suas (.esx-…) e mantenha apenas o id. Só repita uma classe original se quiser de propósito herdar aquele visual.
- Ocupe o mesmo espaço do original: se ele era absoluto/preenchia o pai (veja "Caixa do original"), faça o seu também (position:absolute; inset:0 ou width/height 100%).
- Mesmo papel e tamanho aproximado do original; responsivo (nada de largura fixa que quebre em 360px). Contraste AA.
- Movimento só com transform/opacity, curto e suave, com @media (prefers-reduced-motion: reduce).
- Sem bibliotecas externas. Evite clichês de IA: gradiente roxo/azul, glassmorphism genérico, brilho neon, sombras enormes, bordas arco-íris.
- Detalhe e acabamento contam: espaçamento consistente, raio coerente com o site, estados hover/focus.

Direção de arte (vale para qualquer troca):
- Antes de desenhar, abra o print ANTES (se o pedido trouxer o caminho) com a ferramenta Read e entenda o lugar: escala, posição, luz, sombra no chão, o que tem em volta, o clima da seção. O novo entra NA MESMA COMPOSIÇÃO, como se sempre tivesse estado ali.
- Siga a linguagem que a página já tem (se ela usa luz, sombra suave e volume, use; se é chapada, seja chapado). Uma linguagem gráfica só, consistente, desenhada a partir do próprio assunto, com detalhe real.
- Leia "Composição e efeitos do lugar": se gira, troca de face, fica preso no scroll ou anima, o novo tem que funcionar nesse movimento (em qualquer ângulo) e não quebrar o script da página (mantenha o id; não dependa de classes que o script troca).
- Proibido: emoji, blobs de gradiente, glass genérico, neon, formas decorativas soltas, ícone de traço fino como figura principal, figura de clip-art.

Quando o pedido é um OBJETO, MATERIAL ou ILUSTRAÇÃO (ex.: "chapa de aço", "cartão de vidro", "moeda", "um animal"), o padrão é nível de estúdio, não clip-art:
- O material pedido vence a paleta: aço é prata/grafite frio, ouro é ouro, vidro é translúcido. A paleta da página entra só em detalhes (sombra, um acento, a etiqueta).
- Metal: base com várias camadas (linear-gradient prata com faixas de luz e sombra), textura escovada fina (SVG feTurbulence com baseFrequency bem maior em x que em y, ou repeating-linear-gradient de 1px), reflexo especular diagonal, chanfro nas bordas (highlight claro em cima, linha escura embaixo), parafusos/rebites com gradiente radial.
- Relevo, prensado, gravado, estampado: faça o relevo de verdade com SVG — a forma (path detalhado) com filtro feGaussianBlur no alfa + feSpecularLighting/feDiffuseLighting (fePointLight ou feDistantLight vindo de cima-esquerda) e feComposite com o material, para a figura sair ou afundar na chapa com luz e sombra coerentes. Nada de figura chapada colada por cima.
- Ilustração: SVG com silhueta anatômica reconhecível e proporção certa (ex.: vaca = cabeça larga, focinho, chifres curtos, orelhas laterais, malhas), traço único coerente com o material. Nada de cara de desenho infantil, a menos que o pedido peça.
- Textos do original podem virar gravação no material (letras com relevo leve, monoespaçada ou condensada, espaçamento largo).
- Ocupe o espaço inteiro do original e mantenha o papel dele na composição (se ele girava/flutuava num palco 3D, continue sendo um objeto único que gira junto).`;

export const BRIEF_SYSTEM = `Você edita uma landing page HTML existente de forma cirúrgica.
Use Grep para achar o trecho pelo seletor/texto e Edit para mudar só ali. Nunca leia nem reescreva o arquivo inteiro.
Preserve :root, a paleta, as fontes e o resto da página. Ao terminar, responda em UMA linha o que mudou.`;

export function variantInstruction(n) {
  if (n <= 1) return 'Entregue 1 versão.';
  return `Entregue ${n} variações com direções visuais claramente diferentes (não só cor). Antes de cada uma escreva um marcador exatamente assim: <!--es-variant Nome curto da direção-->`;
}

export function parseVariants(text) {
  const clean = String(text || '')
    .replace(/```(?:html)?/gi, '')
    .trim();
  const parts = clean.split(/<!--\s*es-variant\s*([\s\S]*?)-->/i);
  const variants = [];
  if (parts.length > 1) {
    for (let i = 1; i < parts.length; i += 2) {
      const html = (parts[i + 1] || '').trim();
      if (html) variants.push({ name: parts[i].trim() || `Variação ${variants.length + 1}`, html });
    }
  }
  if (variants.length === 0 && clean) variants.push({ name: 'Versão 1', html: clean });
  return variants;
}

function cleanEnv() {
  const env = { ...process.env };
  // Allow launching claude from a server that was started inside a Claude Code session.
  for (const k of Object.keys(env)) if (k === 'CLAUDECODE' || k.startsWith('CLAUDE_CODE_')) delete env[k];
  return env;
}

function run(bin, args, { input, cwd, timeoutMs, withStderr = false }) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { cwd, env: cleanEnv(), stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    const timer = setTimeout(() => {
      child.kill('SIGTERM');
      reject(new Error(`A IA demorou mais de ${Math.round(timeoutMs / 1000)}s`));
    }, timeoutMs);
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', (e) => {
      clearTimeout(timer);
      reject(e);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(withStderr ? `${out}\n${err}` : out);
      else reject(new Error((err || out).trim().split('\n').slice(-3).join(' ') || `saiu com código ${code}`));
    });
    child.stdin.end(input);
  });
}

/**
 * @param {{engine:'claude'|'codex', quality:'fast'|'good'|'max', system:string, prompt:string,
 *          editDir?:string, timeoutMs?:number}} opts
 *   editDir: when set, the model may Grep/Read/Edit files in that folder (page-level briefs).
 * @returns {Promise<{text:string, usage:{inputTokens:number, outputTokens:number, costUsd:number|null}}>}
 */
export async function runWorker({ engine, quality = 'good', system, prompt, editDir, readDir, timeoutMs = 240000 }) {
  if (engine === 'api') {
    // API da Anthropic: responde em texto, sem mexer em arquivo
    if (editDir) throw new Error('Mudar a página inteira precisa do Claude ou do Codex instalado. Com a API, selecione um elemento e peça para ele.');
    const { runAI } = await import('./ai.mjs');
    return runAI({ engine: 'api', quality, system: { fixo: system }, prompt, maxTokens: 12000 });
  }
  const model = QUALITY_MODELS[engine]?.[quality] || '';
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'estudio-job-'));
  try {
    if (engine === 'claude') {
      const args = [
        '-p',
        '--output-format', 'json',
        '--system-prompt', system,
        '--strict-mcp-config',
        '--disable-slash-commands',
        '--no-session-persistence',
        '--setting-sources', '',
      ];
      if (model) args.push('--model', model);
      if (editDir) args.push('--tools', 'Grep,Read,Edit', '--permission-mode', 'acceptEdits', '--add-dir', editDir);
      else if (readDir) args.push('--tools', 'Read', '--allowedTools', 'Read', '--add-dir', readDir);
      else args.push('--tools', '');
      const raw = await run('claude', args, { input: prompt, cwd: editDir || readDir || scratch, timeoutMs });
      const data = JSON.parse(raw);
      if (data.is_error) throw new Error(String(data.result || 'erro do Claude'));
      const u = data.usage || {};
      return {
        text: String(data.result || ''),
        usage: {
          inputTokens: (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0),
          outputTokens: u.output_tokens || 0,
          costUsd: typeof data.total_cost_usd === 'number' ? data.total_cost_usd : null,
        },
      };
    }

    if (engine === 'codex') {
      const outFile = path.join(scratch, 'out.txt');
      const args = ['exec', '--ephemeral', '--skip-git-repo-check', '-o', outFile];
      if (editDir) args.push('-s', 'workspace-write', '-C', editDir);
      else args.push('-s', 'read-only', '-C', scratch);
      if (model) args.push('-m', model);
      args.push('-');
      const log = await run('codex', args, { input: `${system}\n\n---\n\n${prompt}`, cwd: editDir || scratch, timeoutMs, withStderr: true });
      const text = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : '';
      const m = log.match(/tokens used\s*\n?\s*([\d.,]+)/i);
      const total = m ? Math.round(Number(m[1].replace(/[.,]/g, ''))) : 0;
      return { text, usage: { inputTokens: total, outputTokens: 0, costUsd: null } };
    }

    throw new Error(`Motor de IA desconhecido: ${engine}`);
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}
