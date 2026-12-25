/**
 * As quatro peças de quebra-cabeça do Tralalá, animadas.
 *
 * Porte de `assets/brand/tralala-pecas.html` para react-native-svg +
 * react-native-reanimated. A coreografia do ciclo de 6 s é preservada quadro a
 * quadro: os `@keyframes` do CSS viraram listas de quadros e cada lista vira um
 * `withRepeat(withSequence(withTiming(...)))`.
 *
 * ┌─ Três coisas que o porte precisou resolver ────────────────────────────┐
 * │                                                                        │
 * │ 1. MATRIZ, NÃO `transform`. O `G` do react-native-svg não tem          │
 * │    `transform` no lado nativo: o componente calcula uma matriz em JS e  │
 * │    manda a prop `matrix`. Como o Reanimated escreve direto no nó        │
 * │    nativo, animar `transform` não faria absolutamente nada — sem erro,  │
 * │    sem aviso, sem movimento. Por isso tudo aqui anima `matrix`.         │
 * │                                                                        │
 * │ 2. ORIGEM DE TRANSFORMAÇÃO. O CSS usava `transform-box: fill-box` com   │
 * │    porcentagens. A caixa de conteúdo de uma peça é x[-24,124] y[-24,135]│
 * │    (148 × 159), então "50% 88%" vira (50, 115.9) em coordenadas do      │
 * │    desenho. As matrizes já embutem essa origem.                         │
 * │                                                                        │
 * │ 3. SOMBRA SEM FILTRO. O original usava `feGaussianBlur`. Aqui a         │
 * │    suavidade vem de três elipses empilhadas com opacidade decrescente:  │
 * │    filtro SVG é recente no react-native-svg e inconsistente entre       │
 * │    plataformas, e um borrão que falha vira uma mancha dura.             │
 * └────────────────────────────────────────────────────────────────────────┘
 */

import { memo, useEffect, useId } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Mask, Path, Rect } from 'react-native-svg';
import type { ColumnMajorTransformMatrix, GProps } from 'react-native-svg';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import type { EasingFunction, EasingFunctionFactory, SharedValue } from 'react-native-reanimated';

import { useMovimentoReduzidoDoSistema } from '@/lib/movimento';

/* ── Medidas ─────────────────────────────────────────────────────────────── */

const DURACAO_MS = 6000;

/** Amplitude da flutuação, em unidades do desenho (`--float: 9px` no CSS). */
const FLUTUACAO = 9;

/**
 * ViewBox corrigido.
 *
 * O original era "0 0 660 230", mas o conteúdo vai de x=16 a x=614 — sobravam
 * 46 unidades à direita contra 16 à esquerda, e o desenho ficava 15 unidades
 * fora do centro. Estes números são exatamente os limites do conteúdo no estado
 * SEPARADO, que é o mais largo do ciclo: nada é cortado quando as peças se
 * soltam.
 */
const VIEW_BOX = '16 25 598 165';
const LARGURA_VIEW_BOX = 598;
const ALTURA_VIEW_BOX = 165;

/** Largura ÷ altura, para a splash dimensionar sem deformar. */
export const PROPORCAO_PECAS = LARGURA_VIEW_BOX / ALTURA_VIEW_BOX;

/** Caixa de conteúdo de uma peça, usada para converter as origens em % do CSS. */
const CAIXA_X = -24;
const CAIXA_Y = -24;
const CAIXA_ALTURA = 159;

const ORIGEM_X = 50;
const ORIGEM_SQUASH_Y = CAIXA_Y + 0.88 * CAIXA_ALTURA; // "50% 88%"
const ORIGEM_INCLINACAO_Y = CAIXA_Y + 0.82 * CAIXA_ALTURA; // "50% 82%"

const TINTA = '#1C2A4A';
const OPACIDADE_DA_SOMBRA = 0.16;

/* ── Curvas ──────────────────────────────────────────────────────────────── */

type Curva = EasingFunction | EasingFunctionFactory;

