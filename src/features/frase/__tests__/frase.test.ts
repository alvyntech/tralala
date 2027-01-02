/** A frase cabe inteira na tela, e apagar e limpar são ações separadas (PRD v7, RF01 e §5). */

import { beforeEach, describe, expect, it } from 'vitest';

import { borda, toque } from '@/design-system/tokens';
import { CATALOGO } from '@/domain/catalogo';
import { MENOR_LETRA } from '@/domain/rotulo';
import type { Cartao } from '@/domain/tipos';
import { useFrase } from '@/stores/frase.store';
import {
  ALTURA_DA_FAIXA,
  ALTURA_DA_FRASE,
  ESPACO_NA_FRASE,
  ESPACO_DOS_BOTOES,
  MARGEM_DA_FAIXA,
  cabeAVagaDoAvulso,
  cartaoDaFrase,
  conteudoDoCartao,
  larguraParaAFrase,
} from '../medidas';

/** No tablet, Ouvir leva o nome e fica com uns 130 dp. */
const larguraLivre = (tela: number) =>
  larguraParaAFrase(tela - 2 * MARGEM_DA_FAIXA, tela >= 600 ? 130 : toque.confortavel);

const LIMITES = [2, 3, 4, 5, 6, 7, 8];

describe('cartaoDaFrase', () => {
  it.each([
    [2, 78, 64, 60],
    [3, 50, 64, 46],
    [4, 37, 64, 33],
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
    expect(cartaoDaFrase(8, larguraLivre(768))).toMatchObject({ colunas: 8, altura: 64 });
  });

  it('antes de medir a tela, não devolve tamanho negativo', () => {
    expect(cartaoDaFrase(8, 0)).toMatchObject({ largura: 0, desenho: 0 });
  });
});

describe('a palavra em cada cartão da frase', () => {
  const ROTULOS = CATALOGO.flatMap(({ cartoes }) => cartoes.map(({ rotulo }) => rotulo));

  it.each([320, 360, 390, 430, 768, 820, 1180])('em %i dp, cabe no cartão e se lê', (tela) => {
    for (const limite of LIMITES) {
      const medida = cartaoDaFrase(limite, larguraLivre(tela));
      const largura = medida.largura - 2 * borda.controle;
      const altura = medida.altura - 2 * borda.controle;
      for (const escala of [1, 2]) {
        for (const rotulo of ROTULOS) {
          const { desenho, palavra } = conteudoDoCartao(medida, rotulo, escala);
          if (!palavra) {
            expect(desenho).toBe(medida.desenho);
            continue;
          }
          const aoLado = medida.palavra === 'ao-lado';
          expect(palavra.letra.tamanho).toBeGreaterThanOrEqual(MENOR_LETRA);
          expect(desenho).toBeGreaterThanOrEqual(Math.min(30, medida.desenho));
          expect((aoLado ? desenho : 0) + palavra.largura).toBeLessThanOrEqual(largura);
          expect(
            (aoLado ? 0 : desenho) + palavra.letra.entrelinha * (aoLado ? 1 : palavra.linhas),
          ).toBeLessThanOrEqual(altura);
        }
      }
    }
  });

  it.each([768, 820, 1180])('no tablet de %i dp, com quatro cartões, todas aparecem', (tela) => {
    const medida = cartaoDaFrase(4, larguraLivre(tela));
    const semPalavra = ROTULOS.filter((rotulo) => !conteudoDoCartao(medida, rotulo).palavra);
    expect(semPalavra).toEqual([]);
    expect(conteudoDoCartao(medida, 'EU').desenho).toBeGreaterThanOrEqual(40);
  });

  it('no celular, a palavra curta aparece e a comprida deixa só o desenho', () => {
    const medida = cartaoDaFrase(4, larguraLivre(390));
    expect(conteudoDoCartao(medida, 'EU').palavra).not.toBeNull();
    expect(conteudoDoCartao(medida, 'BANHEIRO')).toEqual({
      desenho: medida.desenho,
      palavra: null,
    });
  });
});

describe('a vaga do cartão que não coube', () => {
  it.each([320, 360, 390, 430])('em %i dp, só existe se os desenhos continuam visíveis', (tela) => {
    for (const limite of LIMITES) {
      if (!cabeAVagaDoAvulso(limite, tela - 2 * MARGEM_DA_FAIXA)) continue;
      const comVaga = larguraLivre(tela) - toque.minimo - ESPACO_DOS_BOTOES;
      expect(cartaoDaFrase(limite, comVaga).desenho).toBeGreaterThanOrEqual(20);
    }
  });

  it('cabe com os quatro cartões do padrão em todo celular à venda', () => {
    for (const tela of [360, 375, 390, 430]) {
      expect(cabeAVagaDoAvulso(4, tela - 2 * MARGEM_DA_FAIXA), `${tela} dp`).toBe(true);
    }
  });

  it('não cabe com oito cartões em 360 dp, nem antes de medir a faixa', () => {
    expect(cabeAVagaDoAvulso(8, 360 - 2 * MARGEM_DA_FAIXA)).toBe(false);
    expect(cabeAVagaDoAvulso(4, 0)).toBe(false);
  });
});

it('a faixa tem a altura que a prancha desconta: 74 dp, vazia ou cheia', () => {
  expect(ALTURA_DA_FAIXA).toBe(74);
  expect(toque.confortavel).toBeLessThan(ALTURA_DA_FRASE);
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
