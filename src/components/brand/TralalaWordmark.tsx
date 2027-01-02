/**
 * Wordmark do Tralalá.
 *
 * Porte direto de `assets/brand/tralala-linha-unica.svg` — mesmos paths,
 * mesmas cores, mesma ordem de pintura. As letras são traços com ponta
 * arredondada, não contornos preenchidos: por isso `fill="none"` e toda a
 * forma vive em `strokeWidth`, `strokeLinecap` e `strokeLinejoin`.
 *
 * A ordem do array é a ordem do documento original (da direita para a
 * esquerda). Parece arbitrária, mas define quem pinta por cima de quem quando
 * dois traços se encostam — mexer nela muda o desenho.
 */

import { memo } from 'react';
import Svg, { G, Path } from 'react-native-svg';
import type { StyleProp, ViewStyle } from 'react-native';

import { discreto } from '@/design-system/tokens';

const LARGURA_ORIGINAL = 354;
const ALTURA_ORIGINAL = 112;

/** Largura ÷ altura. A splash usa isto para não deformar a marca. */
export const PROPORCAO_WORDMARK = LARGURA_ORIGINAL / ALTURA_ORIGINAL;

interface Letra {
  readonly chave: string;
  readonly x: number;
  readonly y: number;
  readonly cor: string;
  readonly tracos: readonly string[];
}

const LETRAS: readonly Letra[] = [
  {
    chave: 'a-final',
    x: 276,
    y: 6,
    cor: '#F5C258',
    tracos: ['M13,64 A23,23 0 1,0 59,64 A23,23 0 1,0 13,64', 'M59,41 V87'],
  },
  { chave: 'l-2', x: 255, y: 6, cor: '#8FC7E8', tracos: ['M13,21 V87'] },
  {
    chave: 'a-3',
    x: 192,
    y: 6,
    cor: '#F0564F',
    tracos: ['M13,64 A23,23 0 1,0 59,64 A23,23 0 1,0 13,64', 'M59,41 V87'],
  },
  { chave: 'l-1', x: 171, y: 6, cor: '#9CC79B', tracos: ['M13,21 V87'] },
  {
    chave: 'a-2',
    x: 108,
    y: 6,
    cor: '#F79FC0',
    tracos: ['M13,64 A23,23 0 1,0 59,64 A23,23 0 1,0 13,64', 'M59,41 V87'],
  },
  {
    chave: 'r',
    x: 71,
    y: 6,
    cor: '#F5C258',
    tracos: ['M13,87 V41', 'M13,55 C13,43 22,41 32,41'],
  },
  { chave: 't', x: 6, y: 6, cor: '#8FC7E8', tracos: ['M13,21 H61', 'M37,21 V87'] },
];

export interface TralalaWordmarkProps {
  /** Largura em pixels. A altura sai da proporção 354:112. */
  readonly width: number;
  readonly style?: StyleProp<ViewStyle>;
  /** Em dois cinzas alternados, para as letras que se encostam não virarem uma mancha. */
  readonly semCor?: boolean;
}

function TralalaWordmarkBase({ width, style, semCor = false }: TralalaWordmarkProps) {
  const height = width / PROPORCAO_WORDMARK;

  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${LARGURA_ORIGINAL} ${ALTURA_ORIGINAL}`}
      style={style}
      accessibilityRole="image"
      accessibilityLabel="Tralalá"
    >
      {LETRAS.map((letra, indice) => (
        <G key={letra.chave} transform={[{ translateX: letra.x }, { translateY: letra.y }]}>
          {letra.tracos.map((traco) => (
            <Path
              key={traco}
              d={traco}
              fill="none"
              stroke={
                semCor ? (indice % 2 === 0 ? discreto.cinza : discreto.cinzaClaro) : letra.cor
              }
              strokeWidth={26}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </G>
      ))}
    </Svg>
  );
}

export const TralalaWordmark = memo(TralalaWordmarkBase);
