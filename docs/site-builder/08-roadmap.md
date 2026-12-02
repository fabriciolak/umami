# 08. Roadmap

## Ordem de construção ≠ ordem de prioridade

No MVP, gerar com IA é o item 1 em valor. Mas a IA depende do schema e do renderizador: sem eles, não há onde validar nem como mostrar o resultado. Por isso a construção começa pela base e por um editor alimentado com sites de exemplo escritos à mão. Quando a IA chegar, o editor já funciona e dá para julgar a qualidade da geração vendo o resultado de verdade.

## Fases

### Fase 0: fundação (2 a 3 semanas)

- [ ] Monorepo, CI, lint, testes
- [ ] `schema`: tipos de nó, estilo, tokens, slots, regras de encaixe, nested ⇄ normalized
- [ ] `ops`: insert, remove, move, update, setTokens; validação; inversas
- [ ] `style-compiler`: tokens → variáveis CSS, estilo → classes, responsivo
- [ ] `renderer` em modo estático
- [ ] 3 sites de exemplo escritos à mão em JSON (servem de teste e, depois, de exemplo para a IA)

**Pronto quando:** os 3 exemplos renderizam como HTML estático bonito em 3 tamanhos de tela.

### Fase 1: editor manual (4 a 6 semanas)

- [ ] Canvas em iframe com o renderer em modo editor
- [ ] Seleção por níveis, hover, breadcrumb, camadas
- [ ] Barra flutuante: travar, mover, duplicar, excluir
- [ ] Desfazer/refazer, autosave
- [ ] Painel de propriedades: Estilo e Layout, gerado pelo schema
- [ ] Prévia desktop/tablet/celular com sobrescritas
- [ ] Arrastar e soltar (canvas e camadas)
- [ ] Painel Adicionar: seções do catálogo, elementos, ícones Lucide
- [ ] Painel de tokens

**Pronto quando:** alguém consegue montar uma landing do zero usando só o catálogo, sem tocar em JSON.

### Fase 2: geração com IA (3 a 4 semanas)

- [ ] Camada de provedor e escolha de modelo
- [ ] Formulário de briefing
- [ ] Pipeline plano → seções em paralelo → validação → normalização
- [ ] Streaming das seções para o editor
- [ ] Imagens por banco de imagens + placeholder
- [ ] Conjunto de avaliação com ~30 briefings

**Pronto quando:** 90% dos briefings do conjunto geram um site válido de primeira, e a nota humana média passa de 3,5/5.

### Fase 3: IA contextual e "tirar slop" (2 a 3 semanas)

- [ ] Endpoint de edição contextual devolvendo `Op[]`
- [ ] Ações prontas por nível + prompt livre
- [ ] Variações lado a lado
- [ ] Linter de slop (regras determinísticas)
- [ ] Revisão por modelo + tela de diff
- [ ] Modo "caprichado" (revisão automática no fim da geração)

### Fase 4: slots, modos e galeria (2 semanas)

- [ ] Slots marcados pela IA e editáveis no modo avançado
- [ ] Modo simples (só slots) e permissão por membro
- [ ] Salvar na galeria, galeria por workspace
- [ ] Trocar seção (galeria + gerar com IA)

### Fase 5: exportar e publicar (2 a 3 semanas)

- [ ] Export `.zip`
- [ ] Build de publicação no worker, storage, CDN
- [ ] Subdomínio padrão e domínio próprio com TLS automático
- [ ] Formulários com envio por e-mail
- [ ] Checagens de acessibilidade e SEO antes de publicar

**MVP completo ao fim da Fase 5.** Estimativa: 15 a 21 semanas para uma pessoa experiente em tempo integral; menos com duas pessoas, já que as fases 2 e 3 podem andar em paralelo com a 4 e a 5.

### Depois do MVP

1. Abas Movimento e Efeitos; formas e bibliotecas de ícones restantes
2. Múltiplas páginas com navegação
3. Instâncias ligadas de componentes
4. Extra: eventos no script → regras e ações → segmentos → A/B → canvas de fluxo
5. Colaboração em tempo real

## Riscos

| Risco | Impacto | Como reduzir |
| --- | --- | --- |
| Sites gerados com cara de IA | Mata a proposta principal | Plano antes das seções, exemplos fortes por categoria, linter de slop desde a Fase 2, conjunto de avaliação |
| Schema rígido demais | Sites parecidos entre si | Começar com poucos tipos mas estilo rico; formas e variações de layout dão variedade |
| Schema solto demais | IA gera coisas que quebram o render ou a exportação | Toda propriedade nova exige suporte no renderer e no compilador de CSS antes de entrar no schema |
| Drag and drop em iframe | Muito tempo de ajuste fino | Painel de camadas como alternativa confiável; ↑↓ na barra flutuante |
| Responsivo com sobrescritas confuso para leigos | Sites quebrados no celular | IA gera as sobrescritas de celular; modo simples não expõe tamanhos de tela |
| Custo de IA por site | Margem | Modo rápido como padrão para variações, cache de contexto, cota por plano |
| Domínios e TLS | Suporte caro | Usar serviço pronto (Cloudflare for SaaS ou similar) |

## Decisões em aberto

1. **Onde o editor mora.** Recomendação: repositório novo (ou `apps/` num monorepo novo) e o Umami deste repositório como serviço separado de analytics/eventos. O código atual do Umami (Next 12, JS, Prisma, v1.38) não ajuda no editor, e misturar os dois prende o editor a uma base antiga.
2. **Uma página ou várias no MVP?** Recomendação: uma (landing). Reduz navegação, menu e links internos no primeiro corte.
3. **Instâncias de componentes ligadas ou cópia?** Recomendação: cópia no MVP.
4. **Imagens geradas por IA no MVP?** Recomendação: não; banco de imagens resolve o primeiro corte.
5. **Quais modelos oferecer.** Decidir com o conjunto de avaliação da Fase 2, olhando validação de primeira, nota humana, custo e latência.
6. **Modelo de cobrança.** Por site publicado, por workspace com limite de sites, ou por créditos de IA. Afeta as cotas no código, então vale decidir antes da Fase 2.
7. **Exportação permite "levar o site embora" sem plano pago?** É decisão de negócio, mas muda o que a agência percebe como lock-in.
