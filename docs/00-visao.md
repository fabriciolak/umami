# Visão: a ferramenta da agência

Este documento vale mais que os outros quando houver conflito. Ele muda o posicionamento descrito em [01-produto.md](01-produto.md).

## O que é

Uma plataforma interna para criar, publicar e manter sites de clientes. Quem constrói (você e, mais tarde, sua equipe) usa IA e um editor visual completo, no nível de Framer e Webflow. O cliente recebe um painel mais enxuto, onde mexe no conteúdo que você liberou e nas configurações do site, com uma IA que ajuda nessas tarefas.

Do lado de quem constrói, o público é quem já desenha com IA (Claude, v0, Figma, Lovable) e quer pôr o site no ar, com domínio, formulários e banco, sem montar infraestrutura para cada cliente.

## Agência em vez de SaaS aberto

| | SaaS aberto | Ferramenta da agência |
| --- | --- | --- |
| Quem cria o site | o assinante | você |
| O que o cliente compra | uma assinatura de software | um site pronto e mantido |
| Concorrência | Lovable, Framer, Webflow, Wix, todos com muito mais dinheiro | outras agências e freelancers, que vendem horas |
| Suporte | muita gente, cada um com um problema diferente | poucos clientes, que você conhece |
| Onde está a margem | volume de assinaturas | criação + mensalidade de manutenção |

O caminho recomendado é começar como ferramenta da agência. Se funcionar, o segundo passo é vender a mesma plataforma para outras agências e freelancers (white label). A Duda fez exatamente isso: é um construtor de sites feito para agências, não para o cliente final.

## Os dois modos

O construtor tem tudo: editor completo, IA sem limite de escopo, código, backend, publicação e domínios.

O cliente vê o mesmo site, com outro painel:

| O cliente pode | Como |
| --- | --- |
| Trocar textos, imagens, links e cores de destaque | só nos campos que você marcou como editáveis (slots) |
| Pedir ajuda da IA | reescrever um texto, sugerir título, trocar imagem; sempre dentro de um slot |
| Configurar domínio | conectar o próprio domínio com passo a passo de DNS |
| Cookies e LGPD | ligar o banner, escolher o texto, ver os consentimentos |
| Pixels e analytics | colar IDs (Meta, Google, TikTok) sem mexer em código |
| SEO básico | título, descrição e imagem de compartilhamento por página |
| Ver leads dos formulários | lista, exportação e aviso por e-mail |
| Pedir uma alteração maior | abre um pedido para você, com print da área marcada |

O pedido de alteração resolve o equilíbrio entre "não quero o cliente quebrando o site" e "não quero deixar tão limitado". O cliente mexe no que é dele sozinho, e o que mexe na estrutura chega para você como tarefa, que pode entrar na mensalidade ou ser cobrada à parte.

O nível de liberdade é configurável por site. Um cliente mais experiente pode ganhar permissão para adicionar seções ou mexer no layout de uma página específica, sem ganhar o editor inteiro.

## Organização

```
Agência
 └─ Cliente (acesso próprio, pode ter vários sites)
     └─ Site (workspace)
         ├─ Front-end: páginas, componentes, tokens, mídia
         ├─ Back-end: formulários, funções, webhooks, integrações
         ├─ Banco: leads, coleções de conteúdo (blog, cardápio, imóveis)
         ├─ Domínios e certificados
         ├─ Versões: rascunho, publicado, histórico
         └─ Analytics e consentimentos
```

### Isolamento de cada site

Cada site precisa parecer um projeto independente, mas não precisa de um servidor próprio desde o primeiro dia.

- O front-end é estático e vai para uma CDN. Cada publicação é imutável, e voltar uma versão é trocar o ponteiro.
- As funções do back-end rodam na borda (Cloudflare Workers ou similar), com o código e os segredos separados por site.
- No começo, o banco é um Postgres compartilhado, com o `site_id` em toda linha e regras de acesso por site (RLS). Um site que precise de banco próprio ganha um projeto dedicado (Neon ou Supabase), sem mudar o resto.
- Domínios de cliente usam um serviço de hostnames customizados (Cloudflare for SaaS), que emite o certificado sozinho.

## Fluxo de um site

1. O design chega pronto de uma IA (HTML do Claude ou do v0, um frame do Figma) ou nasce de um briefing dentro da plataforma.
2. Você importa ou gera, e refina no editor.
3. Marca o que o cliente pode editar.
4. Liga formulários, banco e integrações, se o site precisar.
5. Publica no subdomínio da plataforma e conecta o domínio do cliente.
6. Entrega o acesso ao cliente.
7. O cliente mantém o conteúdo e manda pedidos para o resto.

## Base do editor

O editor partiu de um fork de um editor visual de código aberto (licença MIT). Os avisos de licença ficam em `apps/studio/LICENSE-editor` e `apps/studio/THIRD_PARTY_NOTICES.md` e não aparecem na interface.

O motor que veio do fork trabalha direto no HTML da página: seleção, guias, snap, seleção múltipla, cadeado, desfazer e a IA pontual que troca um elemento. A biblioteca de 248 seções e as 194 paletas ficaram só no onboarding, para montar o esqueleto e sugerir a identidade.

## Editor

