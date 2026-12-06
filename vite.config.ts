import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, relative } from 'node:path';

/** Generates the service worker with a precache list of every emitted asset + public files. */
function serviceWorker(): Plugin {
  return {
    name: 'elite-moms-sw',
    apply: 'build',
    generateBundle(_o, bundle) {
      const pub = resolve(__dirname, 'public');
      const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(resolve(d, e.name)) : [resolve(d, e.name)]));
      const publicFiles = walk(pub).map((f) => relative(pub, f).split('\\').join('/'));
      const files = ['./', ...Object.keys(bundle), ...publicFiles].map((f) => (f === './' ? f : `./${f}`));
      const template = readFileSync(resolve(__dirname, 'sw-template.js'), 'utf8');
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: template.replace('__PRECACHE__', JSON.stringify(files)).replace('__VERSION__', Date.now().toString(36)) });
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  base: './',
  // The single-file build cannot load lazy chunks from file://, so it folds them into one script.
  build: process.env.SINGLE ? { rollupOptions: { output: { inlineDynamicImports: true } } } : undefined,
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
} as Parameters<typeof defineConfig>[0]);
