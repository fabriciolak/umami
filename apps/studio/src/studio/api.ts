import type { Briefing, Direcao, Orientacao } from './direcao';

export type Tipo = 'site' | 'plataforma';
export interface Uso { em: string; etapa: string; engine: string; model?: string; inputTokens: number; outputTokens: number; cacheRead?: number; costUsd: number | null }
export interface Workspace {
  id: string;
  nome: string;
  tipo: Tipo;
  cliente: string;
  status: 'onboarding' | 'pronto';
  criadoEm: string;
  atualizadoEm: string;
  onboarding: {
    etapa: 'conversa' | 'orientacao' | 'identidade' | 'construcao' | 'pronto';
    briefing: Briefing;
    orientacao: Orientacao;
    referencias: { file: string; nota: string }[];
    recursos?: string[];
    direcao: Direcao | null;
    aprovadoEm: string | null;
    secoesIa?: { chave: string; html: Record<string, string> };
  };
  config: { dominio: string };
  uso: Uso[];
}
export interface IaConfig { engine: string; quality: 'fast' | 'good' | 'max'; engines: string[] }
export interface Skill { file: string; nome: string; escopo: 'front' | 'back' | 'ambos'; etapas: string[]; ordem: number; tokens: number; resumo: string }

async function json<T>(r: Response): Promise<T> {
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((data as { error?: string }).error || `HTTP ${r.status}`);
  return data as T;
}
const send = <T>(method: string, url: string, body?: unknown) =>
  fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) }).then((r) => json<T>(r));

export const api = {
  list: () => fetch('/api/ws').then((r) => json<{ workspaces: Workspace[] }>(r)),
  get: (id: string) => fetch(`/api/ws/${id}`).then((r) => json<Workspace>(r)),
  create: (b: { nome: string; tipo: Tipo; cliente: string; html?: string }) => send<Workspace>('POST', '/api/ws', b),
  update: (id: string, patch: Partial<Omit<Workspace, 'onboarding'>> & { onboarding?: Partial<Workspace['onboarding']> }) => send<Workspace>('PATCH', `/api/ws/${id}`, patch),
  open: (id: string) => send<{ ok: boolean }>('POST', `/api/ws/${id}/open`),
  backend: (id: string) => fetch(`/api/ws/${id}/backend`).then((r) => json<{ files: { path: string; content: string }[] }>(r)),
  addRef: (id: string, dataUrl: string, nota: string) => send<{ referencias: Workspace['onboarding']['referencias'] }>('POST', `/api/ws/${id}/referencias`, { dataUrl, nota }),
  delRef: (id: string, file: string) => send<{ referencias: Workspace['onboarding']['referencias'] }>('DELETE', `/api/ws/${id}/referencias/${encodeURIComponent(file)}`),
  identidade: (id: string, body: { briefing: Briefing; orientacao: Orientacao; rascunho: Direcao; ajuste?: string; atual?: Direcao }) =>
    send<{ direcao: Direcao; usage: Uso }>('POST', `/api/ws/${id}/ia/identidade`, body),
  secao: (id: string, direcao: Direcao, indice: number, chave: string) => send<{ html: string; usage: Uso }>('POST', `/api/ws/${id}/ia/secao`, { direcao, indice, chave }),
  publicar: (id: string, html: string) => send<Workspace>('POST', `/api/ws/${id}/publicar-rascunho`, { html }),
  ia: () => fetch('/api/ia').then((r) => json<IaConfig>(r)),
  setIa: (b: Partial<IaConfig>) => send<IaConfig>('POST', '/api/ia', b),
  skills: () => fetch('/api/skills').then((r) => json<{ dir: string; skills: Skill[] }>(r)),
};

/** Reduz a imagem no navegador antes de subir: menos bytes e menos tokens quando a IA olhar. */
export function reduzirImagem(file: File, max = 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => reject(new Error('Não consegui ler essa imagem.'));
    img.src = URL.createObjectURL(file);
  });
}

export const ENGINE_INFO: Record<string, { nome: string; dica: string }> = {
  claude: { nome: 'Claude no terminal', dica: 'Usa o Claude Code instalado e a sua assinatura.' },
  codex: { nome: 'Codex no terminal', dica: 'Usa o Codex instalado e a sua assinatura.' },
  api: { nome: 'API da Anthropic', dica: 'Cobra por token, com cache das skills.' },
  local: { nome: 'Sem IA', dica: 'Monta com a biblioteca de seções. Zero token.' },
};
export const QUALITY_INFO = { fast: 'Rápida', good: 'Equilibrada', max: 'Máxima' } as const;

export function somaUso(uso: Uso[], desde?: Date) {
  const lista = desde ? uso.filter((u) => new Date(u.em) >= desde) : uso;
  return lista.reduce(
    (a, u) => ({ tokens: a.tokens + (u.inputTokens || 0) + (u.outputTokens || 0), custo: a.custo + (u.costUsd || 0), chamadas: a.chamadas + 1 }),
    { tokens: 0, custo: 0, chamadas: 0 }
  );
}

export const fmtTokens = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} mi` : n >= 1000 ? `${(n / 1000).toFixed(1)} mil` : String(n));

/** O que a plataforma precisa fazer. Cada item vira rotas no Worker e tabelas no D1 (ver server/workspaces.mjs). */
export const RECURSOS = [
  { id: 'contato', nome: 'Formulário de contato', dica: 'mensagens guardadas no banco' },
  { id: 'agendamento', nome: 'Agendamento', dica: 'horários livres e reservas' },
  { id: 'novidades', nome: 'Lista de novidades', dica: 'e-mails para avisos' },
  { id: 'catalogo', nome: 'Catálogo', dica: 'produtos ou serviços vindos do banco' },
] as const;

/** Chave curta da direção: muda quando a identidade aprovada muda. */
export function chaveDe(v: unknown) {
  const t = JSON.stringify(v);
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
