import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:4174',
      '/preview': 'http://127.0.0.1:4174',
      '/__editor_bridge.js': 'http://127.0.0.1:4174',
      '/__es_canvas.js': 'http://127.0.0.1:4174',
    },
  },
});
