/**
 * O dia do registro é o dia da casa. Por isso o fuso é fixo aqui: numa máquina em
 * UTC, trocar `getDate()` por `toISOString()` passaria sem ninguém ver.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  deDataISO,
  hoje,
  paraDataBR,
  paraDataISO,
  paraDiaMes,
  somarDias,
  ultimosDias,
} from '../datas';

beforeEach(() => {
  vi.stubEnv('TZ', 'America/Sao_Paulo');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

it('o fuso do teste é mesmo o de Brasília', () => {
  expect(new Date('2026-08-11T12:00:00Z').getHours()).toBe(9);
});

describe('o dia da casa', () => {
  it('às 23h30, ainda é hoje, mesmo que em UTC já seja amanhã', () => {
    const noite = new Date('2026-08-12T02:30:00Z');
    expect(paraDataISO(noite)).toBe('2026-08-11');
    expect(hoje(noite)).toBe('2026-08-11');
  });

  it('muda à meia-noite local', () => {
    expect(paraDataISO(new Date('2026-08-12T02:59:59Z'))).toBe('2026-08-11');
    expect(paraDataISO(new Date('2026-08-12T03:00:00Z'))).toBe('2026-08-12');
  });

  it('completa mês e dia com zero, para a ordem do texto ser a das datas', () => {
    expect(paraDataISO(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('lê a data como meia-noite local', () => {
    expect(deDataISO('2026-08-11')).toEqual(new Date(2026, 7, 11, 0, 0, 0));
  });
});

describe('somarDias', () => {
  it.each([
    ['2026-08-11', 0, '2026-08-11'],
    ['2026-08-31', 1, '2026-09-01'],
    ['2026-01-01', -1, '2025-12-31'],
    ['2028-02-28', 1, '2028-02-29'],
    ['2026-02-28', 1, '2026-03-01'],
  ])('%s e %i dia(s) dá %s', (data, dias, esperado) => {
    expect(somarDias(data, dias)).toBe(esperado);
  });

  // Em 4/11/2018 a meia-noite não existiu em Brasília, e 17/2/2018 teve 25 horas.
  it('não pula nem repete o dia em que o relógio mudou', () => {
    expect(somarDias('2018-11-03', 1)).toBe('2018-11-04');
    expect(somarDias('2018-11-04', 1)).toBe('2018-11-05');
    expect(somarDias('2018-11-05', -1)).toBe('2018-11-04');
    expect(somarDias('2018-02-17', 1)).toBe('2018-02-18');
    expect(somarDias('2018-02-18', -1)).toBe('2018-02-17');
  });
});

describe('ultimosDias', () => {
  it('começa em hoje e volta, atravessando o mês', () => {
    expect(ultimosDias(4, new Date('2026-08-03T02:30:00Z'))).toEqual([
      '2026-08-02',
      '2026-08-01',
      '2026-07-31',
      '2026-07-30',
    ]);
  });

  it('na semana em que o relógio mudou, são sete dias diferentes', () => {
    const semana = ultimosDias(7, new Date(2018, 10, 7, 12));
    expect(new Set(semana).size).toBe(7);
    expect(semana.at(-1)).toBe('2018-11-01');
  });

  it('com zero dias, não devolve nada', () => {
    expect(ultimosDias(0, new Date(2026, 7, 11))).toEqual([]);
  });
});

it('escreve a data do jeito que a família lê', () => {
  expect(paraDiaMes('2026-08-01')).toBe('01/08');
  expect(paraDataBR('2026-08-01')).toBe('01/08/2026');
});
