/**
 * O cartão.
 *
 * "O desenho é a interface — não é ilustração decorativa em volta de um botão,
 * é o botão" (brief §1). Por isso a ilustração ocupa quase toda a altura e o
 * rótulo mora no rodapé, sem competir.
 *
 * Anatomia do brief §3: borda de 5–6 px na cor da categoria, círculo de fundo
 * no tom suave, personagem centrado, rótulo em caixa alta embaixo.
 *
 * Animação: só um recuo de escala de 90 ms no toque. É confirmação tátil, não
 * enfeite — §8 proíbe qualquer coisa que compita com o cartão.
 */

import { memo, useCallback } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { estiloDaCategoria } from '@/design-system/categorias';
import { borda, duracao, raio } from '@/design-system/tokens';
import { Texto } from '@/design-system/components';
import type { Cartao } from '@/domain/tipos';
import { Ilustracao } from '@/features/ilustracoes/Ilustracao';
import { useMovimentoReduzido } from '@/lib/movimento';

export interface CartaoDeFalaProps {
  readonly cartao: Cartao;
  readonly liberado: boolean;
  readonly aoTocar: (cartao: Cartao, liberado: boolean) => void;
  /** Tamanho do rótulo. Cai um degrau quando a grade é 3×3. */
  readonly rotuloCompacto?: boolean;
}

function CartaoDeFalaBase({
  cartao,
  liberado,
  aoTocar,
  rotuloCompacto = false,
}: CartaoDeFalaProps) {
  const estilo = estiloDaCategoria(cartao.categoria);
  const semMovimento = useMovimentoReduzido();
  const escala = useSharedValue(1);

  const estiloAnimado = useAnimatedStyle(() => ({ transform: [{ scale: escala.value }] }));

  const aoPressionar = useCallback(() => {
    if (semMovimento) return;
    escala.value = withTiming(0.96, { duration: duracao.toque });
  }, [escala, semMovimento]);

  const aoSoltar = useCallback(() => {
    if (semMovimento) return;
    escala.value = withTiming(1, { duration: duracao.toque });
  }, [escala, semMovimento]);

  const aoAcionar = useCallback(() => aoTocar(cartao, liberado), [aoTocar, cartao, liberado]);

  return (
    // Regra do projeto: componente animado recebe SÓ `style`, nunca `className`.
    // Misturar os dois deixa a ordem de precedência a cargo do NativeWind, e um
    // cartão sem borda de categoria é um cartão sem significado.
    <Animated.View style={[estiloAnimado, { flex: 1 }]}>
      <Pressable
        onPress={aoAcionar}
        onPressIn={aoPressionar}
        onPressOut={aoSoltar}
        style={{
          flex: 1,
          borderRadius: raio.cartao,
          borderWidth: borda.cartao,
          borderColor: liberado ? estilo.forte : '#D7DEE3',
        }}
        className="items-center justify-end overflow-hidden bg-card p-1"
        accessibilityRole="button"
        accessibilityLabel={cartao.rotulo}
        accessibilityHint={liberado ? 'Toque para falar' : 'Faz parte do plano completo'}
        accessibilityState={{ disabled: !liberado }}
      >
        <View className="w-full flex-1 items-center justify-center">
          <Ilustracao
            arte={cartao.arte}
            categoria={cartao.categoria}
            rotulo={cartao.rotulo}
            esmaecida={!liberado}
          />
        </View>

        <Texto
          tom="rotulo"
          cor={liberado ? 'padrao' : 'tenue'}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          className={`px-1 pb-1 ${rotuloCompacto ? 'text-rotulo-p' : 'text-rotulo'}`}
        >
          {cartao.rotulo}
        </Texto>

        {liberado ? null : (
          <View
            className="absolute right-2 top-2 h-7 w-7 items-center justify-center rounded-full bg-muted"
            accessible={false}
          >
            <Texto tom="legenda" cor="tenue" className="text-sm">
              ✦
            </Texto>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

export const CartaoDeFala = memo(CartaoDeFalaBase);
