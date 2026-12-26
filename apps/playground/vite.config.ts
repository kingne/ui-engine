import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { generateApi } from './component-api';
import { buildRegistry } from './registry';
import { entries, exampleCode } from './src/catalog';

function shadcnRegistry(): Plugin {
  return {
    name: 'ui-engine-shadcn-registry',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split('?')[0];
        if (!path || !/^\/(?:registry|r\/[\w-]+)\.json$/.test(path)) return next();
        const json = buildRegistry().get(path.slice(1));
        response.setHeader('Content-Type', 'application/json; charset=utf-8');
        if (!json) response.statusCode = 404;
        response.end(json ?? '{"error":"Unknown registry item"}');
      });
    },
    generateBundle() {
      for (const [fileName, source] of buildRegistry()) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}

// Vite compiles the very same snippets that readers copy and test:package installs.
// Keep the compiler and file access on the build side of this boundary.
function documentation(): Plugin {
  const route = 'virtual:ui-docs';
  const source = fileURLToPath(new URL('./src/__example_', import.meta.url));
  const samples = new Map(
    entries.map((entry) => [`${source}${entry.name}.tsx`, exampleCode(entry)]),
  );
  return {
    name: 'ui-engine-docs',
    resolveId(id) {
      if (id === route) return `\0${route}`;
      if (samples.has(id)) return id;
    },
    load(id) {
      if (id === `\0${route}`) {
        const api = generateApi(entries);
        const imports = entries.map(
          ({ name }) => `import ${name} from ${JSON.stringify(`${source}${name}.tsx`)};`,
        );
        return [
          ...imports,
          `export const examples = {${entries.map((e) => e.name).join(',')}};`,
          `export const props = ${JSON.stringify(api)};`,
        ].join('\n');
      }
      return samples.get(id);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [documentation(), shadcnRegistry(), react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/')) return 'vendor';
          if (id.includes('/packages/') || id.includes('/registry/')) return 'ui-engine';
        },
      },
    },
  },
});
