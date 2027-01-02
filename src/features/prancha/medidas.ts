/**
 * Quanto a tela da prancha gasta em volta dos cartões, em dp.
 *
 * Os números repetem as classes dos componentes: mudou a altura de uma barra,
 * mude aqui. É desta conta que sai o tamanho do cartão, e dela depende o que os
 * ajustes oferecem.
 */

import { borda, discreto, espaco, raio, relevo, toque } from '@/design-system/tokens';
import {
  TABLET,
  formatosQueCabem,
  ladoMenor,
  tamanhoDoCartao,
  type Bordas,
  type MedidasDaPrancha,
  type Tela,
} from '@/domain/grade';
import type { EspacoDoRotulo } from '@/domain/rotulo';
import type { FormatoGrade } from '@/domain/tipos';
import { ALTURA_DA_FAIXA } from '@/features/frase/medidas';

/**
 * `TopoDoCelular`: o botão e 4 dp em cima e embaixo. Sem o topo, a `BarraDePaginas` em
 * linha tem esta mesma altura, e conta sempre, porque um cartão a mais a abre.
 */
export const ALTURA_DO_TOPO = toque.minimo + 2 * espaco.xs;
/** `SeletorDePranchas`: pt-1, pb-1.5 e botão, com o relevo dentro dele. */
const PRANCHAS = 4 + 6 + toque.confortavel;

const BARRAS_DO_CELULAR = ALTURA_DO_TOPO + ALTURA_DA_FAIXA + PRANCHAS;
/** As pranchas ficam no topo, e as páginas ao lado delas. */
const BARRAS_DO_TABLET = ALTURA_DA_FAIXA + PRANCHAS;

/** Quanto as barras tomam da altura, com o aparelho em pé ou com o tablet deitado. */
export function alturaDasBarras(tela: Tela): number {
  return ladoMenor(tela) >= TABLET ? BARRAS_DO_TABLET : BARRAS_DO_CELULAR;
}

/** `BarraDePaginas` no topo: dois botões, o número e os espaços entre eles. */
export const LARGURA_DAS_PAGINAS = 3 * toque.confortavel + 2 * 6;

const LARGURA_DA_MARCA = 116;

/**
 * A marca é a primeira a ceder. O tamanho dela conta com as páginas mesmo quando a
 * prancha não as tem, para ela não mudar de uma prancha para outra.
 */
export function larguraDaMarca(larguraDaJanela: number): number {
  const noCelular =
    larguraDaJanela - LARGURA_DAS_PAGINAS - toque.minimo - 4 * espaco.sm - espaco.xs;
  return Math.max(0, Math.min(LARGURA_DA_MARCA, noCelular));
}

/** A coluna do lado, com páginas e pranchas, no celular deitado. */
export const LARGURA_DA_COLUNA = 216;

const ALTURA_BAIXA = 500;
/** Todo celular deitado passa disto. Com menos, a coluna espremeria os cartões. */
const LARGURA_PARA_A_COLUNA = 500;

/**
 * Como as barras ficam em volta da grade. A grade não muda: são sempre as mesmas
 * linhas e colunas.
 *
 * - `celular`: o topo e a frase acima dos cartões, as pranchas embaixo.
 * - `tablet`: as pranchas vão para o topo, e sobra mais altura para os cartões.
 * - `compacto`: celular pequeno em pé. Com o topo, o cartão ficaria com menos de 2 cm de
 *   altura. A marca sai, a área do adulto fica ao lado das pranchas, e a linha das páginas
 *   só aparece na prancha que tem mais de uma.
 * - `com-coluna`: celular deitado. Sobra largura e falta altura, e três linhas de
 *   cartão teriam uns 44 dp cada num celular comum, menos que o mínimo de toque.
 *   Páginas e pranchas vão para uma coluna do lado.
 * - `janela-pequena`: o app em meia tela de um celular pequeno. É mais larga que
 *   alta, mas a coluna tomaria mais da metade dela, e sumiriam os desenhos e a frase.
 *   As barras ficam empilhadas, menos a das páginas, que vai em pé ao lado da grade:
 *   por cima, deixaria os cartões com menos de 20 dp de altura.
 */
export type ArranjoDaTela = 'celular' | 'tablet' | 'compacto' | 'com-coluna' | 'janela-pequena';

