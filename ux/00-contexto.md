# 00. Contexto

## A ideia em 5 linhas

1. Estúdio de agência para criar e manter sites de clientes, com um workspace isolado por projeto.
2. Ao criar um workspace, a pessoa escolhe **site** (só front) ou **plataforma** (front e back).
3. Um onboarding curto colhe o briefing, a orientação visual e monta a identidade antes de construir.
4. A identidade é conferida e aprovada; só então o site é construído, por seção, e abre num editor visual.
5. Restrição dura: gastar pouco token e não deixar a pessoa esperando sem ver nada.

## Classificação

| Item | Valor |
| --- | --- |
| Estágio | protótipo funcional (roda local, testado no modo sem IA) |
| Tem IA | sim (identidade, seções, edição pontual) |
| Tem interface | sim (código em `apps/studio`, 13 prints do tour) |
| Tem pesquisa real | não. Personas são proto-personas |

## O que você pediu, item por item

| Pedido | Estado | Evidência |
| --- | --- | --- |
| Fork do editor sem referências à origem nem às skills | feito | interface e docs limpos; aviso MIT só em `LICENSE-editor` |
| Novo workspace com escolha entre site e plataforma | feito | modal "Novo workspace" (print 01) |
| "Dependendo das escolhas vai montar o setup" | **parcial** | a plataforma sempre recebe o mesmo back-end (só rota de contato). O onboarding é idêntico para os dois tipos e nunca pergunta o que a plataforma precisa fazer |
| Skills de front valem para os dois; back depois | feito | `skills/front`, `skills/back` vazio com instruções |
| Editor parecido com o deco Studio | parcial | home, barra lateral, custo e workspaces seguem a referência. A IA no editor age por elemento; não há um lugar para pedir mudanças no projeto inteiro |
| Onboarding curto e amigável | feito | 4 passos, 3 campos obrigatórios |
| Identidade visual mostrada no onboarding | feito | quadro da identidade (prints 04 a 06) |
| Escolher a orientação e **ver se a identidade seguiu**, marcar que seguiu e só então criar | **parcial** | a orientação existe, mas a conferência é um botão único "Segue a ideia". Não há o que marcar, e a identidade não aparece aplicada a um pedaço de site na hora de aprovar |
| Mostrar algo enquanto a IA faz a identidade | feito | rascunho local no quadro e indicador de progresso |
| Não comer token | feito no desenho, **não medido** | 1 chamada para identidade, 1 por seção com cache. Riscos: a construção dispara sozinha ~8 chamadas sem mostrar estimativa, e recarregar a página na construção perde as seções já pagas |

## ⚠️ Suposições

- O usuário principal é a própria agência (você), operando sozinho ou com 1 a 2 pessoas.
- "Parecido com o deco" se refere à casca (home, projetos, custo) e ao editor como app dentro do estúdio, não ao produto de agentes dele.
- Sucesso do onboarding = site aprovável em menos de 10 minutos e menos de 100 mil tokens.
- O cliente final não usa o onboarding; quem preenche é a agência, às vezes com o cliente do lado.
