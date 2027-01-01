/**
 * Categorias de cartão.
 *
 * Regra IL4 do PRD: a cor forte vive na BORDA do cartão, nunca atrás do
 * desenho. O tom suave é o fundo do círculo da ilustração e o estado de
 * pressionado. Essa distinção é o que mantém o contraste do desenho estável
 * em todas as categorias.
 */

import type { Categoria } from '@/domain/tipos';
import { contraste } from './tokens';

const BRANCO = '#FFFFFF';

export interface CoresDaCategoria {
  /** Cor da borda do cartão e do chip da prancha. */
  readonly forte: string;
  /** Texto sobre a cor forte: branco, ou quase preto onde o branco não se lê. */
  readonly sobreForte: string;
}

export interface EstiloCategoria extends CoresDaCategoria {
  /** Fundo do círculo da ilustração e do estado pressionado. */
  readonly suave: string;
  /** Texto e ícone sobre o tom suave, onde a cor forte não se lê. */
  readonly escura: string;
  /** Classe Tailwind da borda — usada quando o componente é estilizado por classe. */
  readonly classeBorda: string;
  /** Classe Tailwind do fundo suave. */
  readonly classeFundo: string;
  /** Classe Tailwind do texto na cor forte. */
  readonly classeTexto: string;
}

export const CATEGORIAS: Record<Categoria, EstiloCategoria> = {
  necessidades: {
    forte: '#E07B39',
    sobreForte: contraste.tinta,
    suave: '#FBEDE1',
    escura: '#99430B',
    classeBorda: 'border-necessidades',
    classeFundo: 'bg-necessidades-suave',
    classeTexto: 'text-necessidades',
  },
  emocoes: {
    forte: '#3E6FB0',
    sobreForte: BRANCO,
    suave: '#E7EFF9',
    escura: '#315A96',
    classeBorda: 'border-emocoes',
    classeFundo: 'bg-emocoes-suave',
    classeTexto: 'text-emocoes',
  },
  diaadia: {
    forte: '#2E8B57',
    sobreForte: contraste.tinta,
    suave: '#E8F4EC',
    escura: '#226641',
    classeBorda: 'border-diaadia',
    classeFundo: 'bg-diaadia-suave',
    classeTexto: 'text-diaadia',
  },
  nucleo: {
    forte: '#6B5B95',
    sobreForte: BRANCO,
    suave: '#EDEAF4',
    escura: '#5C4B86',
    classeBorda: 'border-nucleo',
    classeFundo: 'bg-nucleo-suave',
    classeTexto: 'text-nucleo',
  },
  personalizados: {
    forte: '#B5546F',
    sobreForte: BRANCO,
    suave: '#F8E8ED',
    escura: '#8E3B53',
    classeBorda: 'border-personalizados',
    classeFundo: 'bg-personalizados-suave',
    classeTexto: 'text-personalizados',
  },
};

export function estiloDaCategoria(categoria: Categoria): EstiloCategoria {
  return CATEGORIAS[categoria];
}

/**
 * O mesmo matiz, mais escuro: a criança procura a palavra pela cor, então laranja
 * continua laranja. O laranja escurece menos que os outros para não virar marrom.
 */
export const CATEGORIAS_EM_CONTRASTE: Record<Categoria, CoresDaCategoria> = {
  necessidades: { forte: '#A6511A', sobreForte: BRANCO },
  emocoes: { forte: '#325A8F', sobreForte: BRANCO },
  diaadia: { forte: '#21653F', sobreForte: BRANCO },
  nucleo: { forte: '#5F5184', sobreForte: BRANCO },
  personalizados: { forte: '#8F3E54', sobreForte: BRANCO },
};

/** As cores da prancha da criança, que seguem o alto contraste. */
export function coresDaCategoria(categoria: Categoria, altoContraste: boolean): CoresDaCategoria {
  return (altoContraste ? CATEGORIAS_EM_CONTRASTE : CATEGORIAS)[categoria];
}
