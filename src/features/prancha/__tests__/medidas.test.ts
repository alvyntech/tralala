/**
 * Que grades cada aparelho oferece (PRD v7 §5: cartão de pelo menos 2 cm). As
 * bordas são as do sistema em cada aparelho.
 */

import { describe, expect, it } from 'vitest';

import { borda, espaco, letraDoRotulo as letras, toque } from '@/design-system/tokens';
import { CATALOGO } from '@/domain/catalogo';
import { ladoDoCartao, tamanhoDoCartao, type Bordas } from '@/domain/grade';
import { letraDoRotulo } from '@/domain/rotulo';
import type { FormatoGrade } from '@/domain/tipos';
import { AMOSTRA } from '@/features/cuidador/amostra';
import { cartaoDaFrase } from '@/features/frase/medidas';
import {
  ALTURA_DAS_BARRAS,
  LARGURA_DA_COLUNA,
  arranjoDaTela,
  cartaoEmPe,
  espacoDoRotulo,
  formatosDoAparelho,
} from '../medidas';

const bordas = (top: number, bottom: number, lado = 0): Bordas => ({
  top,
  bottom,
  left: lado,
  right: lado,
});

const TODOS = ['2x2', '2x3', '2x4', '3x3', '3x4', '4x4', '6x4'];

describe('formatosDoAparelho', () => {
  it.each([
    ['Android pequeno, três botões', 360, 640, bordas(24, 48), ['2x2']],
    ['Android pequeno, sem barra do sistema', 360, 640, bordas(24, 0), ['2x2', '2x3']],
    ['iPhone comum', 390, 844, bordas(47, 34), ['2x2', '2x3', '2x4']],
    ['iPhone grande', 430, 932, bordas(59, 34), ['2x2', '2x3', '2x4', '3x3', '3x4']],
    ['iPad com botão', 768, 1024, bordas(20, 0), TODOS.slice(0, 6)],
    ['tablet de 768 com barra embaixo', 768, 1024, bordas(24, 20), ['2x2', '2x3', '3x3']],
    ['iPad Air', 820, 1180, bordas(24, 20), TODOS],
    ['iPad Pro', 1024, 1366, bordas(24, 20), TODOS],
  ])('%s', (_, width, height, borda, formatos) => {
    expect(formatosDoAparelho({ width, height }, borda)).toEqual(formatos);
  });

  it('16 e 24 nunca aparecem em celular, por maior que seja', () => {
    const formatos = formatosDoAparelho({ width: 599, height: 2000 }, bordas(0, 0));
    expect(formatos).toEqual(TODOS.slice(0, 5));
  });

  it.each([
    ['iPhone comum', { width: 390, height: 844 }, bordas(47, 34), bordas(0, 21, 47)],
    ['iPhone grande', { width: 430, height: 932 }, bordas(59, 34), bordas(0, 21, 59)],
    ['iPad Air', { width: 820, height: 1180 }, bordas(24, 20), bordas(24, 20)],
  ])('%s: abrir os ajustes deitado mostra a mesma lista', (_, emPe, bordasEmPe, bordasDeitado) => {
    const deitado = { width: emPe.height, height: emPe.width };
    expect(formatosDoAparelho(deitado, bordasDeitado)).toEqual(
      formatosDoAparelho(emPe, bordasEmPe),
    );
  });
});

describe('arranjoDaTela', () => {
  it.each([
    ['celular em pé', 360, 640, 'empilhado'],
    ['tablet deitado', 1180, 820, 'empilhado'],
    ['celular deitado', 640, 360, 'com-coluna'],
    ['o menor iPhone, deitado', 568, 320, 'com-coluna'],
    ['celular pequeno em meia tela', 360, 310, 'janela-pequena'],
  ])('%s', (_, width, height, arranjo) => {
    expect(arranjoDaTela({ width, height })).toBe(arranjo);
  });

  it('os cartões e a frase nunca somem ao lado da coluna', () => {
    for (let width = 320; width <= 1000; width += 1) {
      const comColuna = arranjoDaTela({ width, height: 310 }) === 'com-coluna';
      const livre = width - (comColuna ? LARGURA_DA_COLUNA : 0);
      // Bordas da tira, três botões e três espaços.
      const naFrase = livre - 5 * espaco.sm - 2 * toque.confortavel - toque.minimo;
      expect(cartaoDaFrase(8, naFrase).desenho, `${width} dp`).toBeGreaterThan(0);

      // Sem a coluna, a barra de páginas em pé (`w-16`) tira largura da grade.
      const cartao = tamanhoDoCartao(
        '2x3',
        { width: livre - (comColuna ? 0 : 64), height: 310 },
        { bordas: bordas(0, 0), barras: 74, espaco: espaco.sm },
      );
      expect(cartao.width, `${width} dp`).toBeGreaterThan(80 + 2 * (borda.cartaoGrande + 4));
    }
  });
});

