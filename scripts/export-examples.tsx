/**
 * Gera o HTML estático dos sites de exemplo em ./exports/<siteId>/.
 * Uso: pnpm export:examples
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { EXAMPLES } from '@sb/examples';
import { normalizeSite } from '@sb/schema';
import { renderSiteToFiles } from '@sb/renderer/static';

const outRoot = join(process.cwd(), 'exports');
for (const [id, site] of Object.entries(EXAMPLES)) {
  const doc = normalizeSite(site);
  for (const file of renderSiteToFiles(doc)) {
    const path = join(outRoot, id, file.file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, file.html);
    console.log(`${path}  (${(file.html.length / 1024).toFixed(1)} KB)`);
  }
}
