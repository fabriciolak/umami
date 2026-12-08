# 16. Craft (código de front)

| Ponto | Arquivo | Recomendação |
| --- | --- | --- |
| iframe da construção recarrega a página inteira a cada seção e perde a rolagem | `Onboarding.tsx` | aceitável agora; depois trocar só a seção via `postMessage` |
| Escolha do bloco por hash, sem filtro | `direcao.ts` `secaoLocal` | filtrar blocos com menu próprio quando há cabeçalho; trocar textos de exemplo |
| Seções da IA só em memória | `Onboarding.tsx` | gravar no workspace a cada seção |
| Ajustes locais sem histórico | `Onboarding.tsx` | pilha de direções anteriores |
| Cores de badge fixas | `studio.css` | ok, têm versão escura |
