/** Téo, Lia e Dani: as mesmas palavras do original, sem deixar cartão sem desenho. */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { createElement, type ReactNode } from 'react';
// @ts-expect-error O app não usa react-dom, e os tipos dele não estão instalados.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { CATALOGO, DEFINICAO_POR_CONCEITO } from '@/domain/catalogo';
import type { Personagem } from '@/domain/tipos';
import { gerar } from '../../../../scripts/gerar-personagens.mjs';
import { Ilustracao, type IlustracaoProps } from '../Ilustracao';
import { dani } from '../redesign/dani';
import { cenaDoPersonagem } from '../redesign/escolha';
import { lia } from '../redesign/lia';
import { teo } from '../redesign/teo';

vi.mock('react-native', () => ({ View: 'div' }));
vi.mock('expo-image', () => ({
  Image: ({ source }: { source: { uri: string } }) => createElement('img', { src: source.uri }),
}));
vi.mock('react-native-svg', () => ({
  default: ({ children }: { children: ReactNode }) => createElement('svg', null, children),
  Circle: 'circle',
  Ellipse: 'ellipse',
  G: 'g',
  Path: 'path',
  Rect: 'rect',
  Text: 'text',
}));

const NOVOS = { teo, lia, dani };
const nomes = Object.keys(NOVOS) as (keyof typeof NOVOS)[];

const desenhar = (props: Partial<IlustracaoProps> & Pick<IlustracaoProps, 'arte'>): string =>
  renderToStaticMarkup(createElement(Ilustracao, { categoria: 'nucleo', ...props }));
const ilustracao = (conceito: string, personagem?: Personagem) =>
  desenhar({ arte: { tipo: 'ilustracao', conceito }, rotulo: 'ÁGUA', personagem });

describe.each(nomes)('%s', (nome) => {
  it('tem os 27 conceitos do catálogo, com os mesmos nomes', () => {
    expect(Object.keys(NOVOS[nome]).sort()).toEqual([...DEFINICAO_POR_CONCEITO.keys()].sort());
    expect(Object.keys(NOVOS[nome])).toHaveLength(27);
  });

  it('cada cena é dele, e não a original nem repetida', () => {
    const cenas = CATALOGO.flatMap(({ cartoes }) =>
      cartoes.map(({ conceito }) => ilustracao(conceito, nome)),
    );
    expect(new Set(cenas).size).toBe(27);
    expect(cenas).not.toContain(ilustracao('agua'));
  });

  it('o arquivo é o que o gerador escreve', () => {
    const arquivo = resolve(import.meta.dirname, `../redesign/${nome}.tsx`);
    expect(readFileSync(arquivo, 'utf8')).toBe(gerar(nome));
  });

  it('a foto da família continua no lugar do desenho', () => {
    const foto = desenhar({
      arte: { tipo: 'foto', uri: 'file:///copo.jpg' },
      conceito: 'agua',
      personagem: nome,
    });
    expect(foto).toContain('copo.jpg');
    expect(foto).not.toContain('<svg');
  });

  it('cartão da família sem cena mostra a inicial, como no original', () => {
    for (const conceito of ['vovo', 'constructor', '']) {
      expect(cenaDoPersonagem(conceito, nome)).toBeNull();
      expect(ilustracao(conceito, nome)).toBe(ilustracao(conceito));
    }
  });

  it('cena que falta no conjunto sai com o desenho original', () => {
    const { agua } = NOVOS[nome];
    const cenas = NOVOS[nome] as unknown as Record<string, unknown>;
    delete cenas.agua;
    try {
      expect(ilustracao('agua', nome)).toBe(ilustracao('agua'));
    } finally {
      cenas.agua = agua;
    }
  });
});

it('sem escolha, o desenho é o original', () => {
  for (const conceito of DEFINICAO_POR_CONCEITO.keys()) {
    expect(ilustracao(conceito)).toBe(ilustracao(conceito, 'original'));
  }
});
