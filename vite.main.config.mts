import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const packageJson = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as { dependencies?: Record<string, string> };

// Las dependencias de ejecución se resuelven desde node_modules en tiempo de
// ejecución. Esto es necesario para módulos nativos como sqlite3.
const dependencies = Object.keys(packageJson.dependencies ?? {});

export default defineConfig({
  build: {
    rollupOptions: {
      external: dependencies,
    },
  },
});
