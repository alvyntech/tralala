import { describe, expect, it } from 'vitest';

import { duracao } from '@/design-system/tokens';
import { ESPERA_MAXIMA_MS, cortinaDeveSair, type SituacaoDaAbertura } from '../abertura';

const NO_COMECO: SituacaoDaAbertura = {
  pronto: false,
  esperaAcabou: false,
  houveToque: false,
  movimentoReduzido: false,
};

describe('cortinaDeveSair', () => {
  it('espera a animação quando o banco abre antes dela', () => {
    expect(cortinaDeveSair({ ...NO_COMECO, pronto: true })).toBe(false);
    expect(cortinaDeveSair({ ...NO_COMECO, pronto: true, esperaAcabou: true })).toBe(true);
  });

  it('o toque dispensa o resto da animação', () => {
    expect(cortinaDeveSair({ ...NO_COMECO, pronto: true, houveToque: true })).toBe(true);
  });

  it('com movimento reduzido, sai assim que o banco abre', () => {
    expect(cortinaDeveSair({ ...NO_COMECO, pronto: true, movimentoReduzido: true })).toBe(true);
  });

  it('nada tira a cortina antes de o banco abrir, e o toque dado antes ainda vale', () => {
    const antes = { pronto: false, esperaAcabou: true, houveToque: true, movimentoReduzido: true };
    expect(cortinaDeveSair(antes)).toBe(false);
    expect(cortinaDeveSair({ ...NO_COMECO, houveToque: true })).toBe(false);
    expect(cortinaDeveSair({ ...NO_COMECO, houveToque: true, pronto: true })).toBe(true);
  });
});

it('a espera e a saída cabem nos 2 segundos da abertura', () => {
  expect(ESPERA_MAXIMA_MS).toBeLessThanOrEqual(1200);
  expect(ESPERA_MAXIMA_MS + duracao.entrada).toBeLessThan(2000);
});
