import { describe, expect, it } from 'vitest';

import { CATALOGO } from '../catalogo';
import { primeirosPassos, type PranchaDaFamilia } from '../primeiros-passos';
import type { Cartao, Prancha } from '../tipos';

/** As pranchas de fábrica, com o que a família mudou em cada conceito. */
function pranchas(mudancas: Record<string, Partial<Cartao>> = {}): Prancha[] {
  return CATALOGO.map(({ id, nome, categoria, cartoes }, ordem) => ({
    id,
    nome,
    categoria,
    ordem,
    cartoes: cartoes.map(({ conceito, rotulo }, posicao) => ({
      id: conceito,
      conceito,
      rotulo,
      categoria,
      arte: { tipo: 'ilustracao', conceito },
      voz: { tipo: 'sintetizada' },
      posicao,
      oculto: false,
      basico: false,
      personalizado: false,
      ...mudancas[conceito],
    })),
  }));
}

const guia = (mudancas: Partial<PranchaDaFamilia> = {}) =>
  primeirosPassos({
    pranchas: pranchas(),
    capacidade: 6,
    tamanhoDaFrase: 4,
    vozAoTocar: true,
    ...mudancas,
  });

const OCULTO = { oculto: true };

describe('a recusa', () => {
  it('diz a página de cada cartão na grade de seis', () => {
    expect(guia()[1]!.texto).toContain(
      'Em Falar, NÃO QUERO fica na página 1; NÃO e PAUSA ficam na página 2.',
    );
  });

  it.each([9, 12, 16, 24])('não cita página quando tudo cabe em uma: %i lugares', (capacidade) => {
    const { texto } = guia({ capacidade })[1]!;
    expect(texto).toContain('Em Falar, ficam NÃO QUERO, NÃO e PAUSA.');
    expect(texto).not.toContain('página');
  });

  it('acompanha a grade menor', () => {
    expect(guia({ capacidade: 4 })[1]!.texto).toContain(
      'Em Falar, NÃO QUERO fica na página 1; NÃO e PAUSA ficam na página 2.',
    );
    expect(guia({ capacidade: 4, pranchas: pranchas({ pausa: { posicao: 9 } }) })[1]!.texto).toContain(
      'NÃO fica na página 2; PAUSA fica na página 3.',
    );
  });

  it('não manda procurar cartão oculto nem com outro texto', () => {
    const { texto, exemplo } = guia({
      pranchas: pranchas({ pausa: OCULTO, nao: { rotulo: 'SUCO' } }),
    })[1]!;
    expect(texto).not.toMatch(/PAUSA|SUCO/);
    expect(texto).toContain('NÃO QUERO');
    expect(exemplo.map(({ rotulo }) => rotulo)).toEqual(['NÃO QUERO']);
  });

  it('sem nenhuma à vista, diz onde mostrar', () => {
    const { texto, exemplo } = guia({
      pranchas: pranchas({ pausa: OCULTO, nao: OCULTO, 'nao-quero': OCULTO }),
    })[1]!;
    expect(texto).toContain('Pranchas e cartões');
    expect(exemplo[0]!.rotulo).toBe('PAUSA');
  });
});

describe('o primeiro toque', () => {
  it('usa o cartão da família, com a foto e a voz dela', () => {
    const voz = { tipo: 'gravada', uri: 'agua.m4a' } as const;
    const [passo] = guia({ pranchas: pranchas({ agua: { voz } }) });
    expect(passo!.exemplo[0]).toMatchObject({ id: 'agua', voz });
  });

  it('com a água oculta ou mudada, mostra um cartão que está na prancha', () => {
    for (const mudanca of [OCULTO, { rotulo: 'QUERO SUCO' }]) {
      const [passo] = guia({ pranchas: pranchas({ agua: mudanca }) });
      expect(passo!.texto).toContain('ESTOU COM FOME');
      expect(passo!.exemplo[0]!.id).toBe('fome');
    }
  });

  it('com a voz ao tocar desligada, não promete que o toque fala', () => {
    const [passo] = guia({ vozAoTocar: false });
    expect(passo!.titulo).not.toContain('fala');
    expect(passo!.texto).toContain('depois em Ouvir');
  });
});

describe('a frase', () => {
  it('diz o limite que a família escolheu', () => {
    expect(guia({ tamanhoDaFrase: 6 })[2]!.texto).toContain('até 6 cartões');
  });

  it('explica a frase cheia conforme a voz ao tocar', () => {
    expect(guia()[2]!.texto).toContain('ainda fala');
    expect(guia({ vozAoTocar: false })[2]!.texto).toContain('um botão fala só o cartão');
  });

  it('dá uma frase de exemplo, sem repetir cartão', () => {
    expect(guia()[2]!.exemplo.map(({ rotulo }) => rotulo)).toEqual(['EU', 'QUERO ÁGUA']);
    const semEu = guia({ pranchas: pranchas({ eu: OCULTO }) })[2]!.exemplo;
    expect(new Set(semEu.map(({ id }) => id)).size).toBe(2);
  });
});

it('sempre há o que mostrar, mesmo sem nenhum cartão à vista', () => {
  for (const passo of guia({ pranchas: [] })) {
    expect(passo.exemplo.length).toBeGreaterThan(0);
    expect(passo.exemplo.every(({ rotulo }) => rotulo.length > 0)).toBe(true);
  }
});