/** `ease-in-out` do CSS é exatamente esta bézier. */
const SUAVE: Curva = Easing.bezier(0.42, 0, 0.58, 1);
const LINEAR: Curva = Easing.linear;
const DESLIZE: Curva = Easing.bezier(0.65, 0, 0.3, 1);
const ELASTICO: Curva = Easing.bezier(0.3, 1.4, 0.4, 1);
const ELASTICO_DO_OLHO: Curva = Easing.bezier(0.4, 1.6, 0.4, 1);

/* ── Quadros ─────────────────────────────────────────────────────────────── */

/** Um quadro de `@keyframes`: [porcentagem do ciclo, valor]. */
type Quadro = readonly [em: number, valor: number];

/**
 * Constrói a animação de uma lista de quadros.
 *
 * Cada par de quadros vira um `withTiming` com a duração proporcional ao
 * intervalo — que é precisamente o que o CSS faz entre duas paradas de
 * `@keyframes`. Dois quadros com o mesmo valor viram uma pausa.
 */
function emQuadros(quadros: readonly Quadro[], curva: Curva): number {
  const inicio = quadros[0];
  if (!inicio) return 0;

  const passos = quadros.slice(1).map((quadro, indice) => {
    const anterior = quadros[indice] ?? inicio;
    return withTiming(quadro[1], {
      duration: ((quadro[0] - anterior[0]) / 100) * DURACAO_MS,
      easing: curva,
    });
  });

  return withRepeat(
    withSequence(withTiming(inicio[1], { duration: 0 }), ...passos),
    -1,
    false,
  );
}

/**
 * Um valor animado por lista de quadros.
 *
 * Com `ativo = false` (movimento reduzido) o valor fica parado em
 * `valorParado` e nenhuma animação é criada.
 */
function useValorEmQuadros(
  quadros: readonly Quadro[],
  curva: Curva,
  ativo: boolean,
  valorParado: number,
): SharedValue<number> {
  const valor = useSharedValue(ativo ? (quadros[0]?.[1] ?? valorParado) : valorParado);

  useEffect(() => {
    if (!ativo) {
      cancelAnimation(valor);
      valor.value = valorParado;
      return;
    }

    valor.value = emQuadros(quadros, curva);

    return () => cancelAnimation(valor);
  }, [ativo, quadros, curva, valorParado, valor]);

  return valor;
}

/* ── Matrizes ────────────────────────────────────────────────────────────── */

/**
 * Convenção do react-native-svg: `[a, b, c, d, tx, ty]` monta
 * `| a c tx |`
 * `| b d ty |`
 * ou seja, o mesmo `matrix(a b c d tx ty)` do SVG.
 */
type Matriz = ColumnMajorTransformMatrix;

function matrizDeTranslacao(tx: number, ty: number): Matriz {
  'worklet';
  return [1, 0, 0, 1, tx, ty];
}

/** Escala em torno de (ox, oy) — o sanduíche T(o)·S·T(−o) já resolvido. */
function matrizDeEscala(sx: number, sy: number, ox: number, oy: number): Matriz {
  'worklet';
  return [sx, 0, 0, sy, ox * (1 - sx), oy * (1 - sy)];
}

/** Rotação em graus em torno de (ox, oy), com deslocamento horizontal opcional. */
function matrizDeRotacao(graus: number, ox: number, oy: number, dx = 0): Matriz {
  'worklet';
  const radianos = (graus * Math.PI) / 180;
  const cos = Math.cos(radianos);
  const sen = Math.sin(radianos);
  return [
    cos,
    sen,
    -sen,
    cos,
    ox - cos * ox + sen * oy + dx,
    oy - sen * ox - cos * oy,
  ];
}

/**
 * O `G` animado.
 *
 * O elenco existe porque `matrix` é prop do componente nativo, mas não está
 * declarada em `GProps` — o react-native-svg a calcula internamente a partir de
 * `transform`. Ver a nota 1 no topo do arquivo.
 */
interface PropsDeGrupo extends GProps {
  readonly matrix?: Matriz;
}

const GrupoAnimado = Animated.createAnimatedComponent(
  G as unknown as ComponentType<PropsDeGrupo>,
);

/* ── Máscaras ────────────────────────────────────────────────────────────── */

