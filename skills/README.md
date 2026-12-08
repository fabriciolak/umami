# Skills

Cada arquivo `.md` aqui é uma skill que a IA do estúdio usa ao criar ou editar um workspace. O servidor lê esta pasta a cada pedido, então dá para editar e testar sem reiniciar nada.

## Formato

```markdown
---
nome: Direção visual
escopo: front        # front (site e plataforma), back (só plataforma) ou ambos
etapas: [identidade] # onde entra: contexto, estrutura, identidade, construcao, edicao, backend
ordem: 30            # ordem dentro da etapa (menor primeiro)
---
Texto da skill, curto e direto. Escreva regras e critérios, não explicações longas.
```

## Como o estúdio usa

- Cada chamada de IA monta o prompt só com as skills da etapa e do tipo do workspace. Uma skill de construção não entra no pedido de identidade, e uma skill de back-end não entra num site.
- O texto das skills vai num bloco fixo do prompt, que fica em cache entre chamadas parecidas. Mudar uma skill invalida esse cache uma vez.
- Skill longa custa token em toda chamada da etapa. Prefira listas curtas a parágrafos.

## Pastas

- `front/`: valem para site e plataforma (contexto, estrutura, identidade visual, construção, acabamento).
- `back/`: só para plataforma (API, banco, autenticação, integrações). Vazia por enquanto.
