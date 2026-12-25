/**
 * A cortina de abertura: a splash da marca por cima da prancha, enquanto o
 * banco abre.
 *
 * Ela cobre o app em vez de substituí-lo. Assim a prancha monta ATRÁS da
 * cortina e já está pronta no instante em que ela some: a criança encontra os
 * cartões no lugar, em vez de vê-los aparecendo um a um.
 *
 * ┌─ Sobre o tempo ────────────────────────────────────────────────────────┐
 * │ Enquanto a cortina está na tela, a criança não pode falar. O PRD v7 §5  │
 * │ quer a prancha utilizável em menos de 2 s, "sem esperar animação".      │
 * │                                                                         │
 * │ A cortina sai quando o banco está pronto E acontece o primeiro destes:  │
 * │                                                                         │
 * │   1200 ms → o máximo de espera, em `ESPERA_MAXIMA_MS` (abertura.ts).    │
 * │   toque   → dispensa a animação na hora. Se vier antes de o banco       │
 * │             abrir, fica lembrado.                                       │
 * │   movimento reduzido no sistema → não há animação para esperar.         │
 * │                                                                         │
 * │ O ciclo das peças dura 6 s e o encaixe só termina aos 2100 ms, então a  │
 * │ cortina sai com as peças ainda chegando. A autora confirmou a troca.    │
 * └─────────────────────────────────────────────────────────────────────────┘
 */

import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { duracao } from '@/design-system/tokens';
import { useMovimentoReduzidoDoSistema } from '@/lib/movimento';
import { ESPERA_MAXIMA_MS, cortinaDeveSair } from './abertura';
import { SplashScreen } from './SplashScreen';

export interface CortinaDeAberturaProps {
  /** O app terminou de abrir o banco e semear o catálogo. */
  readonly pronto: boolean;
  /** Avisa quando a cortina sai, para a barra de status voltar ao claro. */
  readonly aoSumir: () => void;
}

export function CortinaDeAbertura({ pronto, aoSumir }: CortinaDeAberturaProps) {
  const movimentoReduzido = useMovimentoReduzidoDoSistema();
  const [visivel, setVisivel] = useState(true);
  const [esperaAcabou, setEsperaAcabou] = useState(false);
  const [houveToque, setHouveToque] = useState(false);
  const opacidade = useSharedValue(1);

  const deveSair = cortinaDeveSair({ pronto, esperaAcabou, houveToque, movimentoReduzido });

  useEffect(() => {
    const relogio = setTimeout(() => setEsperaAcabou(true), ESPERA_MAXIMA_MS);
    return () => clearTimeout(relogio);
  }, []);

  const lembrarToque = useCallback(() => setHouveToque(true), []);

  useEffect(() => {
    if (!deveSair) return;

    const sair = () => {
      setVisivel(false);
      aoSumir();
    };

    if (movimentoReduzido) {
      sair();
      return;
    }

    // A saída também é espera. Por isso dura o mesmo que a troca de prancha.
    opacidade.value = withTiming(0, { duration: duracao.entrada }, (terminou) => {
      if (terminou) runOnJS(sair)();
    });
  }, [deveSair, movimentoReduzido, opacidade, aoSumir]);

  const estilo = useAnimatedStyle(() => ({ opacity: opacidade.value }));

  if (!visivel) return null;

  return (
    // `pointerEvents` fica ativo de propósito, inclusive durante a saída: o toque
    // que dispensa a cortina não pode atravessar e acionar um cartão.
    //
    // `onTouchStart`, e não um Pressable: a cortina some com o dedo talvez ainda
    // na tela. Se ela fosse a dona do gesto, o cartão tocado em seguida poderia
    // ficar esperando um dono que não existe mais.
    //
    // O leitor de tela passa direto pela cortina. Se o foco parasse nela, ficaria
    // perdido quando ela some, um instante depois.
    <Animated.View
      style={[StyleSheet.absoluteFill, estilo]}
      pointerEvents="auto"
      onTouchStart={lembrarToque}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <SplashScreen />
    </Animated.View>
  );
}
