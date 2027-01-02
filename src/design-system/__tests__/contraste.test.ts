/**
 * Todo rótulo da prancha se lê com pelo menos 4,5:1 (PRD v7 §5), com e sem alto
 * contraste, e a cor de cada categoria continua reconhecível.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import type { Categoria } from '@/domain/tipos';
import { CATEGORIAS, CATEGORIAS_EM_CONTRASTE, coresDaCategoria } from '../categorias';
import {
  acao,
  contraste,
  discreto,
  estado,
  fonte,
  letraDoRotulo,
  raio,
  relevo,
  superficie,
} from '../tokens';

const canais = (cor: string) => [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16) / 255);

/** Luminância relativa da WCAG 2. */
function luminancia(cor: string): number {
  const [r, g, b] = canais(cor).map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  ) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function razao(a: string, b: string): number {
  const [clara, escura] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number];
  return (clara + 0.05) / (escura + 0.05);
}

function matiz(cor: string): number {
  const [r, g, b] = canais(cor) as [number, number, number];
  const maior = Math.max(r, g, b);
  const faixa = maior - Math.min(r, g, b);
  const setor =
    maior === r ? (g - b) / faixa : maior === g ? (b - r) / faixa + 2 : (r - g) / faixa + 4;
  return (setor * 60 + 360) % 360;
}

const categorias = Object.keys(CATEGORIAS) as Categoria[];

