/**
 * Os ícones do app, desenhados em traço.
 *
 * Caractere de texto não serve de ícone: cada sistema desenha o ▶ e o ⚙ de um jeito, e
 * alguns os trocam por emoji. Os caminhos vêm do objeto `simbolos` de
 * `docs/prototype/src/prototipo.js`, num quadro de 24 × 24.
 *
 * O ícone não fala com o leitor de tela. Quem dá o nome é o botão em volta dele.
 */

import { memo, type ReactNode } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { superficie } from '../tokens';

const DESENHOS = {
  cadeado: (
    <>
      <Rect x={5} y={10} width={14} height={11} rx={3} />
      <Path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" />
    </>
  ),
  /** As quatro pranchas: gota, rosto, sol e balão. */
  necessidades: (
    <Path d="M12 2C10 6 4.7 10.3 4.7 14.3a7.3 7.3 0 1 0 14.6 0C19.3 10.3 14 6 12 2ZM8.5 14a3.6 3.6 0 0 0 2.5 3.7" />
  ),
  emocoes: (
    <>
      <Circle cx={12} cy={12} r={9.4} />
      <Path d="M8.5 9.5v.5M15.5 9.5v.5M8.5 14a4.1 4.1 0 0 0 7 0" />
    </>
  ),
  diaadia: (
    <>
      <Circle cx={12} cy={12} r={4.4} />
      <Path d="M12 1.5v2.4M12 20.1v2.4M1.5 12h2.4M20.1 12h2.4M4.5 4.5l1.8 1.8M17.7 17.7l1.8 1.8M4.5 19.5l1.8-1.8M17.7 6.3l1.8-1.8" />
    </>
  ),
  nucleo: (
    <Path d="M3 10a7 7 0 0 1 7-7h4a7 7 0 0 1 7 7v1a7 7 0 0 1-7 7h-3L5 21l.7-4.6A7 7 0 0 1 3 11ZM8 10.5h.1M12 10.5h.1M16 10.5h.1" />
  ),
  som: (
    <Path d="M3 9h4l5-5v16l-5-5H3ZM15.7 8.4a5 5 0 0 1 0 7.2M18.5 5.4a9 9 0 0 1 0 13.2" />
  ),
  apagar: <Path d="M9 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-7-7ZM12 9l6 6m0-6-6 6" />,
  lixeira: (
    <Path d="M3.5 6h17M9 6V3h6v3M6 6l1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7" />
  ),
  direita: <Path d="m9 5 7 7-7 7" />,
  esquerda: <Path d="m15 5-7 7 7 7" />,
  fechar: <Path d="m6 6 12 12M6 18 18 6" />,
  novo: (
    <>
      <Rect x={3} y={3} width={18} height={18} rx={4} />
      <Path d="M7.5 12h9M12 7.5v9" />
    </>
  ),
  cartoes: (
    <>
      <Rect x={3} y={3} width={7} height={7} rx={2} />
      <Rect x={14} y={3} width={7} height={7} rx={2} />
      <Rect x={3} y={14} width={7} height={7} rx={2} />
      <Rect x={14} y={14} width={7} height={7} rx={2} />
    </>
  ),
  ajustes: <Path d="M6 3v7m0 6v5M12 3v3m0 6v9M18 3v10m0 6v2M4 12h4m2-4h4m2 7h4" />,
  imprimir: <Path d="M6 8V3h12v5M6 17H3V8h18v9h-3M17 11h1M6 14h12v7H6Z" />,
  arquivo: <Path d="M4 7V3h6l3 3h7v3M2 9h20l-2 11H4Z" />,
  foto: (
    <>
      <Path d="M3 6h4l2-3h6l2 3h4v14H3Z" />
      <Circle cx={12} cy={13} r={4} />
    </>
  ),
  microfone: (
    <>
      <Rect x={9} y={2} width={6} height={13} rx={3} />
      <Path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
    </>
  ),
  info: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 11v5M12 7.5v.2" />
    </>
  ),
  /** Daqui para baixo, telas que o protótipo não tem. */
  calendario: (
    <>
      <Rect x={3} y={5} width={18} height={16} rx={3} />
      <Path d="M3 10h18M8 2.5v4M16 2.5v4" />
    </>
  ),
  lista: <Path d="M9 6h12M9 12h12M9 18h12M4 6h.1M4 12h.1M4 18h.1" />,
  baixar: <Path d="M12 3v12M7 10.5l5 5 5-5M4 20.5h16" />,
  pessoa: (
    <>
      <Circle cx={12} cy={7.5} r={4.5} />
      <Path d="M3.5 21a8.5 8.5 0 0 1 17 0" />
    </>
  ),
  cima: <Path d="m5 15.5 7-7 7 7" />,
  baixo: <Path d="m5 8.5 7 7 7-7" />,
  olho: (
    <>
      <Path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
      <Circle cx={12} cy={12} r={2.8} />
    </>
  ),
  olhoFechado: (
    <Path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12ZM4.5 20l15-16" />
  ),
  livro: (
    <Path d="M12 6.5c-2.5-2-6-2.5-9-2v14c3-.5 6.5 0 9 2 2.5-2 6-2.5 9-2v-14c-3-.5-6.5 0-9 2ZM12 6.5v14" />
  ),
  certo: <Path d="m5 12.5 4.5 4.5L19 7.5" />,
} satisfies Record<string, ReactNode>;

export type NomeDoIcone = keyof typeof DESENHOS;

export interface IconeProps {
  readonly nome: NomeDoIcone;
  readonly tamanho?: number;
  /** A cor em si, de `tokens.ts`: o SVG não aceita classe. */
  readonly cor?: string;
}

function IconeBase({ nome, tamanho = 24, cor = superficie.tinta }: IconeProps) {
  return (
    <Svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke={cor}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {DESENHOS[nome]}
    </Svg>
  );
}

export const Icone = memo(IconeBase);
