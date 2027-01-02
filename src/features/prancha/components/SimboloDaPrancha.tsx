/**
 * O símbolo de cada prancha, para quem não lê achar o caminho: gota, rosto, casa e balão.
 *
 * Os quatro vêm de `categoriaIcone`, em `docs/prototype/src/cuidador.js`. A estrela de
 * `personalizados` é do app, porque o protótipo não tem essa prancha.
 *
 * O símbolo não fala com o leitor de tela. Quem dá o nome é o botão em volta dele.
 */

import { memo, type ReactNode } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

import { discreto } from '@/design-system/tokens';
import type { Categoria } from '@/domain/tipos';
import { useVisualDiscreto } from '@/lib/discreto';

interface CoresDoSimbolo {
  readonly fundo: string;
  readonly traco: string;
  /** Os traços de dentro: brilho, rosto, porta e pontos. */
  readonly detalhe: string;
}

const CORES: Record<Categoria, CoresDoSimbolo> = {
  necessidades: { fundo: '#70D4FF', traco: '#23557C', detalhe: '#FFFFFF' },
  emocoes: { fundo: '#FFD069', traco: '#7F471C', detalhe: '#462A33' },
  diaadia: { fundo: '#9AE2C5', traco: '#205C54', detalhe: '#FFFFFF' },
  nucleo: { fundo: '#C5ACFF', traco: '#553984', detalhe: '#43246B' },
  personalizados: { fundo: '#FFB3C7', traco: '#8E3B53', detalhe: '#FFFFFF' },
};

/** Com o visual discreto, só o contorno distingue um símbolo do outro. */
const SEM_COR: CoresDoSimbolo = {
  fundo: '#FFFFFF',
  traco: discreto.cinza,
  detalhe: discreto.cinza,
};

const DESENHOS: Record<Categoria, (cores: CoresDoSimbolo) => ReactNode> = {
  necessidades: ({ fundo, traco, detalhe }) => (
    <>
      <Path d="M24 4C20 12 9 21 9 29a15 15 0 0 0 30 0C39 21 28 12 24 4Z" fill={fundo} stroke={traco} />
      <Path d="M16 31q-1-4 3-9" stroke={detalhe} strokeWidth={4} />
    </>
  ),
  emocoes: ({ fundo, traco, detalhe }) => (
    <>
      <Circle cx={24} cy={24} r={19} fill={fundo} stroke={traco} />
      <Path d="M17 20v2m14-2v2m-14 6q7 10 14 0" stroke={detalhe} strokeWidth={3.4} />
    </>
  ),
  diaadia: ({ fundo, traco, detalhe }) => (
    <>
      <Path d="M7 19 24 5l17 14v21H7Z" fill={fundo} stroke={traco} />
      <Path d="M3 21 24 3l21 18" stroke={traco} strokeWidth={4} />
      <Path d="M18 40V29a6 6 0 0 1 12 0v11Z" fill={detalhe} stroke={traco} />
    </>
  ),
  nucleo: ({ fundo, traco, detalhe }) => (
    <>
      <Path d="M4 22Q4 6 24 6t20 16q0 16-21 16L11 44l2-9Q4 31 4 22Z" fill={fundo} stroke={traco} />
      <Path d="M15 22h.1m9 0h.1m9 0h.1" stroke={detalhe} strokeWidth={5} />
    </>
  ),
  personalizados: ({ fundo, traco, detalhe }) => (
    <>
      <Path
        d="m24 4 5.9 12.4 13.6 1.8-9.9 9.4 2.4 13.5L24 34.6l-12 6.5 2.4-13.5-9.9-9.4 13.6-1.8Z"
        fill={fundo}
        stroke={traco}
      />
      <Path d="M16 21.5 21 20.5" stroke={detalhe} strokeWidth={3.4} />
    </>
  ),
};

export interface SimboloDaPranchaProps {
  readonly categoria: Categoria;
  readonly tamanho: number;
}

function SimboloDaPranchaBase({ categoria, tamanho }: SimboloDaPranchaProps) {
  const visualDiscreto = useVisualDiscreto();
  return (
    <Svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 48 48"
      fill="none"
      strokeWidth={2.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {DESENHOS[categoria](visualDiscreto ? SEM_COR : CORES[categoria])}
    </Svg>
  );
}

export const SimboloDaPrancha = memo(SimboloDaPranchaBase);
