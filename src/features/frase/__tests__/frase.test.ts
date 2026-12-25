/** A frase cabe inteira na tela, e apagar e limpar são ações separadas (PRD v7, RF01 e §5). */

import { beforeEach, describe, expect, it } from 'vitest';

import { espaco, toque } from '@/design-system/tokens';
import type { Cartao } from '@/domain/tipos';
import { useFrase } from '@/stores/frase.store';
import { ALTURA_DA_FRASE, ESPACO_NA_FRASE, cartaoDaFrase } from '../medidas';

/** O que sobra para os cartões: bordas da tira, três botões e três espaços. */
const larguraLivre = (tela: number) =>
  tela - 2 * espaco.sm - 2 * toque.confortavel - toque.minimo - 3 * espaco.sm;

const LIMITES = [2, 3, 4, 5, 6, 7, 8];

describe('cartaoDaFrase', () => {
  it.each([
    [2, 64, 56, 52],
    [3, 50, 56, 46],
    [4, 37, 56, 33],
    [5, 50, 32, 28],
    [6, 50, 32, 28],
    [7, 37, 32, 28],
    [8, 37, 32, 28],
  ])('em 360 dp, com %i cartões', (limite, largura, altura, desenho) => {
    expect(larguraLivre(360)).toBe(160);
    expect(cartaoDaFrase(limite, 160)).toMatchObject({ largura, altura, desenho });
  });

  it.each([320, 360, 390, 430, 768, 1180])('em %i dp, todos cabem sem arrastar', (tela) => {
    const livre = larguraLivre(tela);
    for (const limite of LIMITES) {
      const { colunas, largura, altura, topo } = cartaoDaFrase(limite, livre);
      const linhas = Math.ceil(limite / colunas);
      expect(colunas * largura + (colunas - 1) * ESPACO_NA_FRASE).toBeLessThanOrEqual(livre);
      // Com a frase cheia, sobra o mesmo em cima e embaixo, e nada fica cortado.
      expect(topo).toBeGreaterThan(0);
      expect(2 * topo + linhas * altura + (linhas - 1) * ESPACO_NA_FRASE).toBe(ALTURA_DA_FRASE);
    }
  });

  it('no tablet, a frase mais longa fica em uma linha', () => {
    expect(cartaoDaFrase(8, larguraLivre(768))).toMatchObject({ colunas: 8, largura: 64 });
  });

  it('antes de medir a tela, não devolve tamanho negativo', () => {
    expect(cartaoDaFrase(8, 0)).toMatchObject({ largura: 0, desenho: 0 });
  });
});

describe('apagar e limpar', () => {
  const cartao = (id: string) => ({ id }) as Cartao;
  const ids = () => useFrase.getState().cartoes.map(({ id }) => id);

  beforeEach(() => {
    useFrase.setState({ cartoes: ['eu', 'quero', 'agua'].map(cartao), limite: 4 });
  });

  it('apagar tira só o último', () => {
    useFrase.getState().apagarUltimo();
    expect(ids()).toEqual(['eu', 'quero']);
  });

  it('limpar tira todos', () => {
    useFrase.getState().limpar();
    expect(ids()).toEqual([]);
  });
});
