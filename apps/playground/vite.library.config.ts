import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// Compile the Registry alone. Playground-only selectors must stay out of the package.
export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    copyPublicDir: false,
    emptyOutDir: false,
    rollupOptions: {
      input: 'library.css',
      output: { assetFileNames: 'styles.css' },
    },
  },
});