/** Depende da grade: a mesma tela tem altura para o topo com duas linhas, e não com quatro. */
export function arranjoDaTela(janela: Tela, bordas: Bordas, formato: FormatoGrade): ArranjoDaTela {
  const { width, height } = janela;
  if (width > height && height < ALTURA_BAIXA) {
    return width >= LARGURA_PARA_A_COLUNA ? 'com-coluna' : 'janela-pequena';
  }
  if (width >= TABLET) return 'tablet';
  const cartao = tamanhoDoCartao(formato, janela, {
    bordas,
    barras: BARRAS_DO_CELULAR,
    espaco: espaco.sm,
  });
  return cartao.height >= toque.cartao ? 'celular' : 'compacto';
}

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

const medidasEmPe = (tela: Tela, bordas: Bordas): MedidasDaPrancha => ({
  bordas: bordasEmPe(tela, bordas),
  barras: alturaDasBarras(tela),
  espaco: espaco.sm,
});

export function formatosDoAparelho(tela: Tela, bordas: Bordas): FormatoGrade[] {
  return formatosQueCabem(tela, medidasEmPe(tela, bordas), toque.cartao);
}

/** O tamanho do cartão com o aparelho em pé, para a amostra dos ajustes. */
export function cartaoEmPe(formato: FormatoGrade, tela: Tela, bordas: Bordas): Tela {
  const emPe = { width: ladoMenor(tela), height: Math.max(tela.width, tela.height) };
  return tamanhoDoCartao(formato, emPe, medidasEmPe(tela, bordas));
}

/** `CartaoDeFala`: em volta do desenho e do rótulo. */
export const RESPIRO_DO_CARTAO = espaco.xs;
export interface EstadoDoCartao {
  readonly altoContraste: boolean;
  readonly visualDiscreto: boolean;
  readonly destacado: boolean;
}

/** A borda de que `espacoDoRotulo` precisa. O visual discreto não a muda. */
export function espessuraDoCartao(altoContraste: boolean): number {
  return altoContraste ? borda.cartaoGrande : borda.cartao;
}

/**
 * A borda, o relevo e o respiro do cartão. A soma dos três é sempre a mesma: o que um
 * perde, o respiro ganha. Assim o destaque e o visual discreto não movem nem redimensionam
 * o desenho e o rótulo.
 */
export function molduraDoCartao({ altoContraste, visualDiscreto, destacado }: EstadoDoCartao) {
  const total = espessuraDoCartao(altoContraste) + RESPIRO_DO_CARTAO;
  const linha = visualDiscreto
    ? altoContraste
      ? discreto.bordaEmContraste
      : discreto.borda
    : espessuraDoCartao(altoContraste);
  const lado = linha + (destacado ? borda.anelDoCartao : 0);
  const base = lado + (visualDiscreto ? 0 : relevo.cartao);
  return {
    borderRadius: visualDiscreto ? discreto.raio : raio.cartao,
    borderWidth: lado,
    borderBottomWidth: base,
    padding: total - lado,
    paddingBottom: total + relevo.cartao - base,
  };
}

/** `CartaoDeFala`: a largura mínima do rótulo ao lado do desenho. */
export const LARGURA_MINIMA_AO_LADO = 80;

/** Duas linhas com os 22 px que o PRD pede. */
const DUAS_LINHAS = 50;

/**
 * Onde o rótulo pode ficar dentro do cartão. Embaixo, ele fica com até metade da
 * altura: o desenho é o que a criança lê, e a letra maior não pode expulsá-lo. No
 * cartão baixo do celular pequeno, passa um pouco da metade para chegar aos 22 px.
 *
 * O relevo fica dentro da altura do cartão: o alvo de toque o inclui, e a grade não
 * muda por causa dele. Quem cede é o espaço de dentro.
 */
export function espacoDoRotulo(cartao: Tela, espessura: number, aoLado: boolean): EspacoDoRotulo {
  const largura = cartao.width - 2 * (espessura + RESPIRO_DO_CARTAO);
  const altura = cartao.height - 2 * (espessura + RESPIRO_DO_CARTAO) - relevo.cartao;
  return aoLado
    ? { largura: Math.max(LARGURA_MINIMA_AO_LADO, largura - altura), altura }
    : { largura, altura: Math.max(altura / 2, Math.min(DUAS_LINHAS, altura * 0.6)) };
}
