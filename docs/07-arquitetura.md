# 07. Arquitetura

## Visão geral

```
                    ┌──────────────────────── app (Next.js) ────────────────────────┐
 navegador ────────▶│ editor (React, Zustand)  ─┐                                   │
                    │ canvas iframe (renderer) ─┤                                   │
                    │                           ▼                                   │
                    │ API: sites, versões, ops, galeria, assets, IA, publicar       │
                    └───────┬───────────────┬──────────────────┬───────────────────┘
                            │               │                  │
                       Postgres         storage (R2/S3)     fila (pg-boss)
                    (sites, versões,     assets, builds          │
                     galeria, ai_run)                            ▼
                                                     worker: geração IA longa,
                                                     build/publicação, ações (extra)
                                                                 │
                                              provedores de IA ◀─┘
                                                                 
 site publicado (CDN) ──script──▶ coleta de eventos ──▶ worker de ações (extra)
```

## Monorepo

```
apps/
  web/            Next.js: editor, painel, API
  worker/         jobs: geração, build de publicação, ações
packages/
  schema/         Zod do SiteDocument, regras de encaixe, migrações, nested ⇄ normalized
  ops/            aplicar/inverter/validar operações (puro, sem React)
  renderer/       React: SiteDocument → UI (modo editor e estático)
  style-compiler/ Style + tokens → CSS
  ai/             provedores, prompts, pipeline de geração, linter de slop
  components/     catálogo de seções do sistema (JSON) + exemplos para a IA
  ui/             componentes do próprio editor
```

`schema`, `ops`, `style-compiler` e o linter de slop são **puros** (sem I/O). Rodam no navegador, no servidor e nos testes da mesma forma. É onde estão as regras mais importantes, então é onde os testes devem se concentrar.

## Stack sugerida

| Camada | Escolha | Motivo |
| --- | --- | --- |
| Linguagem | TypeScript em tudo | Um schema compartilhado entre editor, API, IA e worker |
| App | Next.js (App Router) | Editor + API + SSR do renderizador num lugar só |
| Estado do editor | Zustand + Immer | Simples; Immer dá patches para desfazer |
| Drag and drop | dnd-kit | Flexível o bastante para iframe e árvore |
| Schema | Zod (+ zod-to-json-schema) | Tipos, validação e JSON Schema para a IA da mesma fonte |
| Banco | Postgres + Prisma ou Drizzle | Documento em JSONB, resto relacional |
| Fila | pg-boss | Usa o próprio Postgres; dispensa Redis no começo |
| Storage | Cloudflare R2 ou S3 | Assets e builds estáticos |
| CDN e domínios | Cloudflare (for SaaS) ou Vercel | TLS automático para domínios de clientes |
| Analytics/eventos | Script próprio + tabela de eventos | Só entra no extra; dá para começar no Postgres |
| Ícones | Lucide (MVP), Tabler e Phosphor depois | Índice de nomes no cliente, SVG sob demanda |

## Fluxos principais

### Geração inicial

1. `POST /api/sites` com o briefing → cria site e um `ai_run`, enfileira job.
2. Worker roda o plano, depois as seções em paralelo.
3. Cada seção validada é gravada e enviada ao editor por streaming (SSE). O usuário vê o site aparecendo.
4. No fim, grava `site_version` 1.

### Edição

1. Editor aplica a transação localmente (resposta imediata).
2. Envia as operações em lote para `POST /api/sites/:id/ops` a cada poucos segundos.
3. Servidor revalida, grava no `site_op_log` e, de tempos em tempos, um snapshot em `site_version`.

### IA contextual

1. `POST /api/ai/edit` com `nodeId`, ação e prompt.
2. Servidor monta o contexto a partir da última versão, chama o modelo (síncrono, com streaming).
3. Retorna `Op[]` validadas; o editor aplica como uma transação `author: 'ai'`.

### Publicação

1. `POST /api/sites/:id/publish` → congela versão, enfileira build.
2. Worker renderiza estático, compila CSS, otimiza imagens, sobe para o storage, atualiza o ponteiro do domínio.

## Colaboração

Fora do MVP. Se entrar, as operações já são o formato certo para sincronizar (via Yjs ou um servidor de operações). Até lá, um aviso simples: "outra pessoa está editando este site".

## Segurança

- Embeds e URLs de usuário sanitizados; nada de `script` vindo da árvore.
- Prompt da IA trata briefing e conteúdo do site como dados, não instruções. Saída sempre validada pelo schema, o que limita o estrago de uma injeção.
- Limite de taxa nos endpoints de IA e de coleta.
- Segredos de webhook cifrados no banco.
