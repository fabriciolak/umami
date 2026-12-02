# 06. Extra: eventos e automação

Fica para depois do núcleo estar sólido. O modelo de dados já reserva espaço para isto, então não é preciso decidir tudo agora, só não fechar portas.

## Conceito

```
Gatilho (evento)  ──▶  Condição (segmento)  ──▶  Ação
clique no botão X      origem = instagram         adicionar tag "promo"
envio do formulário    utm_campaign = black       enviar e-mail
visita à página        tag = cliente              chamar webhook
scroll ≥ 60%                                       redirecionar
tempo ≥ 30s
```

E, separado das regras, **experimentos**: variantes de um bloco ou de uma página, com divisão de tráfego e uma métrica de conversão.

## Modelo

```ts
interface EventRule {
  id: string;
  siteId: string;
  trigger:
    | { kind: 'click'; nodeId: NodeId }
    | { kind: 'formSubmit'; nodeId: NodeId }
    | { kind: 'pageView'; pageId: NodeId }
    | { kind: 'scroll'; pageId: NodeId; percent: number }
    | { kind: 'timeOnPage'; pageId: NodeId; seconds: number };
  segment?: Segment;
  actions: Action[];
  enabled: boolean;
}

type Segment = { all: Condition[] } | { any: Condition[] };
type Condition =
  | { field: 'source' | 'utm_source' | 'utm_medium' | 'utm_campaign' | 'referrer'; op: 'eq' | 'contains'; value: string }
  | { field: 'tag'; op: 'has' | 'notHas'; value: string }
  | { field: 'device'; op: 'eq'; value: 'desktop' | 'tablet' | 'mobile' };

type Action =
  | { kind: 'redirect'; link: Link }               // roda no navegador
  | { kind: 'sendEmail'; templateId: string; to: 'lead' | string }
  | { kind: 'tagLead'; tag: string }
  | { kind: 'webhook'; url: string; secretRef: string };

interface Experiment {
  id: string;
  siteId: string;
  target: { kind: 'node'; nodeId: NodeId } | { kind: 'page'; pageId: NodeId };
  variants: { id: string; weight: number; tree?: NestedNode }[]; // variante A = original
  goal: EventRule['trigger'];
  status: 'draft' | 'running' | 'stopped';
}
```

## Onde roda cada coisa

| Parte | Onde |
| --- | --- |
| Captura de eventos | Script leve no site publicado (< 3 KB) |
| Redirecionar | No navegador, pelo próprio script |
| Atribuição de variante A/B | Na borda (CDN/worker), para evitar o "pisca" de conteúdo. Cookie fixa a variante |
| Avaliação de segmento + e-mail, tag, webhook | No servidor, por uma fila |
| Relatório de conversão | Consulta sobre os eventos armazenados |

```
site publicado ──(script)──▶ /api/collect ──▶ eventos (armazenamento)
                                   │
                                   └──▶ fila ──▶ worker: avalia regras ──▶ e-mail / tag / webhook
```

## Reaproveitando o Umami deste repositório

O Umami já resolve boa parte da coleta:

| O que precisamos | O que o Umami 1.38 já tem |
| --- | --- |
| Script de rastreamento leve | `tracker/index.js` (pageview automático, eventos via `data-umami-event` e `umami.trackEvent`) |
| Endpoint de coleta | `pages/api/collect.js` |
| Sessão, origem, dispositivo, país | tabela `session` |
| Eventos com dados | `event` + `event_data` (JSON) |
| Relatórios por site | API `pages/api/website/[id]/*` e dashboard |

O que falta construir em cima:

- Novos tipos de evento no script: scroll %, tempo na página, envio de formulário, e envio de `nodeId`, `variantId` e UTMs.
- Identidade do lead (e-mail do formulário ligado à sessão) e tags por lead.
- Regras, ações, fila e worker.
- Experimentos: atribuição na borda e relatório por variante com intervalo de confiança.

Caminhos possíveis (decisão em [08-roadmap.md](08-roadmap.md#decisões-em-aberto)):

1. **Umami como serviço separado**: o construtor publica sites com o script do Umami apontando para uma instância própria e consome a API dela. Menos acoplamento; o Umami pode ser atualizado para a v2 sem tocar no editor.
2. **Extrair só o tracker e o schema de eventos** para dentro do produto. Mais controle, mais código para manter.

A recomendação inicial é o caminho 1, porque o extra é secundário e o Umami já está pronto.

## Canvas de fluxo (opcional)

Visualização em nós e conexões: páginas → eventos → condições → ações. Gerada a partir das `EventRule`, não é a fonte de verdade. Começa só como leitura; edição pelo canvas só se o uso mostrar demanda.

## Privacidade

- Banner de consentimento configurável quando o site usar ações que identificam pessoas (tag de lead, e-mail).
- O Umami já não usa cookies para pageviews; os cookies de variante A/B e de lead entram só quando o recurso estiver ligado.
- Webhooks com segredo assinado (HMAC) e repetição com limite.
