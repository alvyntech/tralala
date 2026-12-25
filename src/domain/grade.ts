/**
 * Grade de cartões — RF02 e as restrições de acessibilidade do §8.
 *
 * A grade é configurável, mas o padrão é decidido pelo tamanho do aparelho:
 * celular abre em 2×3, tablet em 3×3. O cuidador pode fixar um formato, e aí a
 * escolha dele vence sempre — posição estável vale mais que aproveitamento de tela.
 */

import type { Cartao, FormatoGrade, PreferenciaGrade } from './tipos';

export interface Grade {
  readonly colunas: number;
  readonly linhas: number;
  readonly capacidade: number;
  readonly formato: FormatoGrade;
}

const FORMATOS: Record<FormatoGrade, { colunas: number; linhas: number }> = {
  '2x2': { colunas: 2, linhas: 2 },
  '2x3': { colunas: 2, linhas: 3 },
  '3x3': { colunas: 3, linhas: 3 },
};

/** A partir daqui a tela comporta 3 colunas sem encolher o alvo de toque. */
const LADO_DE_TABLET = 700;

/** A largura do aparelho em pé, em dp. É o mesmo número com ele deitado. */
export function ladoMenor(tela: { readonly width: number; readonly height: number }): number {
  return Math.min(tela.width, tela.height);
}

/** Decide pelo lado menor da tela: girar não o muda, então não muda a grade. */
export function resolverGrade(preferencia: PreferenciaGrade, ladoMenorDaTela: number): Grade {
  const formato: FormatoGrade =
    preferencia !== 'auto'
      ? preferencia
      : ladoMenorDaTela >= LADO_DE_TABLET
        ? '3x3'
        : '2x3';

  const { colunas, linhas } = FORMATOS[formato];
  return { colunas, linhas, capacidade: colunas * linhas, formato };
}

export const FORMATOS_DISPONIVEIS: readonly FormatoGrade[] = ['2x2', '2x3', '3x3'];

export function descreverFormato(formato: PreferenciaGrade): string {
  switch (formato) {
    case 'auto':
      return 'Automático — 6 no celular, 9 no tablet';
    case '2x2':
      return '4 cartões — os maiores possíveis';
    case '2x3':
      return '6 cartões — padrão do celular';
    case '3x3':
      return '9 cartões — mais vocabulário à vista';
  }
}

/** Os lugares de uma página, na ordem da grade. `null` é um espaço vazio. */
export type PaginaDaPrancha = readonly (Cartao | null)[];

/**
 * As páginas que a criança vê. Cada cartão fica no lugar guardado no banco:
 * oculto (RF08) ou apagado, deixa o espaço vazio e ninguém é puxado para lá.
 *
 * Uma página vazia no meio continua contando, porque tirá-la mudaria quantas
 * vezes a criança toca na seta para chegar às seguintes. No fim não: ali não há
 * nada para encontrar.
 *
 * A tela da prancha e o aviso ao cuidador partem daqui, para nunca discordarem
 * sobre onde um cartão está.
 */
export function paginasDaPrancha(
  cartoes: readonly Cartao[],
  capacidade: number,
): PaginaDaPrancha[] {
  const visiveis = cartoes.filter((cartao) => !cartao.oculto);
  const lugares = 1 + Math.max(-1, ...visiveis.map((cartao) => cartao.posicao));
  const paginas = Array.from({ length: Math.max(1, Math.ceil(lugares / capacidade)) }, () =>
    Array<Cartao | null>(capacidade).fill(null),
  );
  visiveis.forEach((cartao) => {
    paginas[Math.floor(cartao.posicao / capacidade)]![cartao.posicao % capacidade] = cartao;
  });
  return paginas;
}

/** O lugar de um cartão novo: depois de todos, inclusive dos ocultos. */
export function proximaPosicao(cartoes: readonly Cartao[]): number {
  return 1 + Math.max(-1, ...cartoes.map((cartao) => cartao.posicao));
}

/**
 * Dois cartões no mesmo lugar é defeito, e um esconderia o outro. O primeiro
 * fica; o repetido vai para depois do último, sem mover mais ninguém.
 */
export function separarPosicoes(cartoes: readonly Cartao[]): Cartao[] {
  const ocupadas = new Set<number>();
  let livre = proximaPosicao(cartoes);
  return cartoes
    .map((cartao) => {
      if (cartao.posicao < 0 || ocupadas.has(cartao.posicao)) {
        return { ...cartao, posicao: livre++ };
      }
      ocupadas.add(cartao.posicao);
      return cartao;
    })
    .sort((a, b) => a.posicao - b.posicao);
}

/**
 * A página pedida, ou a última que existe. Ocultar cartões ou mudar a grade
 * pode acabar com a página aberta, e a criança não pode cair numa tela vazia.
 */
export function limitarPagina(pagina: number, total: number): number {
  return Math.max(0, Math.min(pagina, total - 1));
}

export interface LugarDoCartao {
  /** Como o adulto conta: a primeira página é a 1. */
  readonly pagina: number;
  readonly total: number;
}

/** Em que página o cartão está. `null` quando a criança não o vê. */
export function lugarDoCartao(
  cartoes: readonly Cartao[],
  cartaoId: string,
  capacidade: number,
): LugarDoCartao | null {
  const paginas = paginasDaPrancha(cartoes, capacidade);
  const indice = paginas.findIndex((pagina) => pagina.some((cartao) => cartao?.id === cartaoId));
  return indice === -1 ? null : { pagina: indice + 1, total: paginas.length };
}
