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

O construtor tem tudo: editor completo, IA sem limite de escopo, seções prontas, efeitos, estados, recortes, código, backend, publicação e domínios.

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

O nível de liberdade é configurável por site. Um cliente mais experiente pode ganhar permissão para adicionar seções da galeria ou mexer no layout de uma página específica, sem ganhar o editor inteiro.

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

## O que aproveitar do PageCraft

O [PageCraft](https://github.com/matheusmongarde/pagecraft) é MIT: dá para usar o código, mudar e vender, desde que o aviso de licença e os créditos continuem junto. Os blocos dele também vêm de projetos MIT, listados no README de lá.

O que ele já tem e serve aqui:

- editor que trabalha direto no HTML da página, com seleção, guias, snap, seleção múltipla, cadeado e desfazer;
- 248 seções prontas que vestem as cores e fontes da página;
- 194 paletas e 61 pares de fonte;
- 42 efeitos e um motor de movimento que roda no site publicado sem biblioteca externa;
- estados (modo escuro, troca de conteúdo com transição), recortes, formas e degradê entre seções;
- vídeo controlado pelo scroll;
- "Tirar slop" com 32 regras;
- 9.161 ícones com busca em português;
- galeria pessoal de seções e estilos;
- IA pontual: troca um elemento, oferece duas versões e revisa o próprio resultado com um print.

O que falta para virar a plataforma: login, agência, clientes, vários sites, várias páginas por site, hospedagem, domínios, back-end e banco, modo cliente e pedidos de alteração. O PageCraft é uma ferramenta local de uma pessoa, aberta pelo Claude Code ou pelo Codex.

## Decisão em aberto: HTML ou árvore JSON

Esta é a escolha que mais muda o código.

O PageCraft guarda o site como HTML. Qualquer página gerada por IA abre direto no editor, e o que se salva é o próprio HTML, sem prender ninguém à ferramenta. Para o público "quem desenha com IA", isso é uma vantagem grande.

A base que existe neste repositório guarda o site como uma árvore JSON validada. Isso facilita o modo cliente, as edições da IA por operação, os tokens globais e a validação, mas um HTML vindo de outra IA precisaria ser convertido, e a conversão perde detalhes. O editor daqui também tem bem menos recursos que o PageCraft.

A recomendação é usar o HTML como fonte, partindo de um fork do editor do PageCraft, e construir a plataforma em volta dele. Os slots do cliente viram atributos no próprio HTML (`data-slot="titulo"`), e o painel do cliente só edita os elementos marcados. Desta base atual aproveitam-se as ideias que o PageCraft não tem: operações com desfazer validadas no servidor, slots, modo cliente e a especificação de publicação.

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
| PageCraft | editor direto no HTML, seções, efeitos, tirar slop |
| Cloudflare for SaaS | domínios de cliente com certificado automático |
| Neon e Supabase | banco por site quando o isolamento lógico não bastar |

## Próximos passos

1. Decidir entre HTML e árvore JSON.
2. MVP da plataforma: agência, clientes e sites; editor do construtor; publicar com domínio; painel do cliente com slots e pedidos de alteração.
3. Primeiro recurso de back-end: formulários com leads no banco e aviso por e-mail.
4. Depois: coleções de conteúdo, IA no painel do cliente, analytics e A/B.
