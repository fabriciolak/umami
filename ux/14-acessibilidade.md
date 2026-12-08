# 14. Acessibilidade (WCAG 2.2 AA)

| Critério | Achado | Correção |
| --- | --- | --- |
| 4.1.2 Nome, função, valor | chips e cartões de tipo não dizem se estão selecionados | `aria-pressed` nos chips e nos cartões |
| 1.4.3 Contraste | `--ink-3` (#9a958f) sobre branco dá cerca de 3:1 em textos de 11 a 12 px | escurecer para #6f6a64 (cerca de 5:1) |
| 4.1.3 Mensagens de status | progresso da IA e da construção não é anunciado | `aria-live="polite"` no status e na lista |
| 2.1.2 / 2.4.3 Modal | modal sem Esc e sem foco inicial controlado | fechar com Esc; foco no nome |
| 1.3.1 Rótulos | `select` e `input` da estrutura no quadro sem rótulo | `aria-label` "Tipo da seção N" e "Título da seção N" |
| 2.4.7 Foco visível | botões do estúdio sem estilo de foco | `:focus-visible` com contorno no acento |
