/**
 * Como os cartões da frase se arrumam para caberem todos de uma vez.
 *
 * Arrastar para ver o resto da frase é gesto, e o modo criança só tem toque
 * simples (PRD v7 §5). Por isso quem cede é o tamanho do cartão: em uma linha
 * enquanto ele fica grande, em duas quando a linha única o deixaria estreito.
 *
 * A conta usa o limite da frase, e não quantos cartões já entraram: assim um
 * cartão novo não encolhe nem empurra os que a criança já escolheu.
 */

import { borda, espaco, toque } from '@/design-system/tokens';

/** Entre um cartão e outro da frase. */
export const ESPACO_NA_FRASE = 4;

/** A altura da tira: o botão e o respiro dele em cima e embaixo. */
export const ALTURA_DA_FRASE = toque.confortavel + 2 * espaco.sm;

const LARGURA_MAXIMA = 64;
/** Com esta altura, duas linhas e o espaço entre elas cabem nos 72 dp da tira. */
const ALTURA_EM_DUAS_LINHAS = 32;

export interface CartaoDaFrase {
  readonly colunas: number;
  readonly largura: number;
  readonly altura: number;
  /**
   * Do alto da tira à primeira fila. Fixo pelo limite: centralizar o que já
   * entrou faria a primeira fila subir quando a segunda começasse.
   */
  readonly topo: number;
  /** Lado do quadrado do desenho, já sem a borda. */
  readonly desenho: number;
}

function cartaoEm(linhas: 1 | 2, limite: number, larguraLivre: number): CartaoDaFrase {
  const colunas = Math.ceil(limite / linhas);
  const cabe = Math.floor((larguraLivre - ESPACO_NA_FRASE * (colunas - 1)) / colunas);
  const largura = Math.max(0, Math.min(LARGURA_MAXIMA, cabe));
  const altura = linhas === 1 ? toque.confortavel : ALTURA_EM_DUAS_LINHAS;
  const desenho = Math.max(0, Math.min(largura, altura) - 2 * borda.controle);
  const topo = (ALTURA_DA_FRASE - linhas * altura - (linhas - 1) * ESPACO_NA_FRASE) / 2;
  return { colunas, largura, altura, topo, desenho };
}

/** A arrumação que deixa o desenho maior. */
export function cartaoDaFrase(limite: number, larguraLivre: number): CartaoDaFrase {
  const umaLinha = cartaoEm(1, limite, larguraLivre);
  const duasLinhas = cartaoEm(2, limite, larguraLivre);
  return duasLinhas.desenho > umaLinha.desenho ? duasLinhas : umaLinha;
}
