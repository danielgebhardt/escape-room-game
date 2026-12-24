import { defineConfig } from 'vitest/config';
import { webApp } from './scripts/lib/webapp.ts';

const run = process.env.GITHUB_RUN_NUMBER;
export default defineConfig({
  // relative paths so the build works under a sub-path (GitHub Pages)
  base: './',
  plugins: [webApp()],
  define: { __APP_VERSION__: JSON.stringify(run ? `0.1.${run}` : 'dev') },
  build: { target: 'es2022', chunkSizeWarningLimit: 3000 },
  test: { include: ['tests/**/*.test.ts'] },
});
