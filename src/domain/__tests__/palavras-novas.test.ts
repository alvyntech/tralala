import { describe, expect, it } from 'vitest';

import { CATALOGO, PALAVRAS_NOVAS } from '../catalogo';
import { avisoDePalavrasNovas } from '../palavras-novas';
import type { Cartao, Prancha } from '../tipos';

const pranchas = (mudar: (cartao: Cartao) => Partial<Cartao> = () => ({})): Prancha[] =>
  CATALOGO.map(({ id, nome, categoria, cartoes }, ordem) => ({
    id,
    nome,
    categoria,
    ordem,
    cartoes: cartoes.map(({ conceito, rotulo }, posicao) => {
      const cartao: Cartao = {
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
      };
      return { ...cartao, ...mudar(cartao) };
    }),
  }));

it('o catálogo ganhou três palavras no fim de Falar e as 24 de antes não mudaram', () => {
  expect(
    CATALOGO.map(({ id, cartoes }) => [id, ...cartoes.map((c) => `${c.conceito}=${c.rotulo}`)]),
  ).toEqual([
    [
      'necessidades',
      'fome=ESTOU COM FOME',
      'agua=QUERO ÁGUA',
      'banheiro=BANHEIRO',
      'dormir=QUERO DORMIR',
      'dor=ESTOU COM DOR',
      'ajuda=PRECISO DE AJUDA',
    ],
    [
      'emocoes',
      'feliz=ESTOU FELIZ',
      'triste=ESTOU TRISTE',
      'bravo=ESTOU BRAVO',
      'medo=ESTOU COM MEDO',
      'cansado=ESTOU CANSADO',
      'calmo=ESTOU CALMO',
    ],
    [
      'diaadia',
      'escovar-dentes=ESCOVAR OS DENTES',
      'banho=TOMAR BANHO',
      'vestir=VESTIR A ROUPA',
      'sapato=CALÇAR O SAPATO',
      'brincar=QUERO BRINCAR',
      'passear=QUERO PASSEAR',
    ],
    [
      'nucleo',
      'eu=EU',
      'quero=QUERO',
      'nao-quero=NÃO QUERO',
      'mais=MAIS',
      'acabou=ACABOU',
      'ola=OLÁ',
      'nao=NÃO',
      'pausa=PAUSA',
      'gostei=GOSTEI',
    ],
  ]);
});

describe('aviso ao cuidador', () => {
  it('diz a prancha e a página, e como chegar lá', () => {
    expect(avisoDePalavrasNovas(pranchas(), PALAVRAS_NOVAS, 6)).toEqual({
      titulo: 'Palavras novas em Falar',
      texto:
        'NÃO, PAUSA e GOSTEI estão na página 2. Para chegar lá, toque na seta para a direita. Os outros cartões não mudaram de lugar.',
    });
  });

  it('na grade de 4, as palavras se dividem em duas páginas', () => {
    expect(avisoDePalavrasNovas(pranchas(), PALAVRAS_NOVAS, 4)?.texto).toContain(
      'NÃO e PAUSA estão na página 2. GOSTEI está na página 3.',
    );
  });

  it('no tablet cabem na primeira, sem falar da seta', () => {
    expect(avisoDePalavrasNovas(pranchas(), PALAVRAS_NOVAS, 9)?.texto).toBe(
      'NÃO, PAUSA e GOSTEI estão na página 1. Os outros cartões não mudaram de lugar.',
    );
  });

  it('não fala do cartão oculto', () => {
    const semPausa = pranchas(({ conceito }) => ({ oculto: conceito === 'pausa' }));
    expect(avisoDePalavrasNovas(semPausa, PALAVRAS_NOVAS, 6)?.texto).toContain(
      'NÃO e GOSTEI estão na página 2.',
    );
  });

  it('sem nada para contar, não aparece', () => {
    expect(avisoDePalavrasNovas(pranchas(), [], 6)).toBeNull();
    expect(
      avisoDePalavrasNovas(pranchas(() => ({ oculto: true })), PALAVRAS_NOVAS, 6),
    ).toBeNull();
  });
});
