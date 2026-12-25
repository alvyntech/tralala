import { describe, expect, it } from 'vitest';

import { cartaoMudoDepoisDe, fontesDaVoz, type CartaoFalado } from '@/domain/voz';
import { CARTAO_DE_TESTE, cartoesDoTeste } from '../teste-de-som';

const agua: CartaoFalado = {
  conceito: 'agua',
  rotulo: 'QUERO ÁGUA',
  personalizado: false,
  voz: { tipo: 'sintetizada' },
};
const suco: CartaoFalado = {
  conceito: 'suco',
  rotulo: 'QUERO SUCO',
  personalizado: true,
  voz: { tipo: 'sintetizada' },
};
const sucoGravado: CartaoFalado = { ...suco, voz: { tipo: 'gravada', uri: 'suco.m4a' } };
const tiaGravada: CartaoFalado = { ...sucoGravado, conceito: 'tia', rotulo: 'TIA' };

describe('o que o teste toca', () => {
  it('sem falha, um cartão original, que não depende da voz do aparelho', () => {
    expect(cartoesDoTeste(null)).toEqual([CARTAO_DE_TESTE]);
    expect(fontesDaVoz(CARTAO_DE_TESTE)[0]?.tipo).toBe('embarcada');
  });

  it('com um cartão que depende da voz do aparelho, um original antes dele', () => {
    expect(cartoesDoTeste(suco)).toEqual([CARTAO_DE_TESTE, suco]);
  });

  it('com os outros, só o cartão que ficou mudo', () => {
    expect(cartoesDoTeste(agua)).toEqual([agua]);
    expect(cartoesDoTeste(sucoGravado)).toEqual([sucoGravado]);
  });
});

describe('qual cartão mudo o adulto vê', () => {
  /** Fala pela primeira fonte do cartão. */
  const depoisDeFalar = (mudo: CartaoFalado | null, falado: CartaoFalado) =>
    cartaoMudoDepoisDe(mudo, falado, fontesDaVoz(falado)[0]!);

  it('o último que ninguém ouviu', () => {
    expect(cartaoMudoDepoisDe(null, agua, null)).toBe(agua);
    expect(cartaoMudoDepoisDe(agua, suco, null)).toBe(suco);
  });

  it('nenhum, quando o próprio cartão fala, até por uma gravação nova', () => {
    expect(depoisDeFalar(agua, agua)).toBeNull();
    expect(depoisDeFalar(suco, sucoGravado)).toBeNull();
  });

  it('nenhum, quando o cartão ouvido antes de salvar fala depois de criado', () => {
    const rascunho: CartaoFalado = { ...suco, conceito: '' };
    const criado: CartaoFalado = { ...sucoGravado, id: 'cartao-suco' };

    expect(depoisDeFalar(rascunho, criado)).toBeNull();
    expect(depoisDeFalar(rascunho, { ...tiaGravada, id: 'cartao-tia' })).toBe(rascunho);
  });

  it('o mesmo, quando fala outro cartão com o mesmo texto', () => {
    const mudo: CartaoFalado = { ...suco, id: 'suco-1' };
    expect(depoisDeFalar(mudo, { ...sucoGravado, id: 'suco-2' })).toBe(mudo);
  });

  it('nenhum, quando outro cartão fala pela mesma fonte', () => {
    expect(depoisDeFalar(agua, CARTAO_DE_TESTE)).toBeNull();
    expect(depoisDeFalar(sucoGravado, { ...suco, conceito: 'bola' })).toBeNull();
  });

  it('o FOME que a família renomeou não some com o som de teste', () => {
    const renomeado = { ...CARTAO_DE_TESTE, id: 'cartao-fome', rotulo: 'QUERO PAPÁ' };
    expect(depoisDeFalar(renomeado, CARTAO_DE_TESTE)).toBe(renomeado);
  });

  it('o mesmo, quando o som que saiu não prova o conserto', () => {
    expect(depoisDeFalar(suco, agua)).toBe(suco);
    expect(depoisDeFalar(suco, tiaGravada)).toBe(suco);
    expect(depoisDeFalar(sucoGravado, tiaGravada)).toBe(sucoGravado);
  });
});
