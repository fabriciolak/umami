# 05. Saída: renderização, exportação e publicação

## Um renderizador, dois modos

O pacote `renderer` transforma `SiteDocument` em componentes React:

- **Modo editor**: renderiza no iframe do canvas, adiciona `data-node-id` em cada nó para seleção e medida, e aceita edição inline de texto.
- **Modo estático**: renderiza no servidor (`renderToStaticMarkup`) e produz HTML puro, sem React no cliente.

Como os dois usam o mesmo código, o canvas e o site publicado não divergem.

## Do estilo ao CSS

O compilador de estilo percorre a árvore e gera uma folha de estilos:

1. Tokens viram variáveis CSS em `:root`.
2. Cada nó com estilo vira uma classe curta e estável (`.n-a3f9`), derivada do id.
3. `tablet` e `mobile` viram media queries; `hover` vira `:hover`.
4. Estilos idênticos são deduplicados numa só classe.
5. Fontes viram `@font-face` (auto-hospedadas na publicação) ou link do Google Fonts na exportação, à escolha do usuário.

Exemplo de saída:

```css
:root { --color-primary: #1f4d3a; --space-lg: 48px; --radius-md: 14px; }
.n-a3f9 { display: flex; flex-direction: column; gap: var(--space-lg); padding: 96px 24px; }
@media (max-width: 767px) { .n-a3f9 { padding: 56px 16px; } }
```

## Exportação

Um `.zip` com:

```
index.html
outras-paginas/index.html
assets/css/site.css
assets/img/...          (otimizadas, com srcset)
assets/fonts/...
```

- HTML semântico (`header`, `main`, `section`, `footer`, hierarquia de títulos coerente).
- Sem JavaScript, exceto o necessário para formulário e, no extra, o script de rastreamento.
- Metadados: `title`, `description`, Open Graph, favicon, `lang`.
- Checagem antes de exportar: imagens sem `alt`, contraste insuficiente, títulos pulando nível. Mostra avisos, não bloqueia.

## Publicação

```
Publicar ──▶ congela site_version ──▶ worker de build ──▶ arquivos estáticos ──▶ storage (R2/S3)
                                                                                     │
                                                        CDN ◀── domínio ◀────────────┘
```

- **Subdomínio padrão**: `nome.seuproduto.site`, ativo no primeiro publicar.
- **Domínio próprio**: usuário cria um CNAME; o sistema verifica o DNS e emite TLS automaticamente. Usar um serviço que já resolve isso (Cloudflare for SaaS, Vercel Domains API ou similar) em vez de operar emissão de certificados.
- **Deployments imutáveis**: cada publicação gera um prefixo novo no storage; o domínio aponta para o deployment ativo. Reverter é trocar o ponteiro.
- **Formulários**: endpoint do próprio produto recebe envios, guarda e encaminha por e-mail. É a primeira "ação" do sistema e serve de base para o extra.

## Desempenho do site publicado

Meta: Lighthouse 95+ em celular para uma landing típica.

- CSS só do que é usado, inline se menor que ~14 KB.
- Imagens em AVIF/WebP com tamanhos por breakpoint e `loading="lazy"` abaixo da dobra.
- Fontes com `font-display: swap` e subconjunto de caracteres.
