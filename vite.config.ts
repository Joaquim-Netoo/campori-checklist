import { defineConfig } from 'vite';

// base relativa: funciona no GitHub Pages com qualquer nome de repositório
export default defineConfig({
  base: './',
  build: { target: 'es2020' },
});
