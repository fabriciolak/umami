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

## O que construir

- Script de rastreamento próprio, pequeno, injetado só nos sites com o extra ligado: pageview, clique em nós marcados, envio de formulário, scroll %, tempo na página, com `nodeId`, `variantId` e UTMs.
- Endpoint de coleta e tabelas de sessão e eventos (ou um banco colunar se o volume pedir).
- Identidade do lead (e-mail do formulário ligado à sessão) e tags por lead.
- Regras, ações, fila e worker.
- Experimentos: atribuição na borda e relatório por variante com intervalo de confiança.

Alternativa, se o extra precisar sair rápido: usar um analytics open source hospedado à parte só para a coleta e consumir a API dele. Decisão em [08-roadmap.md](08-roadmap.md#decisões-em-aberto).

## Canvas de fluxo (opcional)

Visualização em nós e conexões: páginas → eventos → condições → ações. Gerada a partir das `EventRule`, não é a fonte de verdade. Começa só como leitura; edição pelo canvas só se o uso mostrar demanda.

## Privacidade

- Banner de consentimento configurável quando o site usar ações que identificam pessoas (tag de lead, e-mail).
- Pageviews sem cookie; os cookies de variante A/B e de lead entram só quando o recurso estiver ligado.
- Webhooks com segredo assinado (HMAC) e repetição com limite.
