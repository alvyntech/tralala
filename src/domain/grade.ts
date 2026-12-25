/**
 * Grade de cartões — RF02 e as restrições de acessibilidade do §8.
 *
 * A grade é configurável, mas o padrão é decidido pela largura da tela: celular
 * abre em 2×3, tablet em 3×3. O cuidador pode fixar um formato, e aí a escolha
 * dele vence sempre — posição estável vale mais que aproveitamento de tela.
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
const LARGURA_DE_TABLET = 700;

export function resolverGrade(
  preferencia: PreferenciaGrade,
  larguraDaTela: number,
  paisagem: boolean,
): Grade {
  const formato: FormatoGrade =
    preferencia !== 'auto'
      ? preferencia
      : larguraDaTela >= LARGURA_DE_TABLET || paisagem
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

/**
 * Divide os cartões em páginas do tamanho da grade. Página é sempre a mesma
 * para o mesmo conjunto de cartões: a criança navega por posição, e uma carta
 * que troca de página sozinha é uma palavra que sumiu.
 */
export function paginar<T>(itens: readonly T[], capacidade: number): T[][] {
  if (capacidade <= 0) return [itens.slice()];
  const paginas: T[][] = [];
  for (let i = 0; i < itens.length; i += capacidade) {
    paginas.push(itens.slice(i, i + capacidade));
  }
  return paginas.length > 0 ? paginas : [[]];
}

/**
 * As páginas que a criança vê. Cartão oculto não entra (RF08), mas continua no
 * banco. A tela da prancha e o aviso ao cuidador partem daqui, para nunca
 * discordarem sobre onde um cartão está.
 */
export function paginasDaPrancha(cartoes: readonly Cartao[], capacidade: number): Cartao[][] {
  return paginar(
    cartoes.filter((cartao) => !cartao.oculto),
    capacidade,
  );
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
  const indice = paginas.findIndex((pagina) => pagina.some((cartao) => cartao.id === cartaoId));
  return indice === -1 ? null : { pagina: indice + 1, total: paginas.length };
}