/** Um encaixe da peça: branco cria a saliência, preto abre o vão. */
interface Disco {
  readonly cx: number;
  readonly cy: number;
  readonly claro: boolean;
}

interface FormaDeMascara {
  /** Deslocamento vertical do corpo. A camada escura fica 11 unidades abaixo. */
  readonly y: number;
  readonly discos: readonly Disco[];
}

/**
 * A ordem dos discos importa: o último pintado cobre o anterior. As máscaras
 * escuras repetem os discos nas duas alturas para a camada de baixo não escapar
 * pelos vãos da de cima.
 */
const MASCARAS: Record<string, FormaDeMascara> = {
  M1: {
    y: 0,
    discos: [
      { cx: 0, cy: 50, claro: true },
      { cx: 100, cy: 50, claro: false },
    ],
  },
  M1b: {
    y: 11,
    discos: [
      { cx: 100, cy: 61, claro: false },
      { cx: 100, cy: 50, claro: false },
    ],
  },
  M2: {
    y: 0,
    discos: [
      { cx: 50, cy: 0, claro: true },
      { cx: 0, cy: 50, claro: true },
      { cx: 100, cy: 50, claro: false },
      { cx: 50, cy: 100, claro: false },
    ],
  },
  M2b: {
    y: 11,
    discos: [
      { cx: 50, cy: 11, claro: true },
      { cx: 100, cy: 61, claro: false },
      { cx: 50, cy: 111, claro: false },
      { cx: 100, cy: 50, claro: false },
      { cx: 50, cy: 100, claro: false },
    ],
  },
  M3: {
    y: 0,
    discos: [
      { cx: 50, cy: 0, claro: true },
      { cx: 0, cy: 50, claro: true },
      { cx: 100, cy: 50, claro: true },
      { cx: 50, cy: 100, claro: true },
    ],
  },
  M3b: {
    y: 11,
    discos: [
      { cx: 50, cy: 11, claro: true },
      { cx: 50, cy: 111, claro: true },
    ],
  },
  M4: {
    y: 0,
    discos: [
      { cx: 0, cy: 50, claro: false },
      { cx: 100, cy: 50, claro: false },
      { cx: 50, cy: 100, claro: false },
    ],
  },
  M4b: {
    y: 11,
    discos: [
      { cx: 0, cy: 61, claro: false },
      { cx: 100, cy: 61, claro: false },
      { cx: 50, cy: 111, claro: false },
      { cx: 0, cy: 50, claro: false },
      { cx: 100, cy: 50, claro: false },
      { cx: 50, cy: 100, claro: false },
    ],
  },
};

const RAIO_DO_DISCO = 15;

function Mascaras({ prefixo }: { prefixo: string }) {
  return (
    <Defs>
      {Object.entries(MASCARAS).map(([chave, forma]) => (
        <Mask
          key={chave}
          id={`${prefixo}${chave}`}
          maskUnits="userSpaceOnUse"
          x={CAIXA_X}
          y={CAIXA_Y}
          width={148}
          height={148}
        >
          <Rect x={0} y={forma.y} width={100} height={100} rx={22} fill="#fff" />
          {forma.discos.map((disco, indice) => (
            <Circle
              key={`${disco.cx}-${disco.cy}-${indice}`}
              cx={disco.cx}
              cy={disco.cy}
              r={RAIO_DO_DISCO}
              fill={disco.claro ? '#fff' : '#000'}
            />
          ))}
        </Mask>
      ))}
    </Defs>
  );
}

/* ── Coreografia compartilhada ───────────────────────────────────────────── */

/** tlTilt — a peça se inclina ao chegar e ao sair. Igual nas quatro. */
const QUADROS_INCLINACAO: readonly Quadro[] = [
  [0, 0],
  [8, -4],
  [18, 0],
  [76, 0],
  [90, 4],
  [100, 0],
];

/** tlShadow — a sombra encolhe e clareia quando a peça sobe. */
const QUADROS_SOMBRA_ESCALA: readonly Quadro[] = [
  [0, 1],
  [12, 0.9],
  [26, 1],
  [70, 1],
  [86, 0.9],
  [100, 1],
];

