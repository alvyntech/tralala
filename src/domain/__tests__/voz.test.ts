import { describe, expect, it } from 'vitest';

import { fontesDaVoz, ritmoDoAudioEmbarcado, type CartaoFalado } from '../voz';

const original: CartaoFalado = {
  conceito: 'agua',
  rotulo: 'QUERO ÁGUA',
  personalizado: false,
  voz: { tipo: 'sintetizada' },
};
const gravada = { tipo: 'gravada', uri: 'file:///agua.m4a' } as const;

describe('fontesDaVoz', () => {
  it('cartão original usa o áudio embarcado, e a voz do sistema só se ele falhar', () => {
    expect(fontesDaVoz(original)).toEqual([
      { tipo: 'embarcada', conceito: 'agua' },
      { tipo: 'sistema', texto: 'QUERO ÁGUA' },
    ]);
  });

  it('a gravação da família vem antes de tudo', () => {
    expect(fontesDaVoz({ ...original, voz: gravada }).map(({ tipo }) => tipo)).toEqual([
      'gravada',
      'embarcada',
      'sistema',
    ]);
  });

  it('rótulo alterado nunca toca o áudio antigo', () => {
    const alterado = { ...original, rotulo: 'QUERO SUCO' };

    expect(fontesDaVoz(alterado)).toEqual([{ tipo: 'sistema', texto: 'QUERO SUCO' }]);
    expect(fontesDaVoz({ ...alterado, voz: gravada })).toEqual([
      gravada,
      { tipo: 'sistema', texto: 'QUERO SUCO' },
    ]);
  });

  it('voltar ao rótulo original traz o áudio embarcado de volta', () => {
    expect(fontesDaVoz({ ...original, rotulo: ' QUERO ÁGUA ' })[0]?.tipo).toBe('embarcada');
  });

  it('cartão da família não usa áudio embarcado, mesmo com conceito e rótulo iguais', () => {
    expect(fontesDaVoz({ ...original, personalizado: true })).toEqual([
      { tipo: 'sistema', texto: 'QUERO ÁGUA' },
    ]);
  });
});

it('a velocidade padrão toca o áudio embarcado na velocidade natural', () => {
  expect(ritmoDoAudioEmbarcado(0.95)).toBe(1);
  expect(ritmoDoAudioEmbarcado(0.5)).toBeCloseTo(0.53);
  expect(ritmoDoAudioEmbarcado(1.4)).toBeCloseTo(1.47);
});
