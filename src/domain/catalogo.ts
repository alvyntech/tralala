/**
 * Catálogo de partida: as 4 pranchas e os 24 cartões do brief §4.
 *
 * Este arquivo é a semente do banco, não o estado do app. Depois de instalado,
 * a verdade está no SQLite — o cuidador pode ocultar, reordenar e acrescentar
 * cartões, e nada disso volta aqui.
 */

import type { Categoria, Conceito } from './tipos';

export interface DefinicaoDeCartao {
  readonly conceito: Conceito;
  readonly rotulo: string;
  /** Como o conceito aparece nos resumos do cuidador (RF21). */
  readonly frase: string;
  /** Necessidade básica de MO3 — nunca bloqueada. */
  readonly basico?: boolean;
}

export interface DefinicaoDePrancha {
  readonly id: string;
  readonly nome: string;
  readonly categoria: Categoria;
  readonly cartoes: readonly DefinicaoDeCartao[];
}

export const CATALOGO: readonly DefinicaoDePrancha[] = [
  {
    id: 'necessidades',
    nome: 'Preciso',
    categoria: 'necessidades',
    cartoes: [
      { conceito: 'fome', rotulo: 'ESTOU COM FOME', frase: 'disse que estava com fome', basico: true },
      { conceito: 'agua', rotulo: 'QUERO ÁGUA', frase: 'pediu água', basico: true },
      { conceito: 'banheiro', rotulo: 'BANHEIRO', frase: 'pediu para ir ao banheiro', basico: true },
      { conceito: 'dormir', rotulo: 'QUERO DORMIR', frase: 'disse que queria dormir', basico: true },
      { conceito: 'dor', rotulo: 'ESTOU COM DOR', frase: 'disse que estava com dor', basico: true },
      { conceito: 'ajuda', rotulo: 'PRECISO DE AJUDA', frase: 'pediu ajuda', basico: true },
    ],
  },
  {
    id: 'emocoes',
    nome: 'Sinto',
    categoria: 'emocoes',
    cartoes: [
      { conceito: 'feliz', rotulo: 'ESTOU FELIZ', frase: 'disse que estava feliz' },
      { conceito: 'triste', rotulo: 'ESTOU TRISTE', frase: 'disse que estava triste' },
      { conceito: 'bravo', rotulo: 'ESTOU BRAVO', frase: 'disse que estava bravo' },
      { conceito: 'medo', rotulo: 'ESTOU COM MEDO', frase: 'disse que estava com medo' },
      { conceito: 'cansado', rotulo: 'ESTOU CANSADO', frase: 'disse que estava cansado' },
      { conceito: 'calmo', rotulo: 'ESTOU CALMO', frase: 'disse que estava calmo' },
    ],
  },
  {
    id: 'diaadia',
    nome: 'Dia a dia',
    categoria: 'diaadia',
    cartoes: [
      { conceito: 'escovar-dentes', rotulo: 'ESCOVAR OS DENTES', frase: 'falou de escovar os dentes' },
      { conceito: 'banho', rotulo: 'TOMAR BANHO', frase: 'falou de tomar banho' },
      { conceito: 'vestir', rotulo: 'VESTIR A ROUPA', frase: 'falou de vestir a roupa' },
      { conceito: 'sapato', rotulo: 'CALÇAR O SAPATO', frase: 'falou de calçar o sapato' },
      { conceito: 'brincar', rotulo: 'QUERO BRINCAR', frase: 'pediu para brincar' },
      { conceito: 'passear', rotulo: 'QUERO PASSEAR', frase: 'pediu para passear' },
    ],
  },
  {
    id: 'nucleo',
    nome: 'Falar',
    categoria: 'nucleo',
    cartoes: [
      { conceito: 'eu', rotulo: 'EU', frase: 'usou EU' },
      { conceito: 'quero', rotulo: 'QUERO', frase: 'usou QUERO' },
      { conceito: 'nao-quero', rotulo: 'NÃO QUERO', frase: 'disse NÃO QUERO' },
      { conceito: 'mais', rotulo: 'MAIS', frase: 'pediu MAIS' },
      { conceito: 'acabou', rotulo: 'ACABOU', frase: 'disse que ACABOU' },
      { conceito: 'ola', rotulo: 'OLÁ', frase: 'disse OLÁ' },
    ],
  },
] as const;

/** Índice conceito → definição, para lookups rápidos. */
export const DEFINICAO_POR_CONCEITO: ReadonlyMap<Conceito, DefinicaoDeCartao> = new Map(
  CATALOGO.flatMap((prancha) => prancha.cartoes.map((cartao) => [cartao.conceito, cartao] as const)),
);

/**
 * Como um conceito é narrado nos resumos. Cartão personalizado não está no
 * catálogo, então cai no rótulo em caixa baixa: "pediu CHUPETA" vira
 * `usou o cartão CHUPETA`.
 */
export function fraseDoConceito(conceito: Conceito, rotulo: string): string {
  return DEFINICAO_POR_CONCEITO.get(conceito)?.frase ?? `usou o cartão ${rotulo}`;
}

/** Conceitos que a §6.1 (MO3) mantém livres em qualquer plano. */
export const NECESSIDADES_BASICAS: readonly Conceito[] = CATALOGO.flatMap((prancha) =>
  prancha.cartoes.filter((cartao) => cartao.basico).map((cartao) => cartao.conceito),
);
