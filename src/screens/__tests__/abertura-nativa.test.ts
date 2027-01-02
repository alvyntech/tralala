/**
 * A abertura nativa é uma imagem parada, e a cortina continua dela. Aqui o primeiro
 * quadro da cortina vira o SVG de onde saem as imagens: mudou o desenho ou uma
 * medida, este teste falha até alguém rodar `npm test -- -u abertura-nativa` e
 * `npm run icones`.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement, type ComponentType, type ReactNode } from 'react';
// @ts-expect-error O app não usa react-dom, e os tipos dele não estão instalados.
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';

import { expo } from '../../../app.json';
import { PROPORCAO_PECAS, TralalaPecas } from '@/components/brand/TralalaPecas';
import { PROPORCAO_WORDMARK } from '@/components/brand/TralalaWordmark';
import {
  ESPACO_ENTRE_AS_MARCAS,
  FUNDO_DA_ABERTURA,
  LARGURA_DAS_PECAS,
  LARGURA_DO_WORDMARK,
} from '../abertura';

const sistema = vi.hoisted(() => ({ movimentoReduzido: false }));
vi.mock('@/lib/movimento', () => ({
  useMovimentoReduzidoDoSistema: () => sistema.movimentoReduzido,
}));

vi.mock('react-native-svg', () => {
  const G = ({ transform, ...resto }: { transform?: Record<string, number>[] }) => {
    const [x, y] = [transform?.[0]?.translateX ?? 0, transform?.[1]?.translateY ?? 0];
    return createElement('g', { ...resto, ...(transform && { transform: `translate(${x} ${y})` }) });
  };
  const Svg = ({ width, height, viewBox, children }: Record<string, ReactNode>) =>
    createElement('svg', { width, height, viewBox } as object, children);
  // A sombra tem a cor do fundo: não aparece na cortina. Quase transparente num PNG,
  // o arredondamento a escurece e ela vira uma mancha. Fica fora da imagem.
  const Ellipse = (props: { fill: string }) =>
    props.fill === FUNDO_DA_ABERTURA ? null : createElement('ellipse', props);
  return {
    default: Svg,
    G,
    Circle: 'circle',
    Defs: 'defs',
    Ellipse,
    Mask: 'mask',
    Path: 'path',
    Rect: 'rect',
  };
});

// Parado no instante zero: cada valor fica no primeiro quadro da sua lista.
vi.mock('react-native-reanimated', () => ({
  default: {
    createAnimatedComponent:
      (_: ComponentType) =>
      ({ animatedProps, children }: { animatedProps: PropsDoQuadro; children: ReactNode }) => {
        const { matrix, ...resto } = animatedProps;
        const transform = matrix && `matrix(${matrix.join(' ')})`;
        return createElement('g', { ...resto, transform }, children);
      },
  },
  Easing: { bezier: () => null, linear: null },
  useSharedValue: (value: number) => ({ value }),
  useAnimatedProps: (calcular: () => PropsDoQuadro) => calcular(),
}));

interface PropsDoQuadro {
  readonly matrix?: readonly number[];
  readonly opacity?: number;
}

/**
 * O lado da imagem no Android, em dp. O sistema só mostra dela um círculo de 192 dp,
 * e as peças do meio cabem nele inteiras.
 */
const LADO_NO_ANDROID = 288;

const alturaDasPecas = LARGURA_DAS_PECAS / PROPORCAO_PECAS;
const alturaDoWordmark = LARGURA_DO_WORDMARK / PROPORCAO_WORDMARK;
/** Do centro da tela ao topo das peças: a coluna inteira é que fica centrada. */
const topo = -(alturaDasPecas + ESPACO_ENTRE_AS_MARCAS + alturaDoWordmark) / 2;

/** Do centro até o vão que separa as peças do meio das de fora, que não cabem no círculo. */
const METADE_DO_MEIO = 80;

function imagem(lado: number, janela = lado): string {
  const pecas = renderToStaticMarkup(createElement(TralalaPecas, { width: LARGURA_DAS_PECAS }));
  const recorte = `<clipPath id="janela"><rect x="${-janela / 2}" y="${-lado / 2}" width="${janela}" height="${lado}"/></clipPath>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-lado / 2} ${-lado / 2} ${lado} ${lado}" width="${lado}" height="${lado}">` +
    `${recorte}<g clip-path="url(#janela)"><g transform="translate(${-LARGURA_DAS_PECAS / 2} ${topo})">${pecas}</g></g></svg>\n`
  );
}

it('a imagem do iOS é o primeiro quadro da cortina', async () => {
  await expect(imagem(LARGURA_DAS_PECAS)).toMatchFileSnapshot(
    '../../../assets/brand/abertura-ios.svg',
  );
});

it('a do Android traz só as duas peças do meio, no mesmo lugar', async () => {
  await expect(imagem(LADO_NO_ANDROID, 2 * METADE_DO_MEIO)).toMatchFileSnapshot(
    '../../../assets/brand/abertura-android.svg',
  );
});

it('com movimento reduzido as peças ficam onde a abertura nativa as deixou', () => {
  const animada = imagem(LARGURA_DAS_PECAS);
  sistema.movimentoReduzido = true;
  try {
    expect(imagem(LARGURA_DAS_PECAS)).toBe(animada);
  } finally {
    sistema.movimentoReduzido = false;
  }
});

it('o app.json mostra as imagens no tamanho e no fundo da cortina', () => {
  const plugin = expo.plugins.find((item) => item[0] === 'expo-splash-screen');
  expect(plugin?.[1]).toMatchObject({
    backgroundColor: FUNDO_DA_ABERTURA,
    imageWidth: LARGURA_DAS_PECAS,
    android: { imageWidth: LADO_NO_ANDROID },
  });
});

it('o ícone do Android tem o mesmo fundo do ícone das lojas', () => {
  const svg = readFileSync(resolve(import.meta.dirname, '../../../assets/brand/icone.svg'), 'utf8');
  expect(svg).toContain(`<rect width="1024" height="1024" fill="${expo.android.adaptiveIcon.backgroundColor}"/>`);
});

it('os PNG têm o tamanho certo, e o ícone das lojas não tem transparência', () => {
  const cabecalho = (caminho: string) => {
    const png = readFileSync(resolve(import.meta.dirname, '../../..', caminho));
    return { lado: [png.readUInt32BE(16), png.readUInt32BE(20)], alfa: png[25] !== 2 };
  };
  expect(cabecalho(expo.icon)).toEqual({ lado: [1024, 1024], alfa: false });
  expect(cabecalho(expo.android.adaptiveIcon.foregroundImage).lado).toEqual([1024, 1024]);
  expect(cabecalho(expo.android.adaptiveIcon.monochromeImage).lado).toEqual([1024, 1024]);
});