A interface segue o Site Editor do deco e traz só o básico de um construtor como Framer e Webflow, sem galeria de seções prontas, temas, ícones ou efeitos. O editor fica dentro da casca do estúdio: a barra lateral mostra a navegação do workspace (visão geral, editor, identidade, back-end, configurações) e pode ser recolhida só em ícones.

- **Topo**: trilha (Workspaces › projeto › Editor › elemento), estado de salvo, desfazer, refazer e Salvar.
- **Barra**: Visual ou Conteúdo, aparelho (computador, tablet, celular), endereço com o seletor de página, abrir numa aba nova e recarregar.
- **Painel da esquerda**: o nome e o caminho da página, a lista de seções (arrastar para reordenar, ocultar) e "Adicionar seção" com quatro estruturas (com título, duas colunas, três colunas, vazia). O botão de camadas mostra a árvore inteira. O "+" abre os elementos básicos: estrutura (bloco, pilha, linha, grade, card, espaço, divisor), texto (título, parágrafo, link, botão, lista, citação), mídia (imagem, vídeo) e formulário (formulário, campo, texto longo, caixa de marcar, lista de opções).
- **Propriedades**: ao selecionar algo, o painel troca para as propriedades dele: conteúdo (link, imagem), organizar o que está dentro, espaçamento, tamanho, posição, texto, fundo, borda, cantos, sombra, opacidade e avançado.
- **Conteúdo**: textos, links e imagens de cada seção em formulário, com a página ao lado como o visitante vê. É a base do modo cliente.

## Decisão: HTML como fonte

O site é guardado como HTML. Qualquer página gerada por IA abre direto no editor, e o que se salva é o próprio HTML, sem prender o cliente à ferramenta. A antiga base em árvore JSON foi removida. Os slots do cliente vão virar atributos no próprio HTML (`data-slot="titulo"`), e o painel do cliente só edita os elementos marcados.

## Estúdio: workspaces e onboarding

Cada projeto é um workspace com pasta própria (`apps/studio/workspaces/<id>`). Ao criar, escolhe-se o tipo:

- **site**: só o front (`index.html`);
- **plataforma**: front e back. Além do `index.html`, recebe `api/index.js` (Worker da Cloudflare), `db/schema.sql` (D1), `wrangler.toml` e `BACKEND.md`. Na conversa inicial a pessoa marca o que a plataforma precisa fazer (contato, agendamento, lista de novidades, catálogo), e as rotas e tabelas saem conforme essa escolha.

O onboarding tem quatro passos e foi desenhado para gastar pouco token:

1. **Conversa**: duas ou três frases sobre o projeto, ação principal, contato e referências opcionais (imagens reduzidas no navegador para 1024 px). Uma prévia do site muda enquanto a pessoa digita, montada localmente, sem IA.
2. **Orientação**: clima, cor, letra, fundo, cantos, ritmo e movimento em chips. O clima sugere o resto. A prévia muda na hora.
3. **Identidade**: uma única chamada de IA devolve a identidade visual e a estrutura do site em JSON. Enquanto ela roda, o quadro mostra o rascunho local, com um trecho de site aplicado ao lado. A conferência tem quatro itens (conceito, cores e forma, letra, estrutura); a criação só começa com todos marcados, e o botão mostra a estimativa de tokens. Dá para ajustar com IA (chamada curta) ou na hora, sem IA, com desfazer.
4. **Construção**: o esqueleto sai da biblioteca de seções na hora. Depois a IA escreve uma seção por chamada; a primeira roda sozinha para gravar o cache das skills e da direção, e as outras rodam três por vez lendo esse cache. Se uma falhar, fica a seção da biblioteca. Cada seção paga fica gravada no workspace; se a página recarregar, a construção retoma sem pedir de novo.

Motores: Claude ou Codex no terminal (assinatura), API da Anthropic (por token, com cache) ou "sem IA", que monta tudo com a biblioteca e não gasta nada. O uso de cada chamada fica registrado no workspace.

As skills ficam em `skills/` (markdown com cabeçalho de escopo e etapas). Cada chamada leva só as skills da etapa e do tipo do workspace. As de back-end entram em `skills/back`.

## Como cobrar

- Criação do site: valor fechado por projeto.
- Mensalidade por site: hospedagem, domínio, backups, painel do cliente e um número de alterações por mês.
- Adicionais: IA no painel do cliente, formulários com CRM simples, páginas extras, teste A/B.

## Referências

| Produto | O que olhar |
| --- | --- |
| Duda | construtor feito para agências: permissões por cliente, white label, gestão de vários clientes |
| Webflow | workspaces de agência, cobrança do cliente pela agência, papel de editor de conteúdo para o cliente |
| Wix Studio | entrega do site ao cliente com permissões e kits de cliente |
| Framer | experiência de edição visual e papel de editor de conteúdo |
| Lovable | IA que gera o site e cria o back-end (banco, login, arquivos) junto |
| Relume | sitemap e wireframe com IA para agências, antes do design |
| Cloudflare for SaaS | domínios de cliente com certificado automático |
| Neon e Supabase | banco por site quando o isolamento lógico não bastar |

## Próximos passos

1. MVP da plataforma: agência, clientes e sites; editor do construtor; publicar com domínio; painel do cliente com slots e pedidos de alteração.
2. Primeiro recurso de back-end: formulários com leads no banco e aviso por e-mail.
3. Depois: coleções de conteúdo, IA no painel do cliente, analytics e A/B.
