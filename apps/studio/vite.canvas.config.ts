import { defineConfig } from 'vite';

// Builds the in-page canvas runtime as one classic script: dist/__es_canvas.js
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    lib: {
      entry: 'src/canvas/main.ts',
      formats: ['iife'],
      name: 'StudioCanvas',
      fileName: () => '__es_canvas.js',
    },
    minify: true,
    sourcemap: false,
  },
});
