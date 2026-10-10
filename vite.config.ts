/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

// Quran 85 Mastery — local-first. No backend, no external CDN/font dependency.
//
// Every build has a name of its own. The app carries it, and the server says
// which build is published (version.json). A copy of the app that stays open
// compares the two when it comes to the front, and loads itself again when
// they differ: see src/app/keep-current.ts. Nothing of the app is kept in the
// browser; there is no service worker except public/sw.js, which retires the
// one earlier builds installed.
const build = Date.now().toString(36);

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'build-name',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'version.json',
          source: `${JSON.stringify({ build })}\n`,
        });
      },
    },
  ],
  define: { __BUILD__: JSON.stringify(build) },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/services/**', 'src/domain/**'],
    },
  },
});