const QUADROS_SOMBRA_OPACIDADE: readonly Quadro[] = [
  [0, OPACIDADE_DA_SOMBRA],
  [12, 0.11],
  [26, OPACIDADE_DA_SOMBRA],
  [70, OPACIDADE_DA_SOMBRA],
  [86, 0.11],
  [100, OPACIDADE_DA_SOMBRA],
];

/** As três camadas que substituem o `feGaussianBlur` do original. */
const CAMADAS_DA_SOMBRA = [
  { rx: 56, ry: 13, opacidade: 0.2 },
  { rx: 50, ry: 10.5, opacidade: 0.45 },
  { rx: 44, ry: 8, opacidade: 1 },
] as const;

/* ── Configuração das peças ──────────────────────────────────────────────── */

/**
 * `translateX(0)` é o estado SEPARADO, e o deslocamento do meio do ciclo é o
 * ENCAIXADO — as peças nascem a 150 unidades uma da outra e se juntam a 100, que
 * é a largura do corpo.
 *
 * A cascata de encaixe está nas porcentagens: coral e amarelo chegam juntos
 * (11→22%), o azul depois (18→28%) e o rosa por último (26→35%). O desencaixe
 * acontece na ordem inversa, a partir dos 61%.
 */
interface ConfigDaPeca {
  readonly x: number;
  readonly corClara: string;
  readonly corEscura: string;
  readonly mascaraClara: string;
  readonly mascaraEscura: string;
  readonly deslocamento: readonly Quadro[];
  readonly escalaX: readonly Quadro[];
  readonly escalaY: readonly Quadro[];
  readonly flutuacao: readonly Quadro[];
}

/** tlSquash* — o impacto: achata, estica de volta, assenta. */
function quadrosDeSquash(chegada: number, eixo: 'x' | 'y'): readonly Quadro[] {
  const [pico, contra, assento] = eixo === 'x' ? [1.15, 0.95, 1.03] : [0.85, 1.07, 0.98];
  return [
    [0, 1],
    [chegada - 3, 1],
    [chegada, pico],
    [chegada + 4, contra],
    [chegada + 8, assento],
    [chegada + 12, 1],
    [100, 1],
  ];
}

const PECA_AZUL: ConfigDaPeca = {
  x: 40,
  corClara: '#A8CDEB',
  corEscura: '#7FA9CC',
  mascaraClara: 'M1',
  mascaraEscura: 'M1b',
  deslocamento: [
    [0, 0],
    [18, 0],
    [28, 90],
    [61, 90],
    [70, 0],
    [100, 0],
  ],
  escalaX: quadrosDeSquash(30, 'x'),
  escalaY: quadrosDeSquash(30, 'y'),
  // tlFloatA
  flutuacao: [
    [0, 0],
    [9, -0.9 * FLUTUACAO],
    [18, 0],
    [70, 0],
    [80, -FLUTUACAO],
    [91, 0.4 * FLUTUACAO],
    [100, 0],
  ],
};

const PECA_AMARELA: ConfigDaPeca = {
  x: 190,
  corClara: '#EFC75E',
  corEscura: '#C79E3C',
  mascaraClara: 'M2',
  mascaraEscura: 'M2b',
  deslocamento: [
    [0, 0],
    [11, 0],
    [22, 40],
    [72, 40],
    [82, 0],
    [100, 0],
  ],
  escalaX: quadrosDeSquash(24, 'x'),
  escalaY: quadrosDeSquash(24, 'y'),
  // tlFloatB
  flutuacao: [
    [0, 0],
    [5, -0.6 * FLUTUACAO],
    [11, 0],
    [82, 0],
    [90, -FLUTUACAO],
    [96, 0.3 * FLUTUACAO],
    [100, 0],
  ],
};

const PECA_CORAL: ConfigDaPeca = {
  x: 340,
  corClara: '#E0574C',
  corEscura: '#B33C36',
  mascaraClara: 'M3',
  mascaraEscura: 'M3b',
  deslocamento: [
    [0, 0],
    [11, 0],
    [22, -10],
    [76, -10],
    [86, 0],
    [100, 0],
  ],
  escalaX: quadrosDeSquash(24, 'x'),
  escalaY: quadrosDeSquash(24, 'y'),
  // tlFloatC
  flutuacao: [
    [0, 0],
    [5, -0.6 * FLUTUACAO],
    [11, 0],
    [86, 0],
    [93, -0.9 * FLUTUACAO],
    [100, 0],
  ],
};

