/**
 * Quanto a tela da prancha gasta em volta dos cartões, em dp.
 *
 * Os números repetem as classes dos componentes: mudou a altura de uma barra,
 * mude aqui. É desta conta que sai o tamanho do cartão, e dela depende o que os
 * ajustes oferecem.
 */

import { borda, espaco, toque } from '@/design-system/tokens';
import { TABLET, formatosQueCabem, ladoMenor, type Bordas, type Tela } from '@/domain/grade';
import type { FormatoGrade } from '@/domain/tipos';

/** `TiraDeFrase`: p-2 em cima e embaixo, controle e linha. */
const FRASE = 2 * espaco.sm + toque.confortavel + borda.controle;
/** `BarraDePaginas`: pt-2 e botão. Conta sempre, porque um cartão a mais a abre. */
const PAGINAS = espaco.sm + toque.confortavel;
/** `SeletorDePranchas`: linha, pt-1.5, pb-2.5 e botão. */
const PRANCHAS = borda.controle + 6 + 10 + toque.minimo;

export const ALTURA_DAS_BARRAS = FRASE + PAGINAS + PRANCHAS;

/** O maior indicador de início do iPhone. */
const RODAPE_DO_CELULAR = 34;

/**
 * As bordas que o aparelho tem em pé. Com o celular deitado o recorte da câmera
 * vai para o lado e o rodapé encolhe, então a conta supõe o pior: a lista pode
 * ficar mais curta, mas nunca oferece um cartão pequeno demais.
 */
function bordasEmPe(tela: Tela, bordas: Bordas): Bordas {
  const celularDeitado = tela.width > tela.height && ladoMenor(tela) < TABLET;
  if (!celularDeitado) return bordas;
  return {
    top: Math.max(bordas.top, bordas.left, bordas.right),
    bottom: Math.max(bordas.bottom, RODAPE_DO_CELULAR),
    left: 0,
    right: 0,
  };
}

export function formatosDoAparelho(tela: Tela, bordas: Bordas): FormatoGrade[] {
  return formatosQueCabem(
    tela,
    { bordas: bordasEmPe(tela, bordas), barras: ALTURA_DAS_BARRAS, espaco: espaco.sm },
    toque.cartao,
  );
}
