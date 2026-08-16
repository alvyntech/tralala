/**
 * Splash do Tralalá.
 *
 * As peças em cima, o wordmark embaixo, sobre o azul da marca. O wordmark entra
 * 200 ms depois das peças — tempo suficiente para o olho pousar no desenho
 * antes de o nome aparecer, e curto o bastante para não virar espera.
 *
 * As duas larguras são percentuais com teto: em celular pequeno o desenho
 * ocupa a tela, em tablet ele para de crescer. O teto de 360 vem do estado
 * SEPARADO das peças, que é o mais largo do ciclo — nada é cortado quando elas
 * se soltam.
 */

import { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { TralalaPecas } from '@/components/brand/TralalaPecas';
import { TralalaWordmark } from '@/components/brand/TralalaWordmark';
import { useMovimentoReduzidoDoSistema } from '@/lib/movimento';

const FUNDO = '#1C2A4A';

const PROPORCAO_DAS_PECAS = 0.88;
const LARGURA_MAXIMA_DAS_PECAS = 360;

const PROPORCAO_DO_WORDMARK = 0.52;
const LARGURA_MAXIMA_DO_WORDMARK = 215;

/** O desenho das peças já tem folga própria embaixo; 16 basta. */
const ESPACAMENTO = 16;

const ATRASO_DO_WORDMARK_MS = 200;
const ENTRADA_DO_WORDMARK_MS = 400;

export function SplashScreen() {
  const { width } = useWindowDimensions();
  const movimentoReduzido = useMovimentoReduzidoDoSistema();

  const larguraDasPecas = Math.min(width * PROPORCAO_DAS_PECAS, LARGURA_MAXIMA_DAS_PECAS);
  const larguraDoWordmark = Math.min(width * PROPORCAO_DO_WORDMARK, LARGURA_MAXIMA_DO_WORDMARK);

  const opacidade = useSharedValue(movimentoReduzido ? 1 : 0);

  useEffect(() => {
    if (movimentoReduzido) {
      opacidade.value = 1;
      return;
    }

    opacidade.value = withDelay(
      ATRASO_DO_WORDMARK_MS,
      withTiming(1, { duration: ENTRADA_DO_WORDMARK_MS, easing: Easing.out(Easing.quad) }),
    );
  }, [movimentoReduzido, opacidade]);

  const estiloDoWordmark = useAnimatedStyle(() => ({ opacity: opacidade.value }));

  return (
    <View style={estilos.tela}>
      <View style={estilos.coluna}>
        <TralalaPecas width={larguraDasPecas} />
        <Animated.View style={estiloDoWordmark}>
          <TralalaWordmark width={larguraDoWordmark} />
        </Animated.View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: FUNDO,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coluna: {
    alignItems: 'center',
    gap: ESPACAMENTO,
  },
});

export default SplashScreen;
