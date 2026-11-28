import { defineConfig } from 'vite';

// base relativa: funciona no GitHub Pages com qualquer nome de repositório
export default defineConfig({
  base: './',
  // o chunk da mala 3D (three + gsap) é grande de propósito e só baixa ao chegar a 100%
  build: { target: 'es2020', chunkSizeWarningLimit: 700 },
});
