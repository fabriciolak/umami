---
nome: Construção das seções
escopo: front
etapas: [construcao, edicao]
ordem: 40
---
A IA executa uma direção já aprovada. Nenhuma decisão criativa nova nasce aqui. Fontes, cores, raio, assinatura e exclusões saem da direção, com os valores exatos.

HTML e CSS:
- Use só as variáveis do tema: var(--cor-fundo), var(--cor-superficie), var(--cor-texto), var(--cor-apoio), var(--cor-destaque), var(--cor-sobre-destaque), var(--cor-linha), var(--fonte-titulo), var(--fonte-texto), var(--raio), var(--largura), var(--respiro), e a escala de texto var(--t-gigante), var(--t-titulo), var(--t-subtitulo), var(--t-abertura), var(--t-corpo), var(--t-rotulo). Nenhuma cor ou fonte solta.
- CSS num <style> no início da seção, com seletores sempre dentro da classe da seção. Nunca estilize tags soltas (body, a, h1) fora dela.
- HTML semântico: um único h1 na página (na abertura), títulos em ordem, textos alternativos, botões e links com destino.
- Celular primeiro. Nada cortado, nada rolando para o lado. Composição assimétrica vira uma coluna abaixo de 768px. Toque de 44px.
- Corpo a partir de 16px, linhas de 60 a 75 caracteres, títulos com clamp(), text-wrap: balance nos títulos.
- Estados de hover (dentro de @media (hover: hover)) e :focus-visible em tudo que é clicável. Nunca transition: all.
- Movimento só com transform e opacity, curto, e desligado em @media (prefers-reduced-motion: reduce). O conteúdo é visível sem JavaScript.
- Imagem que ainda não existe: reserve o espaço com a proporção final e um rótulo discreto do que vai ali (tipo de foto, assunto, enquadramento). Sem imagem de banco, sem Lorem ipsum.
- Ícones em SVG inline de traço único. Nunca emoji.

Conteúdo:
- Seções, ordem e textos são os aprovados. Não reescreva nem invente seção.
- Botão com verbo e objeto. Contato só com destino informado; sem destino, deixe o link com href="#contato" e diga isso em data-pendente.
- Exemplos fictícios ficam marcados como exemplo na própria página.

O elemento de assinatura aparece com força. O que foi descartado continua de fora.
