/**
 * Que grades cada aparelho oferece (PRD v7 §5: cartão de pelo menos 2 cm). As
 * bordas são as do sistema em cada aparelho.
 */

import { describe, expect, it } from 'vitest';

import { espaco, toque } from '@/design-system/tokens';
import { ladoDoCartao, type Bordas } from '@/domain/grade';
import { ALTURA_DAS_BARRAS, formatosDoAparelho } from '../medidas';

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
