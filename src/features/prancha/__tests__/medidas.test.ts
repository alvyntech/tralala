/**
 * Que grades cada aparelho oferece (PRD v7 §5: cartão de pelo menos 2 cm). As
 * bordas são as do sistema em cada aparelho.
 */

import { describe, expect, it } from 'vitest';

import { borda, espaco, letraDoRotulo as letras, relevo, toque } from '@/design-system/tokens';
import { CATALOGO } from '@/domain/catalogo';
import {
  FORMATOS_DISPONIVEIS,
  TABLET,
  formatosQueCabem,
  ladoDoCartao,
  tamanhoDoCartao,
  type Bordas,
} from '@/domain/grade';
import { letraDoRotulo } from '@/domain/rotulo';
import type { FormatoGrade } from '@/domain/tipos';
import { AMOSTRA } from '@/features/cuidador/amostra';
import { MARGEM_DA_FAIXA, cartaoDaFrase, larguraParaAFrase } from '@/features/frase/medidas';
import {
  LARGURA_DA_COLUNA,
  LARGURA_DAS_PAGINAS,
  RESPIRO_DO_CARTAO,
  alturaDasBarras,
  arranjoDaTela,
  cartaoEmPe,
  espacoDoRotulo,
  espessuraDoCartao,
  formatosDoAparelho,
  larguraDaMarca,
  molduraDoCartao,
} from '../medidas';

const bordas = (top: number, bottom: number, lado = 0): Bordas => ({
  top,
  bottom,
  left: lado,
  right: lado,
});

const TODOS = ['2x2', '2x3', '2x4', '3x3', '3x4', '4x4', '6x4'];

describe('formatosDoAparelho', () => {
  it.each([
    ['Android pequeno, três botões', 360, 640, bordas(24, 48), ['2x2']],
    ['Android pequeno, sem barra do sistema', 360, 640, bordas(24, 0), ['2x2', '2x3']],
    ['iPhone comum', 390, 844, bordas(47, 34), ['2x2', '2x3', '2x4']],
    ['iPhone grande', 430, 932, bordas(59, 34), ['2x2', '2x3', '2x4', '3x3', '3x4']],
    ['iPad com botão', 768, 1024, bordas(20, 0), TODOS.slice(0, 6)],
    ['tablet de 768 com barra embaixo', 768, 1024, bordas(24, 20), TODOS.slice(0, 6)],
    ['iPad Air', 820, 1180, bordas(24, 20), TODOS],
    ['iPad Pro', 1024, 1366, bordas(24, 20), TODOS],
  ])('%s', (_, width, height, borda, formatos) => {
    expect(formatosDoAparelho({ width, height }, borda)).toEqual(formatos);
  });

  /** As barras de antes do topo: 74 da frase, 64 das páginas e 66 das pranchas. */
  it('nenhum aparelho perde um formato que oferecia antes do topo', () => {
    for (let width = 320; width <= 1100; width += 20) {
      for (let height = Math.max(width, 480); height <= 1400; height += 20) {
        for (const borda_ of [bordas(20, 0), bordas(24, 48), bordas(59, 34)]) {
          const antes = formatosQueCabem(
            { width, height },
            { bordas: borda_, barras: 204, espaco: espaco.sm },
            toque.cartao,
          );
          const agora = formatosDoAparelho({ width, height }, borda_);
          expect(agora, `${width} x ${height}`).toEqual(expect.arrayContaining(antes));
        }
      }
    }
  });

  it('16 e 24 nunca aparecem em celular, por maior que seja', () => {
    const formatos = formatosDoAparelho({ width: 599, height: 2000 }, bordas(0, 0));
    expect(formatos).toEqual(TODOS.slice(0, 5));
  });

  it.each([
    ['iPhone comum', { width: 390, height: 844 }, bordas(47, 34), bordas(0, 21, 47)],
    ['iPhone grande', { width: 430, height: 932 }, bordas(59, 34), bordas(0, 21, 59)],
    ['iPad Air', { width: 820, height: 1180 }, bordas(24, 20), bordas(24, 20)],
  ])('%s: abrir os ajustes deitado mostra a mesma lista', (_, emPe, bordasEmPe, bordasDeitado) => {
    const deitado = { width: emPe.height, height: emPe.width };
    expect(formatosDoAparelho(deitado, bordasDeitado)).toEqual(
      formatosDoAparelho(emPe, bordasEmPe),
    );
  });
});

