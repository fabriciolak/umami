import { defineConfig } from 'vite';

// Motion runtime for published pages: dist/__es_fx.js (inlined into the HTML on save)
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    lib: { entry: 'src/fx/standalone.ts', formats: ['iife'], name: 'StudioFX', fileName: () => '__es_fx.js' },
    minify: true,
  },
});
