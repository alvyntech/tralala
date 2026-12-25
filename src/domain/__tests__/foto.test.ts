import { describe, expect, it } from 'vitest';

import { enquadrarFoto, LADO_MAXIMO_DA_FOTO } from '@/domain/foto';

const LADO = LADO_MAXIMO_DA_FOTO;

describe('enquadrarFoto', () => {
  it('reduz a foto deitada e fica com o meio', () => {
    expect(enquadrarFoto(4000, 3000)).toEqual({
      reduzir: { width: 1365, height: LADO },
      recortar: { originX: 170, originY: 0, width: LADO, height: LADO },
    });
  });

  it('faz o mesmo com a foto em pé', () => {
    expect(enquadrarFoto(3000, 4000)).toEqual({
      reduzir: { width: LADO, height: 1365 },
      recortar: { originX: 0, originY: 170, width: LADO, height: LADO },
    });
  });

  it('a quadrada grande só reduz', () => {
    expect(enquadrarFoto(3024, 3024)).toEqual({
      reduzir: { width: LADO, height: LADO },
      recortar: null,
    });
  });

  it('a pequena nunca é ampliada', () => {
    expect(enquadrarFoto(640, 480)).toEqual({
      reduzir: null,
      recortar: { originX: 80, originY: 0, width: 480, height: 480 },
    });
    expect(enquadrarFoto(LADO, LADO)).toEqual({ reduzir: null, recortar: null });
  });

  it('o recorte sempre é um quadrado inteiro dentro da foto', () => {
    for (const [largura, altura] of [
      [4032, 3024],
      [3024, 4032],
      [1025, 1024],
      [1027, 1025],
      [12000, 900],
      [900, 12001],
      [8160, 6120],
      [1, 5],
    ] as const) {
      const { reduzir, recortar } = enquadrarFoto(largura, altura);
      const foto = reduzir ?? { width: largura, height: altura };
      const corte = recortar ?? { originX: 0, originY: 0, ...foto };

      expect(corte.width).toBe(corte.height);
      expect(corte.width).toBe(Math.min(largura, altura, LADO));
      expect([corte.originX, corte.originY, foto.width, foto.height].every(Number.isInteger)).toBe(
        true,
      );
      expect(corte.originX + corte.width).toBeLessThanOrEqual(foto.width);
      expect(corte.originY + corte.height).toBeLessThanOrEqual(foto.height);
    }
  });

  it('recusa foto que veio sem tamanho', () => {
    expect(() => enquadrarFoto(0, 0)).toThrow();
    expect(() => enquadrarFoto(Number.NaN, 100)).toThrow();
  });
});
