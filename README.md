# Estúdio

Ferramenta de agência para criar, publicar e manter sites de clientes. Cada projeto é um workspace isolado, criado por um onboarding curto que monta a identidade visual e a estrutura antes de construir. Depois, tudo se ajusta num editor visual que trabalha direto no HTML.

A visão do produto está em [`docs/00-visao.md`](docs/00-visao.md).

## Rodar

```bash
pnpm install
pnpm dev         # estúdio em http://localhost:5173 (servidor na 4174)
pnpm build       # build de produção do estúdio
pnpm start       # serve o build
pnpm typecheck
```

Requer Node 22 e pnpm 10.

## Motor de IA

O estúdio escolhe sozinho o que encontrar na máquina, nesta ordem:

| Motor | Como ativar | Custo |
| --- | --- | --- |
| API da Anthropic | `ANTHROPIC_API_KEY` no ambiente | por token, com cache das skills |
| Claude no terminal | Claude Code instalado e logado | entra na assinatura |
| Codex no terminal | Codex instalado e logado | entra na assinatura |
| Sem IA | sempre disponível | zero |

Para forçar um motor: `ESTUDIO_ENGINE=local pnpm dev`. A troca também fica na tela "IA e custo".

## Estrutura

```
apps/studio/
  src/studio/      home, workspaces, onboarding, quadro da identidade
  src/editor/      editor do site (topo, trilho de ícones, palco com zoom, Configurações/Design/Dados da página)
  src/canvas/      runtime que roda dentro da página editada
  src/shared/      blocos e paletas do onboarding, protocolo editor/canvas
  server/          servidor Node: arquivos, workspaces, onboarding, skills e IA
  workspaces/      um diretório por projeto (fora do git)
skills/
  front/           skills de front, usadas em site e plataforma
  back/            skills de back-end, só em plataforma
docs/              visão, especificação e infraestrutura
```

Variáveis úteis: `ESTUDIO_WORKSPACES` (pasta dos workspaces), `ESTUDIO_SKILLS` (pasta das skills), `PORT`.