const PECA_ROSA: ConfigDaPeca = {
  x: 490,
  corClara: '#EFA6C0',
  corEscura: '#C97E9A',
  mascaraClara: 'M4',
  mascaraEscura: 'M4b',
  deslocamento: [
    [0, 0],
    [26, 0],
    [35, -60],
    [66, -60],
    [75, 0],
    [100, 0],
  ],
  escalaX: quadrosDeSquash(37, 'x'),
  escalaY: quadrosDeSquash(37, 'y'),
  // tlFloatD
  flutuacao: [
    [0, 0],
    [12, -FLUTUACAO],
    [20, 0.3 * FLUTUACAO],
    [26, 0],
    [75, 0],
    [85, -FLUTUACAO],
    [95, 0.3 * FLUTUACAO],
    [100, 0],
  ],
};

/* ── Corpo da peça ───────────────────────────────────────────────────────── */

interface PecaProps {
  readonly config: ConfigDaPeca;
  readonly prefixo: string;
  readonly ativo: boolean;
  readonly children: ReactNode;
}

function Peca({ config, prefixo, ativo, children }: PecaProps) {
  // Paradas, as peças ficam separadas, como na abertura nativa. Se ficassem
  // encaixadas, saltariam de lugar justamente para quem pediu menos movimento.
  const deslocamento = useValorEmQuadros(config.deslocamento, DESLIZE, ativo, 0);
  const escalaX = useValorEmQuadros(config.escalaX, ELASTICO, ativo, 1);
  const escalaY = useValorEmQuadros(config.escalaY, ELASTICO, ativo, 1);
  const flutuacao = useValorEmQuadros(config.flutuacao, SUAVE, ativo, 0);
  const inclinacao = useValorEmQuadros(QUADROS_INCLINACAO, SUAVE, ativo, 0);
  const sombraEscala = useValorEmQuadros(QUADROS_SOMBRA_ESCALA, SUAVE, ativo, 1);
  const sombraOpacidade = useValorEmQuadros(
    QUADROS_SOMBRA_OPACIDADE,
    SUAVE,
    ativo,
    OPACIDADE_DA_SOMBRA,
  );

  const propsDeslize = useAnimatedProps<PropsDeGrupo>(() => ({
    matrix: matrizDeTranslacao(deslocamento.value, 0),
  }));

  const propsSombra = useAnimatedProps<PropsDeGrupo>(() => ({
    opacity: sombraOpacidade.value,
    matrix: matrizDeEscala(sombraEscala.value, 1, 50, 128),
  }));

  const propsFlutuacao = useAnimatedProps<PropsDeGrupo>(() => ({
    matrix: matrizDeTranslacao(0, flutuacao.value),
  }));

  const propsInclinacao = useAnimatedProps<PropsDeGrupo>(() => ({
    matrix: matrizDeRotacao(inclinacao.value, ORIGEM_X, ORIGEM_INCLINACAO_Y),
  }));

  const propsSquash = useAnimatedProps<PropsDeGrupo>(() => ({
    matrix: matrizDeEscala(escalaX.value, escalaY.value, ORIGEM_X, ORIGEM_SQUASH_Y),
  }));

  return (
    <G transform={[{ translateX: config.x }, { translateY: 58 }]}>
      <GrupoAnimado animatedProps={propsDeslize}>
        <GrupoAnimado animatedProps={propsSombra}>
          {CAMADAS_DA_SOMBRA.map((camada) => (
            <Ellipse
              key={camada.rx}
              cx={50}
              cy={128}
              rx={camada.rx}
              ry={camada.ry}
              fill={TINTA}
              opacity={camada.opacidade}
            />
          ))}
        </GrupoAnimado>

        <GrupoAnimado animatedProps={propsFlutuacao}>
          <GrupoAnimado animatedProps={propsInclinacao}>
            <GrupoAnimado animatedProps={propsSquash}>
              <Rect
                x={CAIXA_X}
                y={-13}
                width={148}
                height={148}
                mask={`url(#${prefixo}${config.mascaraEscura})`}
                fill={config.corEscura}
              />
              <Rect
                x={CAIXA_X}
                y={CAIXA_Y}
                width={148}
                height={148}
                mask={`url(#${prefixo}${config.mascaraClara})`}
                fill={config.corClara}
              />
              {children}
            </GrupoAnimado>
          </GrupoAnimado>
        </GrupoAnimado>
      </GrupoAnimado>
    </G>
  );
}

