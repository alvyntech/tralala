/**
 * Todo rótulo da prancha se lê com pelo menos 4,5:1 (PRD v7 §5), com e sem alto
 * contraste, e a cor de cada categoria continua reconhecível.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import type { Categoria } from '@/domain/tipos';
import { CATEGORIAS, CATEGORIAS_EM_CONTRASTE, coresDaCategoria } from '../categorias';
import { contraste, estado, letraDoRotulo, superficie } from '../tokens';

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

  it('o convite da tira de frase vazia, também sobre branco', () => {
    expect(razao(cores.tintaFraca, superficie.cartao)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(categorias)('o nome da prancha aberta: %s', (categoria) => {
    const { forte, sobreForte } = coresDaCategoria(categoria, altoContraste);
    expect(razao(sobreForte, forte)).toBeGreaterThanOrEqual(4.5);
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

describe('global.css espelha os tokens', () => {
  const css = readFileSync(resolve(import.meta.dirname, '../../../global.css'), 'utf8');
  const variavel = (nome: string) =>
    new RegExp(`--${nome}:\\s*([^;]+);`).exec(css)?.[1]?.toUpperCase();

  it.each([
    ...categorias.flatMap((nome) => [
      [`color-${nome}`, CATEGORIAS[nome].forte],
      [`color-${nome}-suave`, CATEGORIAS[nome].suave],
      [`color-${nome}-contraste`, CATEGORIAS_EM_CONTRASTE[nome].forte],
    ]),
    ['color-papel', superficie.papel],
    ['color-tinta', superficie.tinta],
    ['color-tinta-fraca', superficie.tintaFraca],
    ['color-linha', superficie.linha],
    ['color-atencao', estado.atencao],
    ['color-papel-contraste', contraste.papel],
    ['color-tinta-contraste', contraste.tinta],
    ['color-tinta-fraca-contraste', contraste.tintaFraca],
    ['color-linha-contraste', contraste.linha],
    ['text-rotulo', `${letraDoRotulo.normal}PX`],
    ['text-rotulo-g', `${letraDoRotulo.grande}PX`],
    ['text-rotulo-gg', `${letraDoRotulo.maior}PX`],
  ] as [string, string][])('%s', (nome, valor) => {
    expect(variavel(nome)).toBe(valor);
  });
});
