# apps/studio

Estúdio da agência: home com os workspaces, onboarding de novos projetos e o editor visual.

## Como funciona

- `pnpm dev` (na raiz) sobe o build do canvas e dos efeitos em modo watch, o servidor Node na porta 4174 e o Vite na 5173.
- A rota fica na URL: `/` é a home, `/?ws=<id>` abre um workspace, `/?ws=<id>&v=editor` abre o editor nele, `/?p=skills` e `/?p=ia` são as páginas de ajustes.
- Ao abrir o editor, o servidor passa a observar a pasta do workspace, e o editor salva o `index.html` dela.

## Servidor (`server/`)

| Arquivo | Papel |
| --- | --- |
| `index.mjs` | servidor do editor (arquivos, salvar, biblioteca, IA pontual) e ponto de entrada |
| `workspaces.mjs` | cria e lê workspaces, referências, registro de uso e arquivos de back-end |
| `onboarding.mjs` | rotas `/api/ws/*`, `/api/ia` e `/api/skills`; chamadas de identidade e de seção |
| `ai.mjs` | motores (API, Claude, Codex, sem IA), modelos por qualidade, cache e custo |
| `skills.mjs` | lê `skills/` e escolhe as skills de cada etapa |

## Onboarding e tokens

1. Conversa e orientação rodam só no navegador (`src/studio/direcao.ts`): o rascunho da identidade sai de heurísticas e das 194 paletas.
2. A identidade é uma chamada só, que devolve identidade e estrutura em JSON. O quadro é desenhado localmente a partir desse JSON.
3. A construção começa com seções da biblioteca. A IA reescreve uma seção por chamada; skills e direção vão num prefixo em cache, a primeira seção roda sozinha e as outras três por vez.

## Licença

O editor é derivado de um projeto MIT. Os avisos ficam em `LICENSE-editor` e `THIRD_PARTY_NOTICES.md`.