describe('arranjoDaTela', () => {
  it.each([
    ['celular comum em pé', 390, 844, 'celular'],
    ['o menor iPhone à venda, em pé', 375, 667, 'celular'],
    ['celular pequeno em pé', 360, 620, 'compacto'],
    ['tablet em pé', 820, 1180, 'tablet'],
    ['tablet deitado', 1180, 820, 'tablet'],
    ['tablet com a tela dividida', 400, 820, 'celular'],
    ['celular deitado', 640, 360, 'com-coluna'],
    ['o menor iPhone, deitado', 568, 320, 'com-coluna'],
    ['celular pequeno em meia tela', 360, 310, 'janela-pequena'],
  ])('%s', (_, width, height, arranjo) => {
    expect(arranjoDaTela({ width, height }, bordas(20, 0), '2x3')).toBe(arranjo);
  });

  it('a grade entra na conta: quatro linhas dispensam o topo antes de duas', () => {
    const janela = { width: 360, height: 800 };
    expect(arranjoDaTela(janela, bordas(24, 48), '2x2')).toBe('celular');
    expect(arranjoDaTela(janela, bordas(24, 48), '2x4')).toBe('compacto');
  });

  it('o topo nunca deixa o cartão com menos de 2 cm de altura se ele tinha mais', () => {
    for (const formato of FORMATOS_DISPONIVEIS) {
      for (let height = 480; height <= 1400; height += 10) {
        const janela = { width: 400, height };
        const altura = (barras: number) =>
          tamanhoDoCartao(formato, janela, { bordas: bordas(24, 34), barras, espaco: espaco.sm })
            .height;
        // Sem o topo e sem a linha das páginas, as barras somam os 140 dp de sempre.
        const comTopo = arranjoDaTela(janela, bordas(24, 34), formato) === 'celular';
        const agora = altura(comTopo ? alturaDasBarras(janela) : 140);
        expect(agora, `${formato} em ${height}`).toBeGreaterThanOrEqual(
          Math.min(toque.cartao, altura(140)),
        );
      }
    }
  });

  it('a marca cede antes das páginas e do cadeado', () => {
    expect(larguraDaMarca(390)).toBe(116);
    expect(larguraDaMarca(320)).toBeGreaterThan(50);
    for (let largura = 320; largura < TABLET; largura += 1) {
      const fixos = LARGURA_DAS_PAGINAS + toque.minimo + 4 * espaco.sm + espaco.xs;
      expect(larguraDaMarca(largura) + fixos).toBeLessThanOrEqual(largura);
    }
  });

  it('os cartões e a frase nunca somem ao lado da coluna', () => {
    for (let width = 320; width <= 1000; width += 1) {
      const comColuna = arranjoDaTela({ width, height: 310 }, bordas(0, 0), '2x3') === 'com-coluna';
      const livre = width - (comColuna ? LARGURA_DA_COLUNA : 0);
      const naFrase = larguraParaAFrase(livre - 2 * MARGEM_DA_FAIXA, toque.confortavel);
      expect(cartaoDaFrase(8, naFrase).desenho, `${width} dp`).toBeGreaterThan(0);

      // Sem a coluna, a barra de páginas em pé (`w-16`) tira largura da grade.
      const cartao = tamanhoDoCartao(
        '2x3',
        { width: livre - (comColuna ? 0 : 64), height: 310 },
        { bordas: bordas(0, 0), barras: 74, espaco: espaco.sm },
      );
      expect(cartao.width, `${width} dp`).toBeGreaterThan(80 + 2 * (borda.cartaoGrande + 4));
    }
  });
});

