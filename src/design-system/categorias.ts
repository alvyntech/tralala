/**
 * Categorias de cartão.
 *
 * Regra IL4 do PRD: a cor forte vive na BORDA do cartão, nunca atrás do
 * desenho. O tom suave é o fundo do círculo da ilustração e o estado de
 * pressionado. Essa distinção é o que mantém o contraste do desenho estável
 * em todas as categorias.
 */

import type { Categoria } from '@/domain/tipos';

export interface EstiloCategoria {
  /** Cor da borda do cartão e do chip da prancha. */
  readonly forte: string;
  /** Fundo do círculo da ilustração e do estado pressionado. */
  readonly suave: string;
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
    suave: '#FBEDE1',
    classeBorda: 'border-necessidades',
    classeFundo: 'bg-necessidades-suave',
    classeTexto: 'text-necessidades',
  },
  emocoes: {
    forte: '#3E6FB0',
    suave: '#E7EFF9',
    classeBorda: 'border-emocoes',
    classeFundo: 'bg-emocoes-suave',
    classeTexto: 'text-emocoes',
  },
  diaadia: {
    forte: '#2E8B57',
    suave: '#E8F4EC',
    classeBorda: 'border-diaadia',
    classeFundo: 'bg-diaadia-suave',
    classeTexto: 'text-diaadia',
  },
  nucleo: {
    forte: '#6B5B95',
    suave: '#EDEAF4',
    classeBorda: 'border-nucleo',
    classeFundo: 'bg-nucleo-suave',
    classeTexto: 'text-nucleo',
  },
  personalizados: {
    forte: '#B5546F',
    suave: '#F8E8ED',
    classeBorda: 'border-personalizados',
    classeFundo: 'bg-personalizados-suave',
    classeTexto: 'text-personalizados',
  },
};

export function estiloDaCategoria(categoria: Categoria): EstiloCategoria {
  return CATEGORIAS[categoria];
}
