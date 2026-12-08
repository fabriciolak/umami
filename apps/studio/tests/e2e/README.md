# Testes no navegador

Scripts que dirigem o Chromium headless contra o servidor local. Sempre teste numa cópia da página, porque os testes salvam.

```bash
cd apps/studio
pnpm build
mkdir -p /tmp/teste && cp tests/e2e/fixture.html /tmp/teste/
ESTUDIO_ENGINE=local node server/index.mjs &
# aponte o servidor para /tmp/teste pela interface do editor, depois:
cd tests/e2e
node e2e.mjs 'http://127.0.0.1:4174/?file=fixture.html' /tmp/teste/fixture.html
```

Os outros scripts (`phase2.mjs`, `phase3.mjs`, `fxlab.mjs`...) seguem o mesmo formato. O diagnóstico do canvas fica em `data/client.log` e em `GET /api/client-log`.
