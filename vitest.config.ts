import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

/**
 * Os testes rodam em Node, sem simulador. Módulo nativo do Expo não existe aqui:
 * cada teste troca por um dublê o que a lógica dele alcança.
 *
 * Só `src/` é varrido. Em `app/`, o Expo Router trata todo arquivo como rota, e
 * um teste ali entraria no bundle.
 */
export default defineConfig({
  // O alias espelha o do tsconfig.json e o do babel.config.js.
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  // Como no Metro: o JSX dos desenhos não importa o React.
  esbuild: { jsx: 'automatic' },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    setupFiles: ['./vitest.setup.ts'],
  },
});
