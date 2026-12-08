# 17. Plano

## Autocrítica (gosto, queria, e se)

- **Gosto:** a prévia ao vivo sem token; o quadro da identidade desenhado com a própria identidade; o custo visível na home.
- **Queria:** que a conferência tivesse a forma que você pediu (marcar que seguiu); que o fim do onboarding mostrasse um site apresentável mesmo sem IA; que a plataforma se adaptasse ao projeto.
- **E se:** a conferência virasse o momento da reunião com o cliente, com a identidade aplicada num trecho do site e quatro itens para marcar juntos?

## Ações ordenadas por esforço x retorno

| Ordem | Ação | Esforço | Retorno |
| --- | --- | --- | --- |
| 1 | Conferência por itens marcáveis na identidade; "Começar a criação" só libera com os 4 marcados | baixo | alto |
| 2 | Trecho de site aplicado ao lado do quadro | baixo | alto |
| 3 | Rascunho da biblioteca limpo: sem bloco com menu próprio quando há cabeçalho, sem texto de exemplo | baixo | alto |
| 4 | Confirmar a criação com estimativa e gravar cada seção da IA no workspace (retoma depois de recarregar) | médio | alto |
| 5 | Plataforma: escolher recursos (contato, agendamento, novidades, área do cliente) e gerar rotas e tabelas conforme | médio | alto |
| 6 | Desfazer nos ajustes locais | baixo | médio |
| 7 | Acessibilidade: `aria-pressed`, contraste de `--ink-3`, `aria-live`, Esc no modal, foco visível | baixo | médio |
| 8 | Orientação com clima primeiro e o resto em "Ajustar mais" | baixo | médio |
| 9 | Rodar 1 onboarding real com IA e medir tokens | baixo (gasta tokens) | alto |
| 10 | Pedido de mudança no projeto inteiro dentro do editor | alto | médio |

## Feito nesta rodada

| Ação | Estado | Onde |
| --- | --- | --- |
| 1. Conferência por itens marcáveis | feito | `Onboarding.tsx`, etapa identidade: 4 itens; o botão só libera com todos marcados e mostra a estimativa |
| 2. Identidade aplicada ao lado do quadro | feito | `MiniSite` acima do quadro na etapa identidade |
| 3. Rascunho limpo | feito | `direcao.ts`: blocos com marca própria saem quando há cabeçalho; texto de exemplo vira a mensagem da seção ou some |
| 4. Estimativa e seções salvas | feito, **não testado com IA real** | `onboarding.mjs` grava cada seção em `onboarding.secoesIa`; a construção retoma as que já existem para a mesma identidade |
| 5. Recursos da plataforma | feito | `workspaces.mjs` `RECURSOS_BACK`: contato, agendamento, novidades, catálogo |
| 6. Desfazer | feito | pilha de até 20 versões da identidade |
| 7. Acessibilidade | feito | `aria-pressed`, `aria-live`, Esc no modal, foco visível, `--ink-3` mais escuro |
| 8. Orientação enxuta | feito | só o clima aparece; o resto em "Ajustar mais" |
| 9. Medição com IA real | pendente | precisa da sua autorização (gasta tokens) |
| 10. Pedido no projeto inteiro | pendente | |

Ainda fraco: no modo sem IA, os blocos da biblioteca trazem conteúdo de exemplo de outros ramos (ex.: "Limão, azedinho e leve" numa clínica). Resolve-se com uma lista curta de blocos por tipo de seção e textos neutros, ou com a IA ligada.
