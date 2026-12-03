import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';

const config: NextConfig = {
  transpilePackages: ['@sb/schema', '@sb/ops', '@sb/style', '@sb/renderer', '@sb/examples'],
  // Raiz do monorepo (onde está o pnpm-lock.yaml).
  // fileURLToPath converte certo no Windows (D:\...) e decodifica espaços no caminho.
  turbopack: { root: fileURLToPath(new URL('../..', import.meta.url)) },
};

export default config;
