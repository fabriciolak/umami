# 01. Produto

## Para quem

| Perfil | O que quer | O que pesa na escolha |
| --- | --- | --- |
| **Freelancer** | Entregar sites para clientes em dias, não semanas | Velocidade, visual que não parece template, poder travar o site antes de entregar |
| **Agência pequena** | Escalar produção sem contratar dev para cada site | Galeria de componentes reaproveitáveis, padrão visual por cliente, exportar código |
| **Pequeno negócio** | Ter um site bonito sem entender de design ou código | Briefing simples, edição de texto e foto sem quebrar nada, domínio próprio |

O freelancer e a agência montam o site; o pequeno negócio muitas vezes só mantém. Daí os dois modos de edição: o avançado para quem constrói e o simples para quem recebe.

## Jobs principais

1. "Tenho um briefing e quero um site decente em minutos, não um template genérico."
2. "Quero ajustar o que a IA fez sem ter que refazer tudo."
3. "Quero entregar o site ao cliente sem medo de ele quebrar o layout."
4. "Quero publicar no domínio do cliente ou levar o código para outro lugar."
5. (Extra) "Quero saber o que funciona no site e reagir a isso sem contratar uma ferramenta de automação."

## Módulos

```
┌────────────────────────────── NÚCLEO ──────────────────────────────┐
│                                                                    │
│  Briefing ──▶ Geração IA ──▶ Árvore JSON ◀──▶ Editor visual        │
│                                   │  ▲             │               │
│                                   │  └── IA contextual / tirar slop │
│                                   ▼                                │
│                         Renderizador ──▶ Exportar / Publicar       │
│                                                                    │
│  Tokens · Galeria de componentes · Slots e modos                   │
└────────────────────────────────────────────────────────────────────┘
┌────────────────────────── EXTRA (depois) ──────────────────────────┐
│  Script de rastreamento ──▶ Eventos ──▶ Segmentos / A/B ──▶ Ações  │
│                              (canvas de fluxo opcional)            │
└────────────────────────────────────────────────────────────────────┘
```

## Escopo do MVP

Entra:

- Briefing → site completo de **uma página** (landing). Múltiplas páginas podem vir logo depois; o modelo de dados já suporta.
- Editor com seleção por níveis, breadcrumb, painel de camadas, barra flutuante, arrastar e soltar, desfazer/refazer.
- Painel de propriedades com as abas **Estilo** e **Layout**.
- Prévia desktop, tablet e celular, com sobrescrita de estilo por tamanho de tela.
- Slots, modo simples e modo avançado.
- IA contextual em seção e elemento: reescrever texto, gerar variação, trocar seção, ajustar estilo.
- "Tirar slop" no site inteiro.
- Tokens globais (cores, tipografia, espaçamento, raio).
- Exportar HTML/CSS e publicar em subdomínio próprio e domínio customizado.

Fica para depois (já previsto no modelo, mas sem UI):

- Abas **Movimento** e **Efeitos**.
- Recorte, máscara e modo de mistura.
- Formas decorativas além de duas ou três básicas.
- Bibliotecas Tabler e Phosphor (começa só com Lucide).
- Transições entre seções.
- Tudo de eventos, ações, segmentos e A/B.
- Colaboração em tempo real.

## Fora do produto

- E-commerce, área logada, blog com CMS. Se aparecerem, são produtos à parte.
- Edição de HTML/CSS livre dentro do editor. O site exportado é editável, mas o editor só trabalha com a árvore.

## Como medir se está funcionando

| Métrica | Por que importa |
| --- | --- |
| Tempo do briefing até o primeiro site publicado | Mostra se a promessa de "rápido" vale |
| % de seções geradas pela IA que o usuário mantém sem trocar | Qualidade da geração |
| Quantidade de chamadas de IA contextual por site | Se é alta, a geração inicial está fraca; se é zero, a IA contextual não é encontrada |
| % de sites entregues em modo simples | Uso real do recurso para clientes leigos |
| Sites publicados por conta ativa por mês | Valor para agências e freelancers |
