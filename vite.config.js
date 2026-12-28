import { defineConfig } from 'vite';
export default defineConfig({ base: '/', build: { rollupOptions: { input: ['index.html', 'admin.html'] }, target: 'es2022', chunkSizeWarningLimit: 900, assetsInlineLimit: 0, modulePreload: { polyfill: false } } });