describe('ladoDoCartao', () => {
  const lado = (formato: '3x3' | '2x4' | '6x4', width: number, height: number, borda: Bordas) =>
    ladoDoCartao(
      formato,
      { width, height },
      { bordas: borda, barras: ALTURA_DAS_BARRAS, espaco: espaco.sm },
    );

  it('bate com a tela: barras de 74, 64 e 66 dp', () => {
    expect(ALTURA_DAS_BARRAS).toBe(204);
    expect(lado('3x3', 390, 844, bordas(47, 34))).toBeCloseTo(119.33, 2);
    expect(lado('2x4', 390, 844, bordas(47, 34))).toBeCloseTo(129.75, 2);
    expect(lado('6x4', 820, 1180, bordas(24, 20))).toBeCloseTo(127.33, 2);
  });

  it('o alvo é de 2 cm', () => {
    expect(toque.cartao).toBe(126);
  });
});

describe('o rótulo no cartão', () => {
  const ROTULOS = CATALOGO.flatMap(({ cartoes }) => cartoes.map(({ rotulo }) => rotulo));
  const menorLetra = (cartao: { width: number; height: number }, espessura: number) =>
    Math.min(
      ...ROTULOS.map(
        (rotulo) =>
          letraDoRotulo(rotulo, letras.normal, espacoDoRotulo(cartao, espessura, false)).tamanho,
      ),
    );

  /** O PRD pede 22 px. Em três ou mais colunas estreitas, a palavra não cabe assim. */
  it.each<[string, number, number, Bordas, FormatoGrade, number]>([
    ['Android pequeno', 360, 640, bordas(24, 48), '2x2', 22],
    ['Android pequeno', 360, 640, bordas(24, 48), '2x3', 22],
    ['iPhone comum', 390, 844, bordas(47, 34), '2x3', 22],
    ['iPhone comum', 390, 844, bordas(47, 34), '2x4', 22],
    ['iPhone grande', 430, 932, bordas(59, 34), '3x3', 17],
    ['iPhone grande', 430, 932, bordas(59, 34), '3x4', 17],
    ['tablet', 768, 1024, bordas(24, 20), '3x3', 22],
    ['tablet', 768, 1024, bordas(20, 0), '4x4', 22],
    ['iPad Air', 820, 1180, bordas(24, 20), '6x4', 17],
  ])('%s de %i x %i, %o, %s: letra de %i ou mais', (_, width, height, borda_, formato, minima) => {
    const cartao = cartaoEmPe(formato, { width, height }, borda_);
    expect(menorLetra(cartao, borda.cartao)).toBeGreaterThanOrEqual(minima);
    expect(menorLetra(cartao, borda.cartaoGrande)).toBeGreaterThanOrEqual(minima);
  });

  it('na maior letra, com o sistema também ampliado, sobra lugar para o desenho', () => {
    const cartao = { width: toque.cartao, height: toque.cartao };
    const espacoLivre = espacoDoRotulo(cartao, borda.cartaoGrande, false);
    ROTULOS.forEach((rotulo) => {
      const { entrelinha } = letraDoRotulo(rotulo, letras.maior * 2, espacoLivre);
      expect(entrelinha).toBeLessThanOrEqual(espacoLivre.altura);
    });
    expect(espacoLivre.altura).toBeLessThanOrEqual(cartao.height / 2);
  });

  it.each<[number, number, Bordas]>([
    [360, 640, bordas(24, 48)],
    [390, 844, bordas(47, 34)],
    [430, 932, bordas(59, 34)],
    [820, 1180, bordas(24, 20)],
  ])('em %i x %i, a letra da amostra muda a cada tamanho, em toda grade', (width, height, borda_) => {
    const tela = { width, height };
    formatosDoAparelho(tela, borda_).concat('2x3').forEach((formato) => {
      const livre = espacoDoRotulo(cartaoEmPe(formato, tela, borda_), borda.cartaoGrande, false);
      const tamanhos = [letras.normal, letras.grande, letras.maior].map(
        (desejado) => letraDoRotulo(AMOSTRA.rotulo, desejado, livre).tamanho,
      );
      expect(tamanhos).toEqual([letras.normal, letras.grande, letras.maior]);
    });
  });

  it('a amostra dos ajustes é a mesma com o aparelho em pé ou deitado', () => {
    const emPe = cartaoEmPe('2x3', { width: 390, height: 844 }, bordas(47, 34));
    expect(cartaoEmPe('2x3', { width: 844, height: 390 }, bordas(0, 21, 47))).toEqual(emPe);
  });
});
