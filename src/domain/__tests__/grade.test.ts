/**
 * Em que página cada cartão cai. Um cartão que não entra em página nenhuma é
 * uma palavra que a criança perdeu.
 */

import { describe, expect, it } from 'vitest';

import {
  FORMATOS_DISPONIVEIS,
  descreverMudanca,
  ladoMenor,
  limitarPagina,
  lugarDoCartao,
  paginasDaPrancha,
  proximaPosicao,
  remapearCartoes,
  resolverGrade,
  separarPosicoes,
  type Grade,
  type PaginaDaPrancha,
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
    posicao: numero - 1,
    oculto,
    basico: false,
    personalizado: false,
  };
}

const prancha = (quantos: number) => Array.from({ length: quantos }, (_, i) => cartao(i + 1));
/** `-` é um espaço vazio. */
const ids = (paginas: readonly PaginaDaPrancha[]) =>
  paginas.map((pagina) => pagina.map((item) => item?.id ?? '-').join(' '));

const celular = resolverGrade('auto', 390);
const doisPorDois = resolverGrade('2x2', 390);

describe('resolverGrade', () => {
  it.each([
    ['celular pequeno', 360, 640, '2x3'],
    ['celular grande', 430, 932, '2x3'],
    ['tablet', 768, 1024, '3x3'],
  ])('%s usa a mesma grade em pé e deitado', (_, width, height, formato) => {
    const emPe = resolverGrade('auto', ladoMenor({ width, height }));
    const deitado = resolverGrade('auto', ladoMenor({ width: height, height: width }));
    expect(emPe.formato).toBe(formato);
    expect(deitado).toEqual(emPe);
  });

  it('a escolha do cuidador vence o tamanho do aparelho', () => {
    expect(resolverGrade('2x2', 1024).formato).toBe('2x2');
    expect(resolverGrade('3x3', 360).formato).toBe('3x3');
  });
});

describe('paginasDaPrancha', () => {
  it('seis cartões cabem em uma página no celular', () => {
    expect(paginasDaPrancha(prancha(6), celular.capacidade)).toHaveLength(1);
  });

  it('na grade 2×2, os seis cartões continuam acessíveis', () => {
    expect(ids(paginasDaPrancha(prancha(6), doisPorDois.capacidade))).toEqual([
      'c1 c2 c3 c4',
      'c5 c6 - -',
    ]);
  });

  it('o sétimo cartão abre a segunda página sem mover os seis primeiros', () => {
    expect(ids(paginasDaPrancha(prancha(7), celular.capacidade))).toEqual([
      'c1 c2 c3 c4 c5 c6',
      'c7 - - - - -',
    ]);
  });

  it('deixa vazio o lugar do cartão oculto', () => {
    const cartoes = [cartao(1), cartao(2, true), cartao(3)];
    expect(ids(paginasDaPrancha(cartoes, celular.capacidade))).toEqual(['c1 - c3 - - -']);
  });

  it('guarda a página vazia do meio, para as seguintes não mudarem de número', () => {
    const cartoes = [cartao(1), ...[7, 8].map((n) => cartao(n, true)), cartao(13)];
    expect(ids(paginasDaPrancha(cartoes, celular.capacidade))).toEqual([
      'c1 - - - - -',
      '- - - - - -',
      'c13 - - - - -',
    ]);
  });

  it('não abre página no fim só para cartões ocultos', () => {
    const cartoes = [...prancha(6), cartao(7, true)];
    expect(paginasDaPrancha(cartoes, celular.capacidade)).toHaveLength(1);
  });

  it('sem nenhum cartão visível, devolve uma página vazia', () => {
    expect(ids(paginasDaPrancha([], 4))).toEqual(['- - - -']);
    expect(ids(paginasDaPrancha([cartao(9, true)], 4))).toEqual(['- - - -']);
  });
});

describe('proximaPosicao', () => {
  it('vem depois de todos, inclusive do oculto, e ignora buracos', () => {
    expect(proximaPosicao([])).toBe(0);
    expect(proximaPosicao([cartao(1), cartao(3), cartao(8, true)])).toBe(8);
  });
});

describe('separarPosicoes', () => {
  it('não toca em prancha sem repetição, nem nos buracos dela', () => {
    const cartoes = [cartao(1), cartao(4, true), cartao(9)];
    expect(separarPosicoes(cartoes)).toEqual(cartoes);
  });

  it('manda o repetido e o inválido para o fim, sem mover os outros', () => {
    const cartoes = [
      { ...cartao(1), posicao: -1 },
      cartao(2),
      { ...cartao(3), posicao: 1 },
      cartao(5),
    ];
    expect(separarPosicoes(cartoes).map(({ id, posicao }) => [id, posicao])).toEqual([
      ['c2', 1],
      ['c5', 4],
      ['c1', 5],
      ['c3', 6],
    ]);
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
    const tablet = resolverGrade('auto', 820);
    expect(lugarDoCartao(prancha(7), 'c7', tablet.capacidade)).toEqual({ pagina: 1, total: 1 });
    expect(lugarDoCartao(prancha(9), 'c9', doisPorDois.capacidade)).toEqual({
      pagina: 3,
      total: 3,
    });
  });

  it('conta o lugar do oculto, que continua guardado', () => {
    const cartoes = [cartao(1, true), ...prancha(7).slice(1)];
    expect(lugarDoCartao(cartoes, 'c7', celular.capacidade)).toEqual({ pagina: 2, total: 2 });
  });

  it('não dá página a cartão oculto nem a cartão de outra prancha', () => {
    expect(lugarDoCartao([cartao(1, true)], 'c1', celular.capacidade)).toBeNull();
    expect(lugarDoCartao(prancha(3), 'c9', celular.capacidade)).toBeNull();
  });
});

