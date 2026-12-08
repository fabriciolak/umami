// Uma chamada de IA, por qualquer motor:
// - "claude" / "codex": o CLI já instalado na máquina, com a assinatura da pessoa (worker.mjs).
// - "api": a API da Anthropic pelo SDK oficial, com cache de prompt nas skills.
// - "local": sem IA. O front monta tudo com heurísticas e a biblioteca de seções (zero token).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { detectEngines, runWorker } from './worker.mjs';

// Qualidade escolhida na tela. Na API, a qualidade padrão usa o Opus com esforço baixo
// (o esforço é a primeira alavanca de custo); "Rápida" vai para o Haiku.
export const API_MODELS = {
  fast: { model: 'claude-haiku-5-5', effort: 'low' },
  good: { model: 'claude-opus-5-5', effort: 'low' },
  max: { model: 'claude-opus-5-5', effort: 'high' },
};

// Preço por milhão de tokens (entrada, saída, leitura de cache), para mostrar o gasto estimado.
const PRICES = {
  'claude-haiku-5-5': [0.1, 0.5, 0.01],
  'claude-opus-5-5': [4, 20, 0.2],
};

export function availableEngines() {
  const list = [];
  if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) list.push('api');
  list.push(...detectEngines());
  list.push('local');
  return list;
}

export function defaultEngine() {
  const env = process.env.ESTUDIO_ENGINE;
  const list = availableEngines();
  if (env && list.includes(env)) return env;
  return list[0];
}

let client = null;
const api = () => (client ||= new Anthropic());

/**
 * @param {{engine:string, quality?:'fast'|'good'|'max', system:{fixo:string, variavel?:string},
 *          prompt:string, images?:string[], maxTokens?:number}} opts
 *   system.fixo vai em cache (skills e regras estáveis); system.variavel não.
 *   images: caminhos de arquivos de imagem (referências) que a IA precisa ver.
 *   cacheVariavel: põe também system.variavel em cache (prefixo repetido em chamadas seguidas).
 * @returns {Promise<{text:string, usage:{inputTokens:number, outputTokens:number, cacheRead:number, costUsd:number|null, model:string}}>}
 */
export async function runAI({ engine, quality = 'good', system, prompt, images = [], maxTokens = 8000, cacheVariavel = false }) {
  if (engine === 'api') {
    const { model, effort } = API_MODELS[quality] || API_MODELS.good;
    const sys = [{ type: 'text', text: system.fixo, cache_control: { type: 'ephemeral' } }];
    // cacheVariavel: a parte variável se repete em várias chamadas seguidas (ex.: a direção em cada seção)
    if (system.variavel) sys.push({ type: 'text', text: system.variavel, ...(cacheVariavel ? { cache_control: { type: 'ephemeral' } } : {}) });
    const content = [];
    for (const file of images) {
      const ext = path.extname(file).slice(1).toLowerCase();
      const media = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
      content.push({ type: 'image', source: { type: 'base64', media_type: media, data: fs.readFileSync(file).toString('base64') } });
    }
    content.push({ type: 'text', text: prompt });
    const params = {
      model,
      max_tokens: maxTokens,
      system: sys,
      output_config: { effort },
      messages: [{ role: 'user', content }],
    };
    // No Opus, se um classificador recusar o pedido, a API tenta de novo num modelo de reserva.
    const res = model.startsWith('claude-opus')
      ? await api().beta.messages.create({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
      : await api().messages.create(params);
    if (res.stop_reason === 'refusal') throw new Error('A IA recusou este pedido. Tente reformular o briefing.');
    const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    const u = res.usage || {};
    const p = PRICES[res.model] || PRICES[model];
    const inTok = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    const cacheRead = u.cache_read_input_tokens || 0;
    const costUsd = p ? (inTok * p[0] + (u.output_tokens || 0) * p[1] + cacheRead * p[2]) / 1e6 : null;
    return { text, usage: { inputTokens: inTok + cacheRead, outputTokens: u.output_tokens || 0, cacheRead, costUsd, model: res.model || model } };
  }

  if (engine === 'claude' || engine === 'codex') {
    let dir = '';
    let p = prompt;
    if (images.length) {
      dir = fs.mkdtempSync(path.join(os.tmpdir(), 'estudio-refs-'));
      const copies = images.map((f, i) => {
        const to = path.join(dir, `ref-${i + 1}${path.extname(f)}`);
        fs.copyFileSync(f, to);
        return to;
      });
      p = `${prompt}\n\n## Imagens de referência (abra cada uma com Read antes de responder)\n${copies.join('\n')}`;
    }
    try {
      const r = await runWorker({
        engine,
        quality,
        system: [system.fixo, system.variavel].filter(Boolean).join('\n\n'),
        prompt: p,
        readDir: dir || undefined,
      });
      return { text: r.text, usage: { inputTokens: r.usage.inputTokens, outputTokens: r.usage.outputTokens, cacheRead: 0, costUsd: r.usage.costUsd, model: engine } };
    } finally {
      if (dir) fs.rmSync(dir, { recursive: true, force: true });
    }
  }

  throw new Error(`Motor de IA indisponível: ${engine}`);
}

/** Acha o primeiro objeto JSON no texto (a IA às vezes cerca com ```json). */
export function extractJson(text) {
  const s = String(text || '').replace(/```(?:json)?/gi, '');
  const start = s.indexOf('{');
  if (start < 0) throw new Error('A IA não devolveu JSON.');
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return JSON.parse(s.slice(start, i + 1));
  }
  throw new Error('O JSON da IA veio incompleto.');
}

/** Tira cercas de código e qualquer coisa antes da primeira tag. */
export function extractHtml(text) {
  const s = String(text || '').replace(/```(?:html)?/gi, '').trim();
  const i = s.search(/<(section|header|footer|nav|style)\b/i);
  return i >= 0 ? s.slice(i).trim() : s;
}