describe.each([
  ['normal', false, superficie],
  ['alto contraste', true, contraste],
] as const)('%s', (_modo, altoContraste, cores) => {
  it('o rótulo do cartão, sobre o fundo branco dele', () => {
    expect(razao(cores.tinta, superficie.cartao)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(categorias)('o rótulo do cartão destacado, sobre o tom suave: %s', (categoria) => {
    expect(razao(cores.tinta, CATEGORIAS[categoria].suave)).toBeGreaterThanOrEqual(4.5);
  });

  it('a orientação da faixa da frase vazia, também sobre branco', () => {
    expect(razao(cores.tintaFraca, superficie.cartao)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(categorias)('o nome da prancha aberta: %s', (categoria) => {
    const { forte, sobreForte } = coresDaCategoria(categoria, altoContraste);
    expect(razao(sobreForte, forte)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['tinta', 'papel'],
    ['tintaFraca', 'papel'],
  ] as const)('%s sobre o fundo da prancha', (texto, fundo) => {
    expect(razao(cores[texto], cores[fundo])).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['tinta', superficie.neutro],
    ['tintaFraca', superficie.neutro],
    ['tinta', acao.suave],
  ] as const)('%s sobre o botão neutro e a frase cheia (%s)', (texto, fundo) => {
    expect(razao(cores[texto], fundo)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('o tom escuro da categoria', () => {
  it.each(categorias)('se lê sobre o fundo suave e sobre branco: %s', (categoria) => {
    const { escura, suave } = CATEGORIAS[categoria];
    expect(razao(escura, suave)).toBeGreaterThanOrEqual(4.5);
    expect(razao(escura, superficie.cartao)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(categorias)('continua com o matiz da categoria: %s', (categoria) => {
    const { escura, forte } = CATEGORIAS[categoria];
    expect(Math.abs(matiz(escura) - matiz(forte))).toBeLessThan(2);
  });
});

describe('a cor de ação', () => {
  it('Ouvir se lê também sem frase, no alto contraste', () => {
    expect(razao(acao.contraste, acao.suave)).toBeGreaterThanOrEqual(4.5);
  });

  it('leva texto branco, também no alto contraste', () => {
    expect(razao(acao.sobreForte, acao.forte)).toBeGreaterThanOrEqual(4.5);
    expect(razao(acao.sobreForte, acao.contraste)).toBeGreaterThanOrEqual(7);
  });

  it.each([superficie.papel, superficie.cartao, superficie.neutro, acao.suave])(
    'se lê como texto sobre %s',
    (fundo) => {
      expect(razao(acao.forte, fundo)).toBeGreaterThanOrEqual(4.5);
    },
  );
});

describe('o painel do cuidador', () => {
  it.each([superficie.papel, superficie.painel, superficie.neutro])(
    'a legenda se lê sobre %s',
    (fundo) => {
      expect(razao(superficie.tintaTenue, fundo)).toBeGreaterThanOrEqual(4.5);
    },
  );
});

/** A criança procura a palavra pela cor: estas não mudam junto com o visual. */
it('as cores das categorias são as de sempre', () => {
  expect(
    Object.fromEntries(categorias.map((nome) => [nome, [CATEGORIAS[nome].forte, CATEGORIAS[nome].suave]])),
  ).toEqual({
    necessidades: ['#E07B39', '#FBEDE1'],
    emocoes: ['#3E6FB0', '#E7EFF9'],
    diaadia: ['#2E8B57', '#E8F4EC'],
    nucleo: ['#6B5B95', '#EDEAF4'],
    personalizados: ['#B5546F', '#F8E8ED'],
  });
});

describe('o alto contraste', () => {
  it.each(categorias)('escurece a borda sem mudar o matiz: %s', (categoria) => {
    const antes = CATEGORIAS[categoria].forte;
    const depois = CATEGORIAS_EM_CONTRASTE[categoria].forte;

    expect(Math.abs(matiz(depois) - matiz(antes))).toBeLessThan(1);
    expect(razao(depois, superficie.cartao)).toBeGreaterThanOrEqual(4.5);
    expect(razao(depois, superficie.cartao)).toBeGreaterThan(razao(antes, superficie.cartao));
  });

  it('reforça texto, linhas e fundo', () => {
    const { papel, tinta, tintaFraca, linha } = contraste;
    expect(razao(tinta, papel)).toBeGreaterThan(razao(superficie.tinta, superficie.papel));
    expect(razao(tintaFraca, papel)).toBeGreaterThanOrEqual(7);
    expect(razao(linha, papel)).toBeGreaterThanOrEqual(4.5);
  });
});

/** O rótulo e o destaque são os mesmos dos testes acima: o que muda é o fundo da prancha. */
describe('o visual discreto', () => {
  it.each([superficie.tinta, superficie.tintaFraca, discreto.cinza])(
    '%s se lê sobre o fundo da prancha e sobre branco',
    (cor) => {
      expect(razao(cor, discreto.papel)).toBeGreaterThanOrEqual(4.5);
      expect(razao(cor, superficie.cartao)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(categorias)('com o alto contraste, a borda ainda diz a categoria: %s', (categoria) => {
    const { forte } = coresDaCategoria(categoria, true);
    expect(razao(forte, contraste.papel)).toBeGreaterThanOrEqual(4.5);
    expect(razao(forte, superficie.cartao)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('global.css espelha os tokens', () => {
  const css = readFileSync(resolve(import.meta.dirname, '../../../global.css'), 'utf8');
  const variavel = (nome: string) =>
    new RegExp(`--${nome}:\\s*([^;]+);`).exec(css)?.[1]?.toUpperCase();
  /** As variáveis do gluestack guardam os canais soltos: `88 69 189`. */
  const emCanais = (cor: string) =>
    [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16)).join(' ');

  it.each([
    ...categorias.flatMap((nome) => [
      [`color-${nome}`, CATEGORIAS[nome].forte],
      [`color-${nome}-suave`, CATEGORIAS[nome].suave],
      [`color-${nome}-escura`, CATEGORIAS[nome].escura],
      [`color-${nome}-contraste`, CATEGORIAS_EM_CONTRASTE[nome].forte],
    ]),
    ['color-papel', superficie.papel],
    ['color-tinta', superficie.tinta],
    ['color-tinta-fraca', superficie.tintaFraca],
    ['color-tinta-tenue', superficie.tintaTenue],
    ['color-neutro', superficie.neutro],
    ['color-linha', superficie.linha],
    ['color-linha-fraca', superficie.linhaFraca],
    ['color-acao', acao.forte],
    ['color-acao-suave', acao.suave],
    ['color-acao-contraste', acao.contraste],
    ['background', emCanais(superficie.papel)],
    ['foreground', emCanais(superficie.tinta)],
    ['popover-foreground', emCanais(superficie.tinta)],
    ['card', emCanais(superficie.cartao)],
    ['primary', emCanais(acao.forte)],
    ['primary-foreground', emCanais(acao.sobreForte)],
    ['secondary', emCanais(superficie.neutro)],
    ['secondary-foreground', emCanais(superficie.tinta)],
    ['muted', emCanais(superficie.neutro)],
    ['muted-foreground', emCanais(superficie.tintaFraca)],
    ['accent', emCanais(acao.suave)],
    ['accent-foreground', emCanais(acao.contraste)],
    ['destructive', emCanais(estado.perigo)],
    ['border', emCanais(superficie.linha)],
    ['input', emCanais(superficie.linha)],
    ['ring', emCanais(acao.forte)],
    ['radius-cartao', `${raio.cartao}PX`],
    ['radius-controle', `${raio.controle}PX`],
    ['radius-painel', `${raio.painel}PX`],
    ['radius-campo', `${raio.campo}PX`],
    ['spacing-relevo-cartao', `${relevo.cartao}PX`],
    ['spacing-relevo-botao', `${relevo.botao}PX`],
    ['color-atencao', estado.atencao],
    ['color-papel-contraste', contraste.papel],
    ['color-papel-discreto', discreto.papel],
    ['color-tinta-contraste', contraste.tinta],
    ['color-tinta-fraca-contraste', contraste.tintaFraca],
    ['color-linha-contraste', contraste.linha],
    ['font-nunito', fonte.familia.toUpperCase()],
    ['text-rotulo', `${letraDoRotulo.normal}PX`],
    ['text-rotulo-g', `${letraDoRotulo.grande}PX`],
    ['text-rotulo-gg', `${letraDoRotulo.maior}PX`],
  ] as [string, string][])('%s', (nome, valor) => {
    expect(variavel(nome)).toBe(valor);
  });
});
