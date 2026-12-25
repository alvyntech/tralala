/**
 * Em que página cada cartão cai. Um cartão que não entra em página nenhuma é
 * uma palavra que a criança perdeu.
 */

import { describe, expect, it } from 'vitest';

import {
  limitarPagina,
  lugarDoCartao,
  paginar,
  paginasDaPrancha,
  resolverGrade,
} from '@/domain/grade';
import type { Cartao } from '@/domain/tipos';

function cartao(numero: number, oculto = false): Cartao {
  return {
    id: `c${numero}`,
    conceito: `conceito-${numero}`,
    rotulo: `CARTÃO ${numero}`,
    categoria: 'necessidades',
    arte: { tipo: 'ilustracao', conceito: `conceito-${numero}` },
    voz: { tipo: 'sintetizada' },
    ordem: numero - 1,
    oculto,
    basico: false,
    personalizado: false,
  };
}

const prancha = (quantos: number) => Array.from({ length: quantos }, (_, i) => cartao(i + 1));
const ids = (paginas: Cartao[][]) => paginas.map((pagina) => pagina.map((item) => item.id));

const celular = resolverGrade('auto', 390, false);
const doisPorDois = resolverGrade('2x2', 390, false);

describe('paginar', () => {
  it('mantém a ordem e não perde nem repete item', () => {
    expect(paginar([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('não abre página vazia quando a última enche', () => {
    expect(paginar([1, 2, 3, 4], 2)).toHaveLength(2);
  });

  it('sem itens, devolve uma página vazia', () => {
    expect(paginar([], 6)).toEqual([[]]);
  });
});

describe('paginasDaPrancha', () => {
  it('seis cartões cabem em uma página no celular', () => {
    expect(paginasDaPrancha(prancha(6), celular.capacidade)).toHaveLength(1);
  });

  it('na grade 2×2, os seis cartões continuam acessíveis', () => {
    expect(ids(paginasDaPrancha(prancha(6), doisPorDois.capacidade))).toEqual([
      ['c1', 'c2', 'c3', 'c4'],
      ['c5', 'c6'],
    ]);
  });

  it('o sétimo cartão abre a segunda página sem mover os seis primeiros', () => {
    expect(ids(paginasDaPrancha(prancha(7), celular.capacidade))).toEqual([
      ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
      ['c7'],
    ]);
  });

  it('deixa o cartão oculto de fora', () => {
    const cartoes = [cartao(1), cartao(2, true), cartao(3)];
    expect(ids(paginasDaPrancha(cartoes, celular.capacidade))).toEqual([['c1', 'c3']]);
  });
});

describe('limitarPagina', () => {
  it('respeita a página que existe', () => {
    expect(limitarPagina(1, 3)).toBe(1);
  });

  it('vai para a última quando a página aberta deixou de existir', () => {
    expect(limitarPagina(2, 2)).toBe(1);
  });

  it('nunca sai da primeira para trás', () => {
    expect(limitarPagina(-1, 2)).toBe(0);
  });
});

describe('lugarDoCartao', () => {
  it('diz ao adulto a página do cartão novo, contando a partir de 1', () => {
    expect(lugarDoCartao(prancha(7), 'c7', celular.capacidade)).toEqual({ pagina: 2, total: 2 });
  });

  it('segue a grade em vigor', () => {
    const tablet = resolverGrade('auto', 820, false);
    expect(lugarDoCartao(prancha(7), 'c7', tablet.capacidade)).toEqual({ pagina: 1, total: 1 });
    expect(lugarDoCartao(prancha(9), 'c9', doisPorDois.capacidade)).toEqual({
      pagina: 3,
      total: 3,
    });
  });

  it('não conta os ocultos, que não ocupam lugar na tela da criança', () => {
    const cartoes = [cartao(1, true), ...prancha(7).slice(1)];
    expect(lugarDoCartao(cartoes, 'c7', celular.capacidade)).toEqual({ pagina: 1, total: 1 });
  });

  it('não dá página a cartão oculto nem a cartão de outra prancha', () => {
    expect(lugarDoCartao([cartao(1, true)], 'c1', celular.capacidade)).toBeNull();
    expect(lugarDoCartao(prancha(3), 'c9', celular.capacidade)).toBeNull();
  });
});
