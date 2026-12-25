/**
 * Catálogo de partida: as 4 pranchas, os 24 cartões do brief §4 e as três
 * palavras do PRD v7 §10.
 *
 * Este arquivo é a semente do banco, não o estado do app. Depois de instalado,
 * a verdade está no SQLite — o cuidador pode ocultar, reordenar e acrescentar
 * cartões, e nada disso volta aqui.
 *
 * O vocabulário é provisório: falta a revisão de duas fonoaudiólogas
 * (docs/drafts/revisao-vocabulario.md). Rótulo e desenho podem mudar. O conceito
 * não: ele é a chave do registro de uso para sempre, mesmo que a palavra saia.
 */

import type { Categoria, Conceito } from './tipos';

export interface DefinicaoDeCartao {
  readonly conceito: Conceito;
  readonly rotulo: string;
  /** Como o conceito aparece nos resumos do cuidador (RF21). */
  readonly frase: string;
  /** Necessidade básica. Marca herdada da v6; não decide se o cartão fala. */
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
      // Estas chaves já estão gravadas nos aparelhos: nunca renomear nem apagar.
      { conceito: 'nao', rotulo: 'NÃO', frase: 'disse NÃO' },
      { conceito: 'pausa', rotulo: 'PAUSA', frase: 'pediu PAUSA' },
      { conceito: 'gostei', rotulo: 'GOSTEI', frase: 'disse que GOSTOU' },
    ],
  },
] as const;

/**
 * As palavras que não existiam na primeira versão. Quem já usava o app as recebe
 * uma vez, em `seed.ts`; perfil novo já nasce com elas.
 */
export const PALAVRAS_NOVAS: readonly Conceito[] = ['nao', 'pausa', 'gostei'];

/** Índice conceito → definição, para lookups rápidos. */
export const DEFINICAO_POR_CONCEITO: ReadonlyMap<Conceito, DefinicaoDeCartao> = new Map(
  CATALOGO.flatMap((prancha) => prancha.cartoes.map((cartao) => [cartao.conceito, cartao] as const)),
);

/**
 * De qual conceito é o desenho do cartão. O da família, sem foto, mostra a inicial:
 * quem já tinha criado PAUSA não pode ver o cartão mudar porque o catálogo ganhou
 * uma palavra igual.
 */
export function conceitoDoDesenho({
  conceito,
  personalizado,
}: {
  readonly conceito: Conceito;
  readonly personalizado: boolean;
}): Conceito {
  return personalizado ? '' : conceito;
}

/** Se o cartão ainda diz o que o catálogo diz. O adulto pode mudar o texto. */
export function temRotuloOriginal(conceito: Conceito, rotulo: string): boolean {
  return DEFINICAO_POR_CONCEITO.get(conceito)?.rotulo === rotulo.trim();
}

/**
 * Como um conceito é narrado nos resumos. A frase do catálogo só vale para o rótulo
 * original: num cartão que hoje diz QUERO SUCO, "pediu água" seria uma palavra que a
 * criança não disse. Ele e o cartão da família entram pelo rótulo: `usou o cartão
 * CHUPETA`.
 */
export function fraseDoConceito(conceito: Conceito, rotulo: string): string {
  const daPalavra = temRotuloOriginal(conceito, rotulo) && DEFINICAO_POR_CONCEITO.get(conceito);
  return daPalavra ? daPalavra.frase : `usou o cartão ${rotulo.trim()}`;
}
