import type { NextConfig } from 'next';

const config: NextConfig = {
  transpilePackages: ['@sb/schema', '@sb/ops', '@sb/style', '@sb/renderer', '@sb/examples'],
  // O repositório pai (Umami) tem outro lockfile; a raiz deste projeto é site-builder/.
  turbopack: { root: new URL('../..', import.meta.url).pathname },
};

export default config;
