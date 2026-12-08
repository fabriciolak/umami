# Testes no navegador

`editor.mjs` dirige o editor num Chromium headless (Playwright) e confere as camadas, inserir seção e elemento, a seleção de um texto com a tipografia no Design, Dados da página mudando o `<title>`, o zoom, o chat da IA (motor Terminal respondido pelo próprio teste, sem gastar token), a visão de cliente editando texto e se a página não deu erro. Ele não salva nada.

```bash
cd apps/studio
pnpm build
ESTUDIO_ENGINE=local ESTUDIO_WORKSPACES=/tmp/ws node server/index.mjs &
# crie um workspace pela interface (ou importe tests/e2e/fixture.html) e use o id dele:
node tests/e2e/editor.mjs http://127.0.0.1:4174 <id-do-workspace> /tmp/prints
```

O diagnóstico do canvas fica em `data/client.log` e em `GET /api/client-log`.
