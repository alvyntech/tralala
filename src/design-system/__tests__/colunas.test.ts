import { describe, expect, it } from 'vitest';

import { colunasDoMenu, emLinhas } from '../colunas';

describe('colunasDoMenu', () => {
  it.each([
    ['celular em pé', 390, 1, 1],
    ['iPad em pé', 820, 1, 2],
    ['iPad mini em pé', 744, 1, 2],
    ['iPad em meia tela', 507, 1, 1],
    ['iPad em pé com a letra no dobro', 820, 2, 1],
    ['letra reduzida não aperta mais colunas', 590, 0.8, 1],
  ] as const)('%s', (_nome, largura, escala, colunas) => {
    expect(colunasDoMenu(largura, escala)).toBe(colunas);
  });
});

describe('emLinhas', () => {
  it('não perde nem reordena opção, e a que sobra fica sozinha', () => {
    expect(emLinhas(['a', 'b', 'c'], 2)).toEqual([['a', 'b'], ['c']]);
    expect(emLinhas(['a', 'b', 'c'], 1)).toEqual([['a'], ['b'], ['c']]);
    expect(emLinhas([], 2)).toEqual([]);
  });
});
