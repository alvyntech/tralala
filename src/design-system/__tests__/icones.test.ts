/**
 * Ícone é desenho, nunca caractere: cada sistema desenha o ▶ e o ⚙ de um jeito, e
 * alguns os trocam por emoji. Vale também para o texto que manda tocar num botão.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const raiz = resolve(import.meta.dirname, '../../..');
const SIMBOLOS = /[▶◀►◄⌫⚙←→↑↓✓☑☐✕✖🗑🔊🔒]/u;

/** Blocos e linhas inteiras de comentário. Neles, o símbolo explica a regra. */
const semComentarios = (codigo: string) =>
  codigo.replaceAll(/\/\*[\s\S]*?\*\//g, '').replaceAll(/^\s*\/\/.*$/gm, '');

const arquivos = ['app', 'src'].flatMap((pasta) =>
  readdirSync(join(raiz, pasta), { recursive: true, encoding: 'utf8' })
    .filter((nome) => /\.tsx?$/.test(nome) && !nome.includes('__tests__'))
    .map((nome) => join(pasta, nome)),
);

describe('nenhuma tela usa caractere no lugar de ícone', () => {
  it('encontra os arquivos', () => {
    expect(arquivos).toContain(join('src', 'features', 'frase', 'TiraDeFrase.tsx'));
  });

  it.each(arquivos)('%s', (arquivo) => {
    expect(semComentarios(readFileSync(join(raiz, arquivo), 'utf8'))).not.toMatch(SIMBOLOS);
  });
});
