import type { NextConfig } from 'next';

const config: NextConfig = {
  transpilePackages: ['@sb/schema', '@sb/ops', '@sb/style', '@sb/renderer', '@sb/examples'],
  // Raiz do monorepo (onde está o pnpm-lock.yaml).
  turbopack: { root: new URL('../..', import.meta.url).pathname },
};

export default config;
