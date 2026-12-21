import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    target: 'es2020',
    sourcemap: false,
    assetsInlineLimit: 4096,
    // three.js had its own chunk for the point-cloud hero; since 2026-12-21 the hero is a photo and three is not imported.
    // If src/hero.js comes back, restore: rollupOptions: { output: { manualChunks: { three: ['three'] } } }
  },
});