describe('ladoDoCartao', () => {
  const lado = (formato: '3x3' | '2x4' | '6x4', width: number, height: number, borda: Bordas) =>
    ladoDoCartao(
      formato,
      { width, height },
      { bordas: borda, barras: alturaDasBarras({ width, height }), espaco: espaco.sm },
    );

  it('bate com a tela: topo de 56, frase de 74 e pranchas de 66 dp', () => {
    expect(alturaDasBarras({ width: 390, height: 844 })).toBe(196);
    expect(alturaDasBarras({ width: 820, height: 1180 })).toBe(140);
    expect(lado('3x3', 390, 844, bordas(47, 34))).toBeCloseTo(119.33, 2);
    expect(lado('2x4', 390, 844, bordas(47, 34))).toBeCloseTo(131.75, 2);
    expect(lado('6x4', 820, 1180, bordas(24, 20))).toBeCloseTo(127.33, 2);
  });

  it('o alvo é de 2 cm', () => {
    expect(toque.cartao).toBe(126);
  });
});

describe('o rótulo no cartão', () => {
  const ROTULOS = CATALOGO.flatMap(({ cartoes }) => cartoes.map(({ rotulo }) => rotulo));
  const menorLetra = (cartao: { width: number; height: number }, espessura: number) =>
    Math.min(
      ...ROTULOS.map(
        (rotulo) =>
          letraDoRotulo(rotulo, letras.normal, espacoDoRotulo(cartao, espessura, false)).tamanho,
      ),
    );

  /** O PRD pede 22 px. Em três ou mais colunas estreitas, a palavra não cabe assim. */
  it.each<[string, number, number, Bordas, FormatoGrade, number]>([
    ['Android pequeno', 360, 640, bordas(24, 48), '2x2', 22],
    ['Android pequeno', 360, 640, bordas(24, 48), '2x3', 22],
    ['iPhone comum', 390, 844, bordas(47, 34), '2x3', 22],
    ['iPhone comum', 390, 844, bordas(47, 34), '2x4', 22],
    ['iPhone grande', 430, 932, bordas(59, 34), '3x3', 17],
    ['iPhone grande', 430, 932, bordas(59, 34), '3x4', 17],
    ['tablet', 768, 1024, bordas(24, 20), '3x3', 22],
    ['tablet', 768, 1024, bordas(20, 0), '4x4', 22],
    ['iPad Air', 820, 1180, bordas(24, 20), '6x4', 17],
  ])('%s de %i x %i, %o, %s: letra de %i ou mais', (_, width, height, borda_, formato, minima) => {
    const cartao = cartaoEmPe(formato, { width, height }, borda_);
    expect(menorLetra(cartao, borda.cartao)).toBeGreaterThanOrEqual(minima);
    expect(menorLetra(cartao, borda.cartaoGrande)).toBeGreaterThanOrEqual(minima);
  });

  it('na maior letra, com o sistema também ampliado, sobra lugar para o desenho', () => {
    const cartao = { width: toque.cartao, height: toque.cartao };
    const espacoLivre = espacoDoRotulo(cartao, borda.cartaoGrande, false);
    ROTULOS.forEach((rotulo) => {
      const { entrelinha } = letraDoRotulo(rotulo, letras.maior * 2, espacoLivre);
      expect(entrelinha).toBeLessThanOrEqual(espacoLivre.altura);
    });
    expect(espacoLivre.altura).toBeLessThanOrEqual(cartao.height / 2);
  });

  it.each<[number, number, Bordas]>([
    [360, 640, bordas(24, 48)],
    [390, 844, bordas(47, 34)],
    [430, 932, bordas(59, 34)],
    [820, 1180, bordas(24, 20)],
  ])('em %i x %i, a letra da amostra muda a cada tamanho, em toda grade', (width, height, borda_) => {
    const tela = { width, height };
    formatosDoAparelho(tela, borda_).concat('2x3').forEach((formato) => {
      const livre = espacoDoRotulo(cartaoEmPe(formato, tela, borda_), borda.cartaoGrande, false);
      const tamanhos = [letras.normal, letras.grande, letras.maior].map(
        (desejado) => letraDoRotulo(AMOSTRA.rotulo, desejado, livre).tamanho,
      );
      expect(tamanhos).toEqual([letras.normal, letras.grande, letras.maior]);
    });
  });

  it('o relevo sai da altura livre, e não da largura', () => {
    const livre = espacoDoRotulo({ width: 200, height: 200 }, borda.cartao, true);
    const dentro = 200 - 2 * (borda.cartao + RESPIRO_DO_CARTAO);
    expect(livre.altura).toBe(dentro - relevo.cartao);
    expect(espacoDoRotulo({ width: 200, height: 200 }, borda.cartao, false).largura).toBe(dentro);
  });

  it.each([false, true])(
    'com alto contraste em %s, o destaque e o visual discreto não movem o desenho nem o rótulo',
    (altoContraste) => {
      const total = espessuraDoCartao(altoContraste) + RESPIRO_DO_CARTAO;
      for (const visualDiscreto of [false, true]) {
        for (const destacado of [false, true]) {
          const moldura = molduraDoCartao({ altoContraste, visualDiscreto, destacado });
          expect(moldura.padding).toBeGreaterThanOrEqual(0);
          expect(moldura.borderWidth + moldura.padding).toBe(total);
          expect(moldura.borderBottomWidth + moldura.paddingBottom).toBe(total + relevo.cartao);
        }
      }
    },
  );

  it('o visual discreto tira o relevo e deixa a borda', () => {
    const normal = { altoContraste: false, visualDiscreto: false, destacado: false };
    const { borderWidth, borderBottomWidth } = molduraDoCartao({ ...normal, visualDiscreto: true });
    expect(borderBottomWidth).toBe(borderWidth);
    expect(borderWidth).toBeGreaterThanOrEqual(3);
    expect(molduraDoCartao(normal).borderBottomWidth).toBe(borda.cartao + relevo.cartao);
  });

  it.each(FORMATOS_DISPONIVEIS)('no menor cartão de %s, sobra mais altura para o desenho', (formato) => {
    const tela = formato === '4x4' || formato === '6x4' ? [820, 1180] : [430, 932];
    const cartao = cartaoEmPe(formato, { width: tela[0]!, height: tela[1]! }, bordas(59, 34));
    for (const espessura of [borda.cartao, borda.cartaoGrande]) {
      const livre = espacoDoRotulo(cartao, espessura, false);
      const dentro = cartao.height - 2 * (espessura + RESPIRO_DO_CARTAO) - relevo.cartao;
      expect(livre.altura).toBeLessThanOrEqual(dentro / 2);
    }
  });

  it.each([
    ['celular comum', 390 - 21],
    ['celular pequeno', 360 - 24],
  ])('ao lado do desenho, no %s deitado, o rótulo mantém os 22 px em duas linhas', (_, altura) => {
    const cartao = tamanhoDoCartao(
      '2x3',
      { width: 640 - LARGURA_DA_COLUNA, height: altura },
      { bordas: bordas(0, 0), barras: 74, espaco: espaco.sm },
    );
    const livre = espacoDoRotulo(cartao, borda.cartaoGrande, true);
    expect(livre.altura).toBeGreaterThanOrEqual(2 * Math.ceil(letras.normal * 1.1));
  });

  it('a amostra dos ajustes é a mesma com o aparelho em pé ou deitado', () => {
    const emPe = cartaoEmPe('2x3', { width: 390, height: 844 }, bordas(47, 34));
    expect(cartaoEmPe('2x3', { width: 844, height: 390 }, bordas(0, 21, 47))).toEqual(emPe);
  });
});
