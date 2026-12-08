# Infraestrutura por cliente

Como hospedar os sites dos clientes com uma conta só da Cloudflare, cada site isolado dos outros, e como o cliente sai levando o que é dele. Preços conferidos em dezembro de 2026; confirme nas páginas oficiais antes de fechar orçamento.

## Resumo

- Nada de VPS no começo. Cloudflare dá conta de front, funções e banco pequeno; Postgres gerenciado (Neon ou Supabase) entra só para o cliente que precisar.
- Uma conta Cloudflare da agência. O cliente nunca entra nela. Tudo o que ele "configura" é um registro no banco da plataforma, que a plataforma traduz em chamadas à API da Cloudflare limitadas ao site dele.
- Cada site tem: uma pasta no R2 (arquivos), um Worker próprio num namespace do Workers for Platforms (back-end), um banco D1 próprio (dados), um ou mais domínios via Cloudflare for SaaS e segredos próprios.
- Código da plataforma fica no GitHub. Conteúdo e versões dos sites ficam no banco da plataforma. Código sob medida de um cliente fica no GitHub, numa pasta ou repositório dele.
- Saída do cliente: um botão gera um zip com o site estático, os arquivos, o dump do banco e um guia de como subir em outro lugar.

## Peças e custo

| Peça | Para que serve | Custo de referência |
| --- | --- | --- |
| Workers for Platforms | Um Worker isolado por site, chamado por um Worker de entrada da agência | Plano de US$ 25/mês; US$ 0,30 por milhão de requisições, US$ 0,02 por milhão de ms de CPU, alguns centavos por script |
| Cloudflare for SaaS | Domínio próprio do cliente com SSL automático | 100 domínios grátis, depois US$ 0,10 por domínio/mês |
| R2 | HTML, CSS, imagens e vídeos de cada site | Cobra por armazenamento e operações, sem taxa de saída |
| D1 | Banco SQLite por site (leads, formulários, conteúdo dinâmico) | Até 50.000 bancos por conta no plano pago, 10 GB por banco |
| Neon (opcional) | Postgres dedicado para cliente com back-end mais pesado | Free com 100 projetos de 1 GB; Launch cobra por uso |
| Supabase (opcional) | Postgres com login, storage e realtime prontos | Pro de US$ 25/mês por organização; cada projeto extra a partir de ~US$ 10/mês |

Com 20 sites simples, a conta fica perto do plano de US$ 25 do Workers for Platforms mais alguns dólares de R2. Supabase por cliente sai mais caro rápido (US$ 10 por projeto), então ele vira um adicional cobrado à parte.

VPS só faz sentido se aparecer processo longo (fila, scraping, render de vídeo) ou um cliente que exija servidor próprio. Nesse caso, um VPS da agência roda esses jobs e conversa com os sites pela API.

## Como uma requisição anda

```
visitante -> www.padariafermento.com.br
          -> Cloudflare for SaaS (domínio do cliente aponta por CNAME para sites.suaagencia.com)
          -> Worker de entrada (da agência)
               1. hostname -> site_id (KV)
               2. /api/*  -> Worker do site no namespace (só enxerga o D1 e os segredos dele)
               3. resto   -> R2: sites/<site_id>/<versão publicada>/<caminho>
```

O Worker de entrada é único e genérico. O isolamento vem do Worker de cada site: ele só recebe os bindings daquele site (o D1 dele, a pasta dele no R2, os segredos dele). Um bug ou um pico no site A não toca no B, e dá para limitar CPU por invocação em cada Worker de cliente.

Configurações da conta Cloudflare (regras de firewall, cache geral) são da agência e valem para todos. Por isso elas ficam genéricas. Tudo que é específico de um cliente vive no banco da plataforma e vira configuração por domínio ou por Worker, nunca configuração de conta.

## Onde fica cada coisa

