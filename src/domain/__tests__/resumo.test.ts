import { describe, expect, it } from 'vitest';

import { montarResumo, palavrasDeHoje, palavrasNoPeriodo, palavrasPorDia } from '../resumo';
import type { PalavraNoRegistro } from '../tipos';

const HOJE = '2026-08-11';
const ONTEM = '2026-08-10';
const ANTES = '2026-07-01';

const AGUA: PalavraNoRegistro = { conceito: 'agua', rotulo: 'QUERO ÁGUA', dias: [HOJE, ONTEM] };
const NAO: PalavraNoRegistro = { conceito: 'nao', rotulo: 'NÃO', dias: [ONTEM, ANTES] };
const PAUSA: PalavraNoRegistro = { conceito: 'pausa', rotulo: 'PAUSA', dias: [HOJE] };
const CHUPETA: PalavraNoRegistro = { conceito: 'chupeta', rotulo: 'CHUPETA', dias: [ANTES] };
const REGISTRO = [AGUA, NAO, PAUSA, CHUPETA];

it('separa as palavras do período sem mudar a ordem recebida', () => {
  expect(palavrasNoPeriodo(REGISTRO, [HOJE])).toEqual([AGUA, PAUSA]);
  expect(palavrasNoPeriodo(REGISTRO, [ONTEM, HOJE])).toEqual([AGUA, NAO, PAUSA]);
  expect(palavrasNoPeriodo(REGISTRO, [])).toEqual([]);
});

describe('a frase do painel', () => {
  it.each([
    [[PAUSA], 'Hoje apareceu PAUSA.'],
    [[AGUA, PAUSA], 'Hoje apareceram QUERO ÁGUA e PAUSA.'],
    [[AGUA, NAO, PAUSA], 'Hoje apareceram QUERO ÁGUA, NÃO e PAUSA.'],
    [[PAUSA, { ...PAUSA, conceito: 'pausa-2' }], 'Hoje apareceu PAUSA.'],
  ])('%#: diz as palavras', (palavras, esperado) => {
    expect(palavrasDeHoje(palavras)).toBe(esperado);
  });

  it('sem uso, não soa como falha', () => {
    expect(palavrasDeHoje([])).toBe(
      'O registro de hoje está em branco. A criança pode ter se comunicado de outros jeitos.',
    );
  });
});

describe('o resumo para copiar', () => {
  it('diz quem, quando e o quê', () => {
    expect(montarResumo([AGUA, NAO, PAUSA], ' Bento ', 'hoje')).toBe(
      'Bento, hoje: pediu água, disse NÃO e pediu PAUSA.',
    );
  });

  it('sem nome, fala da criança; cartão da família entra pelo rótulo', () => {
    expect(montarResumo([CHUPETA], '', 'semana')).toBe(
      'A criança, nos últimos 7 dias: usou o cartão CHUPETA.',
    );
  });

  it('vazio, fala do registro, e não da criança', () => {
    expect(montarResumo([], 'Bento', 'semana')).toBe(
      'O registro dos últimos 7 dias está em branco. A criança pode ter se comunicado de outros jeitos.',
    );
  });
});

it('lista as palavras de cada dia e pula os dias sem registro', () => {
  expect(palavrasPorDia(REGISTRO, [HOJE, ONTEM, '2026-08-09'])).toEqual([
    { data: HOJE, rotulos: ['QUERO ÁGUA', 'PAUSA'] },
    { data: ONTEM, rotulos: ['QUERO ÁGUA', 'NÃO'] },
  ]);
});
