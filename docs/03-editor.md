# 03. Editor

## Layout da tela

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Topo: nome do site · Editar/Ver · Desktop/Tablet/Celular · ↶ ↷ · Publicar│
├────────────┬───────────────────────────────────────────┬─────────────────┤
│ Esquerda   │ Canvas (iframe)                           │ Propriedades    │
│ ─ Camadas  │                                           │ Estilo | Layout │
│ ─ Adicionar│    ┌──[trocar travar ↑↓ ⧉ 🗑 ✦IA]──┐       │ (Movimento,     │
│ ─ Tokens   │    │  bloco selecionado             │       │  Efeitos depois)│
│            │    └────────────────────────────────┘       │                 │
│            │ Breadcrumb: Página › Hero › Card › Título  │                 │
└────────────┴───────────────────────────────────────────┴─────────────────┘
```

O canvas roda num **iframe** com o renderizador do site. Assim o CSS do editor não vaza para o site e as media queries respondem ao tamanho real do iframe na prévia de tablet e celular. As sobreposições (contorno de seleção, barra flutuante, guias de drop) ficam numa camada por cima do iframe, posicionadas pelas medidas dos nós.

## Seleção por níveis

Regra: o clique seleciona o ancestral mais alto **ainda não selecionado** no caminho até o ponto clicado, começando pela seção.

1. Nada selecionado → clique em qualquer lugar da seção seleciona a **seção**.
2. Seção selecionada → clique dentro dela seleciona o filho direto sob o cursor (container ou card).
3. Container selecionado → clique desce mais um nível, até chegar ao elemento.
4. Clique fora do nó selecionado (em outra seção) volta à regra 1 para aquela seção.

Atalhos:

- **Duplo clique** desce direto até o elemento folha e, se for texto, entra em edição inline.
- **Esc** sobe um nível.
- **Enter** desce para o primeiro filho.
- **Cmd/Ctrl + clique** seleciona a folha direto (para quem já conhece o editor).
- Breadcrumb e painel de camadas permitem pular para qualquer nível.

Hover mostra o contorno do nó que **seria** selecionado pelo próximo clique, não o da folha. Isso faz a regra ficar previsível.

## Barra flutuante

Aparece acima do nó selecionado (abaixo, se não couber):

| Ação | Comportamento |
| --- | --- |
| Trocar | Seção: abre alternativas da mesma categoria (galeria + "gerar com IA"). Elemento: troca o tipo mantendo o conteúdo quando possível (botão ⇄ link) |
| Travar | Alterna `locked`. Nó travado não move, não apaga e a IA não altera |
| Mover | ↑ ↓ entre irmãos; também é a alça de arrastar |
| Duplicar | Copia a subárvore com ids novos, logo abaixo |
| Excluir | Remove a subárvore |
| IA | Abre o prompt contextual com sugestões rápidas para o tipo de nó |

Menu "mais" (⋯): copiar estilo, colar estilo, ocultar, salvar na galeria, renomear.

## Operações

Tudo que altera o documento passa por aqui:

```ts
type Op =
  | { op: 'insert'; node: NestedNode; parent: NodeId; index: number }
  | { op: 'remove'; id: NodeId }
  | { op: 'move';   id: NodeId; parent: NodeId; index: number }
  | { op: 'update'; id: NodeId; path: string; value: unknown }   // props.* ou style.*
  | { op: 'setTokens'; path: string; value: unknown };

interface Transaction {
  ops: Op[];
  label: string;                // "Mover seção", "IA: reescrever título"
  author: 'user' | 'ai';
}
```

Fluxo de aplicação:

```
Transaction ──▶ validar (encaixe, schema, locked) ──▶ aplicar (Immer) ──▶ gerar inversas
                     │ falhou                                       │
                     ▼                                              ▼
               rejeitar com motivo                   pilha de desfazer + op log + autosave
```

- **Desfazer/refazer**: cada transação guarda suas operações inversas. Uma resposta da IA, mesmo com 30 operações, é um único passo de desfazer.
- **Agrupamento**: arrastar um slider de opacidade gera dezenas de `update`; o editor junta em uma transação ao soltar o mouse.
- **Copiar/colar estilo**: copia `style` do nó; colar gera um `update` em `style` do destino, filtrando propriedades que não se aplicam ao tipo.

## Arrastar e soltar

- Biblioteca: dnd-kit, com sensores próprios porque o alvo está num iframe.
- Ao arrastar, o editor calcula zonas de drop válidas usando as regras de encaixe do schema. Zonas inválidas nem aparecem.
- Indicador de posição: linha entre irmãos em containers flex, célula destacada em grid.
- Do painel "Adicionar" para o canvas: mesmo fluxo, com um `insert` no lugar de `move`.
- Painel de camadas também aceita arrastar (é o caminho mais preciso para nós pequenos).

## Painel de propriedades

Gerado a partir do schema: cada tipo de nó declara quais grupos de propriedades se aplicam. Isso evita escrever um painel à mão por tipo.

**Estilo (MVP)**: fundo (cor, gradiente, imagem), cantos (todos ou individual), borda, sombra, opacidade.
**Layout (MVP)**: flex ou grid, direção, espaçamento, alinhamento, colunas, largura/altura/máxima, padding.
**Movimento** e **Efeitos**: pós-MVP.

Regras de UI:

- Todo campo de cor, espaçamento, raio e fonte mostra primeiro os **tokens**; valor solto fica em "personalizado".
- Campo sobrescrito no tamanho de tela atual ganha um marcador e a opção "voltar ao desktop".

## Painel "Adicionar"

- **Seções**: galeria por categoria (sistema + do workspace + geradas pela IA).
- **Elementos**: texto, imagem, botão, ícone, divisor, formulário, embed.
- **Formas**: brilho, bolha, anel, pontos, grade, estrela, arco, faixa (MVP: 3 delas).
- **Ícones**: busca por nome e tags. MVP só com Lucide; carregar o índice de nomes, não os SVGs, e buscar o SVG sob demanda.

## Modos

| | Editar (avançado) | Editar (simples) | Ver |
| --- | --- | --- | --- |
| Selecionar | qualquer nó | só nós com slot | não |
| Estrutura (mover, add, excluir) | sim | não | não |
| Propriedades | todas | só os slots | não |
| IA contextual | sim | só reescrever texto de slot | não |
| Links funcionam | não | não | sim |

Quem pode alternar entre simples e avançado é decisão de permissão no workspace: o freelancer define que o cliente só vê o modo simples.

## Estado do editor

Zustand com Immer, dividido em:

- `document`: o `SiteDocument` (só muda via transação).
- `history`: pilhas de desfazer e refazer.
- `selection`: id selecionado, id em hover, nível.
- `viewport`: desktop, tablet, celular; zoom.
- `ui`: painéis abertos, modo, drag em andamento.

O renderizador do canvas recebe `document` e `viewport`; o resto é só do editor.
