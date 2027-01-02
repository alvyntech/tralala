import { describe, expect, it } from 'vitest';

import {
  creditosDaFolha,
  ehArquivoPdf,
  emCinza,
  folhasDaPrancha,
  nomeDoArquivoPdf,
  type Folha,
} from '../folha';
import { FORMATOS_DISPONIVEIS, paginasDaPrancha, resolverGrade } from '../grade';
import type { Cartao, Prancha } from '../tipos';

const cartao = (id: string, posicao: number, oculto = false): Cartao => ({
  id,
  conceito: id,
  rotulo: id,
  categoria: 'necessidades',
  arte: { tipo: 'ilustracao', conceito: id },
  voz: { tipo: 'sintetizada' },
  posicao,
  oculto,
  basico: false,
  personalizado: false,
});

const prancha = (cartoes: Cartao[]): Prancha => ({
  id: 'p',
  nome: 'Preciso',
  categoria: 'necessidades',
  ordem: 0,
  cartoes,
});

/** Linha e coluna de cada cartão, a partir de 1, tiradas da medida no papel. */
function ondeCaiu(folhas: Folha[]) {
  return folhas.map(({ lugares }) =>
    lugares.map(({ cartao: { id }, x, y, largura, altura }) => {
      const coluna = 1 + Math.round((x - 30) / (largura + 11));
      const linha = 1 + Math.round((y - 62) / (altura + 11));
      return `${id} ${linha}x${coluna}`;
    }),
  );
}

describe('a posição no papel', () => {
  // Caso sugerido por codeman101 na issue #74.
  it('mantém a folha vazia do meio e não cria folha para cartão oculto', () => {
    const folhas = folhasDaPrancha(
      prancha([
        cartao('A', 0),
        cartao('oculto-1', 1, true),
        cartao('B', 11),
        cartao('oculto-12', 12, true),
        cartao('C', 28),
        cartao('oculto-36', 36, true),
      ]),
      resolverGrade('3x4', 390),
    );
    expect(ondeCaiu(folhas)).toEqual([['A 1x1', 'B 4x3'], [], ['C 2x2']]);
  });

  it.each(FORMATOS_DISPONIVEIS)('na grade %s, é a mesma linha e coluna da tela', (formato) => {
    const grade = resolverGrade(formato, 800);
    const cartoes = Array.from({ length: 30 }, (_, i) => cartao(`c${i}`, i, i % 7 === 3));
    const naTela = paginasDaPrancha(cartoes, grade.capacidade).map((pagina) =>
      pagina.flatMap((item, lugar) =>
        item
          ? `${item.id} ${1 + Math.floor(lugar / grade.colunas)}x${1 + (lugar % grade.colunas)}`
          : [],
      ),
    );
    expect(ondeCaiu(folhasDaPrancha(prancha(cartoes), grade))).toEqual(naTela);
  });

  it.each(FORMATOS_DISPONIVEIS)('na grade %s, nada sai do papel nem se sobrepõe', (formato) => {
    const grade = resolverGrade(formato, 800);
    const cheia = Array.from({ length: grade.capacidade }, (_, i) => cartao(`c${i}`, i));
    const [folha] = folhasDaPrancha(prancha(cheia), grade);
    const ultimo = folha!.lugares.at(-1)!;
    expect(ultimo.x + ultimo.largura).toBeLessThanOrEqual(folha!.largura - 30 + 0.01);
    expect(ultimo.y + ultimo.altura).toBeLessThanOrEqual(folha!.altura - 50 + 0.01);
    const [primeiro, segundo] = folha!.lugares;
    expect(segundo!.x).toBeGreaterThan(primeiro!.x + primeiro!.largura);
  });

  it('cabe no A4, em pé ou deitada, com folga para não sobrar folha em branco', () => {
    const proporcao = (formato: '2x3' | '6x4') => {
      const [folha] = folhasDaPrancha(prancha([cartao('A', 0)]), resolverGrade(formato, 800));
      return folha!.altura / folha!.largura;
    };
    expect(proporcao('2x3')).toBeLessThan(842 / 595);
    expect(proporcao('6x4')).toBeLessThan(595 / 842);
  });
});

it('preto e branco tira a cor e deixa o que não é cor', () => {
  expect(emCinza('#E07B39')).toMatch(/^#(..)\1\1$/);
  expect(emCinza('#FFFFFF')).toBe('#ffffff');
  expect(emCinza('#000000')).toBe('#000000');
  expect(emCinza('none')).toBe('none');
});

it('os créditos só falam em fotos quando há fotos', () => {
  expect(creditosDaFolha(false)).toBe(
    'Ilustrações © Alvyn Tech · Todos os direitos reservados · Nunito (SIL OFL 1.1)',
  );
  expect(creditosDaFolha(true)).toContain('Fotos da família');
});

it('o nome do arquivo serve em qualquer sistema e é reconhecido depois', () => {
  for (const nome of ['Dia a dia', 'Avó / São João', '🙂', '']) {
    expect(nomeDoArquivoPdf(nome)).toMatch(/^tralala-prancha-[a-z0-9-]+\.pdf$/);
    expect(ehArquivoPdf(nomeDoArquivoPdf(nome))).toBe(true);
  }
  expect(nomeDoArquivoPdf('Dia a dia')).toBe('tralala-prancha-dia-a-dia.pdf');
  expect(ehArquivoPdf('tralala-uso-2027-01-01.csv')).toBe(false);
});
