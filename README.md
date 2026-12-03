# Construtor de sites com IA

Editor visual de sites em que a IA gera o site como uma árvore JSON de componentes e o usuário refina tudo num editor visual.
Este código cobre a Fase 0 e o miolo da Fase 1; a especificação completa está em [`docs/`](docs/README.md).

## Rodar

```bash
pnpm install
pnpm dev              # editor em http://localhost:3100
pnpm test             # testes dos pacotes
pnpm typecheck        # tipos de todos os pacotes e do app
pnpm export:examples  # gera ./exports/<site>/index.html a partir dos exemplos
```

Requer Node 22 e pnpm 10.

## Estrutura

```
docs/                 especificação do produto (produto, dados, editor, IA, saída, roadmap)
apps/web/             Next.js: lista de sites e editor
  src/editor/         store, canvas, camadas, painel de propriedades, atalhos
packages/
  schema/             Zod do documento: nós, estilo, tokens, slots, regras de encaixe, árvore
  ops/                operações (insert/remove/move/update/setTokens), inversas, histórico,
                      comandos do editor e seleção por níveis
  style/              estilo + tokens → CSS (variáveis, classes por nó, media queries)
  renderer/           documento → React; '@sb/renderer/static' gera o HTML final
  examples/           sites escritos à mão no formato que a IA vai gerar
scripts/              utilitários de linha de comando
```

As dependências seguem uma direção só: `schema` ← `ops`, `style` ← `renderer` ← `apps/web`.
`schema`, `ops` e `style` são puros (sem I/O e sem React) e rodam igual no navegador, no servidor e nos testes.

## Como as peças conversam

```
            NestedSite (IA / exemplos)
                    │ normalizeSite
                    ▼
 ┌────────── SiteDocument (mapa id → nó) ──────────┐
 │                                                 │
 │  editor ──Transaction──▶ ops.commit ──▶ novo documento + entrada no histórico
 │                              │ valida encaixe, schema, travas e modo simples
 │                                                 │
 └──▶ style.compileSite ──▶ CSS ─┐                 │
 └──▶ renderer.SiteRenderer ─────┴──▶ canvas (iframe)  ou  HTML exportado
```

- **Toda mudança é uma `Transaction`.** Barra flutuante, atalhos, painel de propriedades e (na fase 2) a IA geram operações. O histórico guarda a transação e a inversa; uma resposta da IA vira um passo de desfazer.
- **O schema é estrito.** Propriedade de estilo desconhecida, cor com `;` ou `}`, filho no lugar errado: tudo é recusado antes de chegar no documento.
- **Um renderizador só.** O canvas usa `mode="editor"` (com `data-node-id`); a exportação usa `mode="static"`. O CSS vem do mesmo compilador.
- **O canvas desenha na largura real do aparelho** (1280, 834 ou 390 px) e reduz em escala para caber na tela, para as media queries baterem com o aparelho.

## O que já funciona

| Área | Estado |
| --- | --- |
| Schema, regras de encaixe, slots padrão, JSON Schema para a IA | pronto |
| Operações com inversas, travas, modo simples, histórico com agrupamento | pronto |
| Compilador de CSS com tokens, responsivo e hover | pronto |
| HTML estático semântico, sem JS, com fontes e metadados | pronto |
| Editor: seleção por níveis, hover, breadcrumb, camadas | pronto |
| Barra flutuante: mover, duplicar, travar, ocultar, excluir | pronto (IA desabilitada) |
| Edição de texto direto no canvas (duplo clique) | pronto |
| Painel de propriedades: Conteúdo, Estilo e Layout, por tamanho de tela | pronto |
| Copiar e colar estilo | pronto |
| Tokens de cor, fonte e tamanho de texto | pronto |
| Adicionar seções, elementos e formas (por clique) | pronto |
| Modo cliente (simples) | pronto |
| Prévia desktop/tablet/celular e modo Ver | pronto |
| Exportar HTML | pronto (no navegador) |
| Salvamento | só no navegador (localStorage) |

## Próximos passos

1. **Arrastar e soltar** no canvas e nas camadas (dnd-kit), usando `ALLOWED_CHILDREN` para as zonas válidas.
2. **Persistência no servidor**: Postgres com `site_version` (JSONB) e `site_op_log`, rota que recebe transações e revalida com `@sb/ops`.
3. **Fase 2, geração com IA**: `packages/ai` com a interface de provedor, o pipeline plano → seções em paralelo → validação com `NestedNodeSchema` → `normalizeSite`. O JSON Schema já sai de `nestedSiteJsonSchema()`.
4. **Busca de ícones** com índice de nomes (hoje o renderizador importa o mapa inteiro do Lucide).
5. **Publicação**: worker que roda `renderSiteToFiles` e sobe para o storage.

Limitações conhecidas desta base: texto puro (sem negrito/itálico), fundo em gradiente e imagem não editáveis pelo painel (o schema e o CSS já suportam), uma página por site na interface.