/* ── Rostos ──────────────────────────────────────────────────────────────── */

const ORIGEM_DOS_OLHOS_Y = 44;

/** Azul: arregala os olhos na chegada e pisca três vezes seguidas no fim. */
const QUADROS_ARREGALAR_X: readonly Quadro[] = [
  [0, 1],
  [8, 1],
  [13, 1.3],
  [28, 1.3],
  [30, 1.32],
  [34, 1],
  [56, 1],
  [59, 1],
  [61, 1],
  [64, 1],
  [66, 1],
  [69, 1],
  [71, 1],
  [76, 1],
  [100, 1],
];

const QUADROS_ARREGALAR_Y: readonly Quadro[] = [
  [0, 1],
  [8, 1],
  [13, 1.75],
  [28, 1.75],
  [30, 1.9],
  [34, 1],
  [56, 1],
  [59, 0.06],
  [61, 1.15],
  [64, 0.06],
  [66, 1.15],
  [69, 0.06],
  [71, 1.15],
  [76, 1],
  [100, 1],
];

function RostoAzul({ ativo }: { ativo: boolean }) {
  const escalaX = useValorEmQuadros(QUADROS_ARREGALAR_X, ELASTICO_DO_OLHO, ativo, 1);
  const escalaY = useValorEmQuadros(QUADROS_ARREGALAR_Y, ELASTICO_DO_OLHO, ativo, 1);

  const propsOlhos = useAnimatedProps<PropsDeGrupo>(() => ({
    matrix: matrizDeEscala(escalaX.value, escalaY.value, ORIGEM_X, ORIGEM_DOS_OLHOS_Y),
  }));

  return (
    <>
      <GrupoAnimado animatedProps={propsOlhos}>
        <Ellipse cx={36} cy={44} rx={7} ry={8.5} fill="#fff" />
        <Ellipse cx={64} cy={44} rx={7} ry={8.5} fill="#fff" />
        <Circle cx={36} cy={45} r={3.6} fill={TINTA} />
        <Circle cx={64} cy={45} r={3.6} fill={TINTA} />
      </GrupoAnimado>
      <Path d="M42 66 q8 6 16 0" fill="none" stroke={TINTA} strokeWidth={4} strokeLinecap="round" />
    </>
  );
}

/**
 * Amarelo: piscada única e boca pensativa.
 *
 * No CSS a piscada tinha `animation-delay: calc(var(--dur) * -0.6)` — começava
 * já 60% adiantada. Aqui isso está resolvido na própria lista, girando os
 * quadros: o que era 60% virou 0%.
 */
const QUADROS_PISCADA: readonly Quadro[] = [
  [0, 1],
  [28, 1],
  [32, 0.08],
  [36, 1],
  [100, 1],
];

const QUADROS_PENSAR: readonly Quadro[] = [
  [0, 0],
  [18, -7],
  [30, -7],
  [52, 7],
  [64, 7],
  [84, -3.5],
  [100, 0],
];

/** A boca vira junto com o deslocamento: 7 px correspondem a 7 graus. */
const ORIGEM_DA_BOCA_Y = 66.75;