| O quê | Onde | Por quê |
| --- | --- | --- |
| Código da plataforma (editor, painel, Worker de entrada, módulos de back-end) | Monorepo no GitHub (este) | Versionado, revisado, um deploy só |
| Páginas, tokens, versões publicadas, histórico | Postgres da plataforma (um Neon central) | Muda o tempo todo e o editor precisa consultar; git não serve para isso |
| Imagens, vídeos, build estático publicado | R2, prefixo `sites/<site_id>/` | Barato e servido direto na borda |
| Dados do site (leads, inscrições, posts) | D1 do site, ou Neon/Supabase dedicado | Separado por cliente, fácil de exportar |
| Segredos (chave de e-mail, gateway de pagamento) | Secrets do Worker do site, gravados via API | Criptografados, fora do git e do banco |
| Código sob medida de um cliente | `clients/<slug>/` no monorepo, ou repositório privado próprio se crescer | Rastreável e exportável |

A maioria dos sites não terá código próprio. O back-end padrão (formulário, leads, newsletter, blog, agendamento simples) é um conjunto de módulos que a agência escreve uma vez e liga ou desliga por site. Código sob medida é exceção e entra como adicional.

## Estrutura por cliente

```
Agência
└── Cliente: Fermento Padaria
    ├── Usuários do modo cliente (quem pode editar textos, ver leads, pedir alteração)
    ├── Contrato e plano (mensalidade, adicionais)
    └── Site: fermento.com.br
        ├── Versões (rascunho, publicadas)         -> Postgres da plataforma
        ├── Arquivos                                -> R2 sites/<id>/
        ├── Back-end                                -> Worker "site-<id>" no namespace
        ├── Banco                                   -> D1 "site-<id>" (ou Neon dedicado)
        ├── Domínios                                -> custom hostnames no Cloudflare for SaaS
        ├── Segredos                                -> secrets do Worker
        └── Módulos ligados (formulário, blog, analytics próprio, cookies)
```

Criar um site novo vira um script de provisionamento: cria o registro, o D1, sobe o Worker com os bindings certos, cria o prefixo no R2 e cadastra o domínio. Apagar faz o caminho inverso.

## Quando o cliente sai

O painel ganha uma ação "exportar site" que gera um zip com:

- o site estático (HTML, CSS, JS e imagens), já gerado pelo `renderSiteToFiles`;
- o dump do banco em SQL (`wrangler d1 export`) e os leads em CSV;
- o código do Worker, se o site tiver back-end próprio;
- um guia curto: como subir o site em Netlify, Vercel ou numa conta Cloudflare dele, e o que mudar no DNS.

O editor e os módulos da plataforma ficam. O cliente leva um site que funciona, mas para editar visualmente vai precisar de outra ferramenta ou de um dev.

## Contrato

Dá para amarrar, com limites. O modelo comum é licença de uso: a agência é dona da plataforma, do editor, dos componentes e do código dos módulos, e o cliente usa o site enquanto paga a mensalidade. Na saída, o contrato diz o que ele leva.

O que não dá para segurar:

- Conteúdo que o cliente forneceu (textos, fotos, logo, marca) é dele.
- Dados pessoais de leads: o cliente é o controlador e a agência é operadora pela LGPD. No fim do contrato a agência devolve ou apaga, conforme ele pedir.
- O domínio deve ficar registrado no nome do cliente. Domínio preso no nome da agência costuma virar briga.

Modelos de saída para escolher e escrever no contrato:

1. Sai com conteúdo e dados, sem o site. O layout e o código ficam com a agência.
2. Sai com o site estático pagando uma taxa de saída fixa.
3. Depois de X meses de fidelidade, a exportação estática passa a ser grátis.
4. Compra do código: cessão de direitos do layout por um valor fechado.

O segundo e o terceiro equilibram bem: o cliente sabe desde o início quanto custa sair, e a agência não vira refém de discussão. Vale passar o texto por um advogado antes de usar.

## Fontes

- [Workers for Platforms: preços](https://developers.cloudflare.com/cloudflare-for-platforms/workers-for-platforms/platform/pricing/)
- [Cloudflare for SaaS: planos](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/plans/)
- [D1: limites](https://developers.cloudflare.com/d1/platform/limits)
- [Neon: preços](https://neon.com/pricing)
- [Supabase: preços](https://supabase.com/pricing) e [FAQ de cobrança](https://supabase.com/docs/guides/platform/billing-faq)
