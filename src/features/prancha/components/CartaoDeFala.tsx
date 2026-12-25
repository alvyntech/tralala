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
import { conceitoDoDesenho } from '@/domain/catalogo';
import type { Cartao } from '@/domain/tipos';
import { Ilustracao } from '@/features/ilustracoes/Ilustracao';
import { useMovimentoReduzido } from '@/lib/movimento';

export interface CartaoDeFalaProps {
  readonly cartao: Cartao;
  readonly aoTocar: (cartao: Cartao) => void;
  /** Tamanho do rótulo. Cai um degrau quando o cartão é estreito. */
  readonly rotuloCompacto?: boolean;
  /**
   * Rótulo ao lado do desenho, para o cartão largo e baixo do celular deitado.
   * Embaixo, ele tomaria quase toda a altura e o desenho sumiria. A largura
   * mínima é a de uma palavra como BANHEIRO: em 3 colunas, o desenho cede.
   */
  readonly rotuloAoLado?: boolean;
}

function CartaoDeFalaBase({
  cartao,
  aoTocar,
  rotuloCompacto = false,
  rotuloAoLado = false,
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

  const aoAcionar = useCallback(() => aoTocar(cartao), [aoTocar, cartao]);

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
          borderColor: estilo.forte,
        }}
        className={`items-center overflow-hidden bg-card p-1 ${
          rotuloAoLado ? 'flex-row' : 'justify-end'
        }`}
        accessibilityRole="button"
        accessibilityLabel={cartao.rotulo}
        accessibilityHint="Toque para falar"
      >
        <View
          className={`items-center justify-center ${
            rotuloAoLado ? 'aspect-square h-full shrink' : 'w-full flex-1'
          }`}
        >
          <Ilustracao
            arte={cartao.arte}
            conceito={conceitoDoDesenho(cartao)}
            categoria={cartao.categoria}
            rotulo={cartao.rotulo}
          />
        </View>

        <Texto
          tom="rotulo"
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          className={`px-1 ${rotuloAoLado ? 'min-w-[80px] flex-1' : 'pb-1'} ${
            rotuloCompacto ? 'text-rotulo-p' : 'text-rotulo'
          }`}
        >
          {cartao.rotulo}
        </Texto>
      </Pressable>
    </Animated.View>
  );
}

export const CartaoDeFala = memo(CartaoDeFalaBase);
