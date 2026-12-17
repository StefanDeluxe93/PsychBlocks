import { defineConfig } from 'vitest/config';

export default defineConfig({
  // './' permite alojar la app en cualquier carpeta o abrir el build desde un servidor estático simple.
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1800,
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
});
