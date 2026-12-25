/**
 * Splash do Tralalá.
 *
 * As peças em cima, o wordmark embaixo, sobre o azul da marca. O wordmark entra
 * 200 ms depois das peças — tempo suficiente para o olho pousar no desenho
 * antes de o nome aparecer, e curto o bastante para não virar espera.
 *
 * As duas larguras são fixas, e não uma fração da tela, porque o primeiro quadro
 * tem de cair em cima da abertura nativa. Ver `abertura.ts`. Só uma tela mais
 * estreita que 360 dp diminui o desenho, para as peças não serem cortadas.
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
import {
  ESPACO_ENTRE_AS_MARCAS,
  FUNDO_DA_ABERTURA,
  LARGURA_DAS_PECAS,
  LARGURA_DO_WORDMARK,
} from './abertura';

const PROPORCAO_DAS_PECAS = 0.88;
const PROPORCAO_DO_WORDMARK = 0.52;

const ATRASO_DO_WORDMARK_MS = 200;
const ENTRADA_DO_WORDMARK_MS = 400;

export function SplashScreen() {
  const { width } = useWindowDimensions();
  const movimentoReduzido = useMovimentoReduzidoDoSistema();

  const larguraDasPecas = Math.min(width * PROPORCAO_DAS_PECAS, LARGURA_DAS_PECAS);
  const larguraDoWordmark = Math.min(width * PROPORCAO_DO_WORDMARK, LARGURA_DO_WORDMARK);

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
    backgroundColor: FUNDO_DA_ABERTURA,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coluna: {
    alignItems: 'center',
    gap: ESPACO_ENTRE_AS_MARCAS,
  },
});

export default SplashScreen;