function RostoAmarelo({ ativo }: { ativo: boolean }) {
  const piscada = useValorEmQuadros(QUADROS_PISCADA, SUAVE, ativo, 1);
  const pensar = useValorEmQuadros(QUADROS_PENSAR, SUAVE, ativo, 0);

  const propsOlhos = useAnimatedProps<PropsDeGrupo>(() => ({
    matrix: matrizDeEscala(1, piscada.value, ORIGEM_X, ORIGEM_DOS_OLHOS_Y),
  }));

  const propsBoca = useAnimatedProps<PropsDeGrupo>(() => ({
    matrix: matrizDeRotacao(pensar.value, ORIGEM_X, ORIGEM_DA_BOCA_Y, pensar.value),
  }));

  return (
    <>
      <GrupoAnimado animatedProps={propsOlhos}>
        <Ellipse cx={36} cy={44} rx={7} ry={8.5} fill="#fff" />
        <Ellipse cx={64} cy={44} rx={7} ry={8.5} fill="#fff" />
        <Circle cx={37} cy={45} r={3.6} fill={TINTA} />
        <Circle cx={65} cy={45} r={3.6} fill={TINTA} />
      </GrupoAnimado>
      <GrupoAnimado animatedProps={propsBoca}>
        <Path
          d="M38 64 q12 11 24 0"
          fill="none"
          stroke={TINTA}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
      </GrupoAnimado>
    </>
  );
}

/**
 * Coral: as pupilas giram três voltas completas no primeiro quarto do ciclo,
 * param olhando para o lado enquanto as peças estão encaixadas, e voltam ao
 * topo no fim.
 *
 * A órbita é uma elipse de raio 3.2 × 4. Os 24 passos do CSS estão gerados aqui
 * em vez de transcritos — 8 paradas por volta, 45° cada.
 */
const PASSOS_DA_ORBITA = 24;
const FIM_DA_ORBITA = 26;
const RAIO_ORBITA_X = 3.2;
const RAIO_ORBITA_Y = 4;

function quadrosDeOrbita(eixo: 'x' | 'y', paradaX: number, paradaY: number): readonly Quadro[] {
  const volta: Quadro[] = Array.from({ length: PASSOS_DA_ORBITA + 1 }, (_, passo) => {
    const angulo = (passo * Math.PI) / 4;
    const em = (passo * FIM_DA_ORBITA) / PASSOS_DA_ORBITA;
    return eixo === 'x'
      ? ([em, RAIO_ORBITA_X * Math.sin(angulo)] as const)
      : ([em, -RAIO_ORBITA_Y * Math.cos(angulo)] as const);
  });

  const parada = eixo === 'x' ? paradaX : paradaY;
  const repouso = eixo === 'x' ? 0 : -RAIO_ORBITA_Y;

  return [...volta, [36, parada], [60, parada], [72, repouso], [100, repouso]];
}

const ORBITA_ESQUERDA_X = quadrosDeOrbita('x', 2.6, -2.8);
const ORBITA_ESQUERDA_Y = quadrosDeOrbita('y', 2.6, -2.8);
const ORBITA_DIREITA_X = quadrosDeOrbita('x', 2.6, 2.8);
const ORBITA_DIREITA_Y = quadrosDeOrbita('y', 2.6, 2.8);

function RostoCoral({ ativo }: { ativo: boolean }) {
  const esquerdaX = useValorEmQuadros(ORBITA_ESQUERDA_X, LINEAR, ativo, 0);
  const esquerdaY = useValorEmQuadros(ORBITA_ESQUERDA_Y, LINEAR, ativo, -RAIO_ORBITA_Y);
  const direitaX = useValorEmQuadros(ORBITA_DIREITA_X, LINEAR, ativo, 0);
  const direitaY = useValorEmQuadros(ORBITA_DIREITA_Y, LINEAR, ativo, -RAIO_ORBITA_Y);

  const propsEsquerda = useAnimatedProps<PropsDeGrupo>(() => ({
    matrix: matrizDeTranslacao(esquerdaX.value, esquerdaY.value),
  }));

  const propsDireita = useAnimatedProps<PropsDeGrupo>(() => ({
    matrix: matrizDeTranslacao(direitaX.value, direitaY.value),
  }));

  return (
    <>
      <Ellipse cx={36} cy={41} rx={7.5} ry={9} fill="#fff" />
      <Ellipse cx={64} cy={41} rx={7.5} ry={9} fill="#fff" />
      <GrupoAnimado animatedProps={propsEsquerda}>
        <Circle cx={36} cy={41} r={3.8} fill={TINTA} />
      </GrupoAnimado>
      <GrupoAnimado animatedProps={propsDireita}>
        <Circle cx={64} cy={41} r={3.8} fill={TINTA} />
      </GrupoAnimado>
      <Path d="M33 58 H67 A17 17 0 0 1 33 58 Z" fill={TINTA} />
      <Rect x={45} y={58} width={10} height={5} rx={2} fill="#fff" />
    </>
  );
}