/** Página, linha e coluna: o lugar como a criança o conhece. */
function lugarVisto(posicao: number, { capacidade, colunas }: Grade): string {
  const naPagina = posicao % capacidade;
  return [
    Math.floor(posicao / capacidade),
    Math.floor(naPagina / colunas),
    naPagina % colunas,
  ].join('/');
}

const lugaresVistos = (cartoes: readonly Cartao[], grade: Grade) =>
  new Map(cartoes.map(({ id, posicao }) => [id, lugarVisto(posicao, grade)]));

const grades = FORMATOS_DISPONIVEIS.map((formato) => resolverGrade(formato, 390));
const transicoes = grades.flatMap((de) => grades.map((para) => ({ de, para })));
const cresce = ({ de, para }: { de: Grade; para: Grade }) =>
  para.colunas >= de.colunas && para.linhas >= de.linhas;
const nome = ({ de, para }: { de: Grade; para: Grade }) => `${de.formato} para ${para.formato}`;

/** Três páginas na maior grade, com buracos e ocultos no meio. */
const espalhados = prancha(60)
  .filter((_, i) => i % 7 !== 3)
  .map((item, i) => ({ ...item, oculto: i % 5 === 0 }));

describe('remapearCartoes', () => {
  it.each(transicoes.filter(cresce).map((t) => [nome(t), t] as const))(
    '%s: cada cartão continua na mesma página, linha e coluna',
    (_, { de, para }) => {
      const { cartoes, deslocados } = remapearCartoes(espalhados, de, para);
      expect(lugaresVistos(cartoes, para)).toEqual(lugaresVistos(espalhados, de));
      expect(deslocados).toBe(0);
    },
  );

  it.each(transicoes.filter((t) => !cresce(t)).map((t) => [nome(t), t] as const))(
    '%s: quem cabe fica, o resto vai para o fim, e ninguém some nem repete',
    (_, { de, para }) => {
      const { cartoes, deslocados } = remapearCartoes(espalhados, de, para);
      const antes = lugaresVistos(espalhados, de);
      const depois = lugaresVistos(cartoes, para);

      const cabe = (id: string) => {
        const [, linha, coluna] = antes.get(id)!.split('/').map(Number);
        return linha! < para.linhas && coluna! < para.colunas;
      };
      const ficam = espalhados.filter(({ id }) => cabe(id));
      const saem = espalhados.filter(({ id }) => !cabe(id));

      expect(new Set(cartoes.map(({ posicao }) => posicao)).size).toBe(espalhados.length);
      expect(cartoes.map(({ id }) => id).sort()).toEqual(espalhados.map(({ id }) => id).sort());
      ficam.forEach(({ id }) => expect(depois.get(id)).toBe(antes.get(id)));

      // Na ordem de leitura, a partir de uma página nova.
      const inicio = cartoes.find(({ id }) => id === saem[0]!.id)!.posicao;
      expect(inicio % para.capacidade).toBe(0);
      expect(cartoes.slice(-saem.length).map(({ id, posicao }) => [id, posicao])).toEqual(
        saem.map(({ id }, i) => [id, inicio + i]),
      );
      expect(deslocados).toBe(saem.length);
    },
  );

  it('de 2×3 para 3×3, a coluna nova fica vazia', () => {
    const tresPorTres = resolverGrade('3x3', 390);
    const { cartoes } = remapearCartoes(prancha(7), celular, tresPorTres);
    expect(ids(paginasDaPrancha(cartoes, tresPorTres.capacidade))).toEqual([
      'c1 c2 - c3 c4 - c5 c6 -',
      'c7 - - - - - - - -',
    ]);
  });

  it('o cartão novo entra depois de todos, e não no lugar que a grade abriu', () => {
    const tresPorTres = resolverGrade('3x3', 390);
    expect(proximaPosicao(remapearCartoes(prancha(6), celular, tresPorTres).cartoes)).toBe(8);
  });

  it('sem ninguém para ficar, os deslocados começam na primeira página', () => {
    const { cartoes } = remapearCartoes([cartao(5), cartao(6, true)], celular, doisPorDois);
    expect(cartoes.map(({ posicao }) => posicao)).toEqual([0, 1]);
  });

  it('não toca em nada quando a grade é a mesma ou a prancha está vazia', () => {
    const { cartoes } = remapearCartoes(espalhados, celular, resolverGrade('2x3', 390));
    cartoes.forEach((item, i) => expect(item).toBe(espalhados[i]));
    expect(remapearCartoes([], celular, doisPorDois)).toEqual({ cartoes: [], deslocados: 0 });
  });
});

describe('descreverMudanca', () => {
  it('diz que ninguém muda de lugar quando a grade cresce', () => {
    expect(descreverMudanca(celular, resolverGrade('2x4', 390), 0)).toBe(
      'Cada página passa a ter 8 lugares, em 2 colunas e 4 linhas. Nenhum cartão muda de página, linha ou coluna, só de tamanho. Os lugares novos ficam vazios.',
    );
  });

  it('conta os que mudam', () => {
    expect(descreverMudanca(celular, doisPorDois, 1)).toContain('1 cartão muda de lugar');
    expect(descreverMudanca(celular, doisPorDois, 8)).toContain('8 cartões mudam de lugar');
  });
});
