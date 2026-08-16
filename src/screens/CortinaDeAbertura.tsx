/**
 * A cortina de abertura: a splash da marca por cima da prancha, enquanto o
 * banco abre.
 *
 * Ela cobre o app em vez de substituí-lo. Assim a prancha monta ATRÁS da
 * cortina e já está pronta no instante em que ela some — o §8 do PRD manda
 * "nenhum spinner dentro da prancha", e essa é a diferença entre a criança
 * encontrar os cartões prontos ou vê-los aparecendo um a um.
 *
 * ┌─ Sobre o tempo ────────────────────────────────────────────────────────┐
 * │ `DURACAO_MINIMA_MS` decide quanto tempo a criança fica sem poder falar  │
 * │ ao abrir o app. Os pontos que fazem sentido no ciclo de 6 s:            │
 * │                                                                         │
 * │   6000 ms → o ciclo inteiro: encaixe, convivência e desencaixe, e a     │
 * │             cortina sai exatamente quando a animação fecha a volta.     │
 * │   2100 ms → só até as quatro peças terminarem de se encaixar.           │
 * │   1200 ms → o teto do §8 ("abertura até a prancha < 2 s"), mas corta o  │
 * │             encaixe no meio do voo.                                     │
 * │                                                                         │
 * │ Está em 6000 a pedido da autora, para ver a animação por inteiro. Isso  │
 * │ é três vezes o orçamento do §8 — antes de publicar, decida se a marca   │
 * │ vale seis segundos de silêncio a cada abertura. É a única linha a mudar.│
 * └─────────────────────────────────────────────────────────────────────────┘
 */

import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useMovimentoReduzidoDoSistema } from '@/lib/movimento';
import { SplashScreen } from './SplashScreen';

/**
 * Tempo mínimo de cortina, mesmo que o banco abra instantaneamente.
 * 6000 ms é uma volta completa do ciclo das peças.
 */
const DURACAO_MINIMA_MS = 6000;

/** A saída. Curta: é transição, não espetáculo. */
const SAIDA_MS = 280;

export interface CortinaDeAberturaProps {
  /** O app terminou de abrir o banco e semear o catálogo. */
  readonly pronto: boolean;
  /** Avisa quando a cortina sai, para a barra de status voltar ao claro. */
  readonly aoSumir: () => void;
}

export function CortinaDeAbertura({ pronto, aoSumir }: CortinaDeAberturaProps) {
  const movimentoReduzido = useMovimentoReduzidoDoSistema();
  const [visivel, setVisivel] = useState(true);
  const [tempoMinimoPassou, setTempoMinimoPassou] = useState(false);
  const opacidade = useSharedValue(1);

  useEffect(() => {
    const relogio = setTimeout(() => setTempoMinimoPassou(true), DURACAO_MINIMA_MS);
    return () => clearTimeout(relogio);
  }, []);

  useEffect(() => {
    if (!pronto || !tempoMinimoPassou) return;

    const sair = () => {
      setVisivel(false);
      aoSumir();
    };

    if (movimentoReduzido) {
      sair();
      return;
    }

    opacidade.value = withTiming(0, { duration: SAIDA_MS }, (terminou) => {
      if (terminou) runOnJS(sair)();
    });
  }, [pronto, tempoMinimoPassou, movimentoReduzido, opacidade, aoSumir]);

  const estilo = useAnimatedStyle(() => ({ opacity: opacidade.value }));

  if (!visivel) return null;

  return (
    // `pointerEvents` fica ativo de propósito: enquanto a cortina está na tela,
    // um toque não pode atravessar e disparar um cartão que a criança não viu.
    <Animated.View style={[StyleSheet.absoluteFill, estilo]} pointerEvents="auto">
      <SplashScreen />
    </Animated.View>
  );
}
