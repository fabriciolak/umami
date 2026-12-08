# Construtor de sites com IA: documentação

Este diretório organiza a ideia em documentos que dá para discutir, cortar e transformar em tarefas.

| Doc | O que responde |
| --- | --- |
| [00-visao.md](00-visao.md) | Posicionamento atual: ferramenta da agência, modos construtor e cliente, workspace por site. Prevalece sobre os outros |
| [01-produto.md](01-produto.md) | Para quem é, o que entra e o que fica de fora |
| [02-modelo-de-dados.md](02-modelo-de-dados.md) | Como é a árvore JSON, slots, estilos, tokens e o que vai pro banco |
| [03-editor.md](03-editor.md) | Seleção por níveis, operações, desfazer, modos simples e avançado |
| [04-ia.md](04-ia.md) | Pipeline de geração, edição contextual, "tirar slop", escolha de modelo |
| [05-saida.md](05-saida.md) | Renderização, exportação e publicação |
| [06-eventos-automacao.md](06-eventos-automacao.md) | O extra: eventos, ações, segmentos e A/B |
| [07-arquitetura.md](07-arquitetura.md) | Stack, pacotes, serviços e como tudo se conecta |
| [08-roadmap.md](08-roadmap.md) | Fases, ordem de construção, riscos e decisões em aberto |
| [09-infraestrutura.md](09-infraestrutura.md) | Cloudflare por cliente, onde guardar cada coisa, exportação e contrato |

Aviso: os documentos 02 a 07 descrevem a primeira proposta, com o site guardado como árvore JSON. A decisão mudou para HTML como fonte (ver `00-visao.md`); o que eles dizem sobre slots, modo cliente, publicação e eventos continua valendo como ideia.

## A ideia em uma frase

A IA monta o primeiro rascunho do site como uma árvore de componentes validada; o usuário ajusta essa mesma árvore num editor visual; o site publicado é só uma renderização dela.

## Três decisões que sustentam o resto

1. **A árvore JSON é a única fonte de verdade.** Editor, IA, exportação e publicação leem e escrevem a mesma estrutura. Não existe HTML guardado em lugar nenhum.
2. **Toda mudança é uma operação.** Arrastar um bloco, trocar uma cor ou pedir para a IA reescrever uma seção gera o mesmo tipo de coisa: uma lista de operações (`insert`, `move`, `update`, `remove`) sobre nós da árvore. Isso dá desfazer/refazer, validação e histórico de graça, e faz a IA editar sem regenerar tudo.
3. **Um renderizador só.** O mesmo código desenha o canvas do editor e gera o HTML exportado. Assim o que o usuário vê é o que vai ao ar.

## Glossário

- **Site**: conjunto de páginas, tokens e configurações de publicação.
- **Nó**: qualquer item da árvore (página, seção, container, elemento).
- **Seção**: faixa horizontal de uma página (hero, depoimentos, preços...).
- **Container**: agrupador dentro de uma seção (pilha, grade, card).
- **Elemento**: folha da árvore (texto, imagem, botão, ícone, forma, formulário).
- **Slot**: propriedade de um nó marcada como editável no modo simples.
- **Componente**: subárvore reutilizável com slots declarados, guardada na galeria.
- **Token**: valor de design global do site (cor, fonte, espaçamento, raio).
- **Operação**: mudança atômica e reversível na árvore.