/** Rosa: olha de um lado para o outro, e a boca acompanha de leve. */
const QUADROS_OLHAR: readonly Quadro[] = [
  [0, 0],
  [6, 0],
  [16, -3.6],
  [42, -3.6],
  [54, 3.6],
  [84, 3.6],
  [94, 0],
  [100, 0],
];

const QUADROS_INCLINAR_BOCA: readonly Quadro[] = [
  [0, 0],
  [6, 0],
  [16, -2.5],
  [42, -2.5],
  [54, 2.5],
  [84, 2.5],
  [94, 0],
  [100, 0],
];

function RostoRosa({ ativo }: { ativo: boolean }) {
  const olhar = useValorEmQuadros(QUADROS_OLHAR, SUAVE, ativo, 0);
  const inclinarBoca = useValorEmQuadros(QUADROS_INCLINAR_BOCA, SUAVE, ativo, 0);

  const propsOlhos = useAnimatedProps<PropsDeGrupo>(() => ({
    matrix: matrizDeTranslacao(olhar.value, 0),
  }));

  const propsBoca = useAnimatedProps<PropsDeGrupo>(() => ({
    matrix: matrizDeTranslacao(inclinarBoca.value, 0),
  }));

  return (
    <>
      <Ellipse cx={36} cy={44} rx={7.5} ry={9} fill="#fff" />
      <Ellipse cx={64} cy={44} rx={7.5} ry={9} fill="#fff" />
      <GrupoAnimado animatedProps={propsOlhos}>
        <Circle cx={36} cy={44} r={3.7} fill={TINTA} />
        <Circle cx={64} cy={44} r={3.7} fill={TINTA} />
      </GrupoAnimado>
      <GrupoAnimado animatedProps={propsBoca}>
        <Path
          d="M40 64 q10 9 20 0"
          fill="none"
          stroke={TINTA}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
      </GrupoAnimado>
    </>
  );
}

/* ── Componente ──────────────────────────────────────────────────────────── */

export interface TralalaPecasProps {
  /** Largura em pixels. A altura sai da proporção do viewBox (598:165). */
  readonly width: number;
  readonly style?: StyleProp<ViewStyle>;
  /**
   * Força as peças paradas, no primeiro quadro do ciclo. Por padrão a animação
   * já respeita a preferência de "reduzir movimento" do sistema.
   */
  readonly parado?: boolean;
}

function TralalaPecasBase({ width, style, parado = false }: TralalaPecasProps) {
  const movimentoReduzido = useMovimentoReduzidoDoSistema();
  const ativo = !parado && !movimentoReduzido;

  // `useId` traz caracteres que não valem em `url(#…)`; sobra só o que é seguro.
  const prefixo = `${useId().replace(/[^a-zA-Z0-9]/g, '')}-`;

  const height = width / PROPORCAO_PECAS;

  return (
    <Svg
      width={width}
      height={height}
      viewBox={VIEW_BOX}
      style={style}
      accessibilityRole="image"
      accessibilityLabel="Tralalá"
    >
      <Mascaras prefixo={prefixo} />

      <Peca config={PECA_AZUL} prefixo={prefixo} ativo={ativo}>
        <RostoAzul ativo={ativo} />
      </Peca>
      <Peca config={PECA_AMARELA} prefixo={prefixo} ativo={ativo}>
        <RostoAmarelo ativo={ativo} />
      </Peca>
      <Peca config={PECA_CORAL} prefixo={prefixo} ativo={ativo}>
        <RostoCoral ativo={ativo} />
      </Peca>
      <Peca config={PECA_ROSA} prefixo={prefixo} ativo={ativo}>
        <RostoRosa ativo={ativo} />
      </Peca>
    </Svg>
  );
}

export const TralalaPecas = memo(TralalaPecasBase);
