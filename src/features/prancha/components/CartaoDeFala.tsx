/**
 * O cartão.
 *
 * "O desenho é a interface — não é ilustração decorativa em volta de um botão,
 * é o botão" (brief §1). Por isso a ilustração ocupa quase toda a altura e o
 * rótulo mora no rodapé, sem competir.
 *
 * Anatomia do brief §3: borda na cor da categoria, mais grossa no alto contraste,
 * círculo de fundo no tom suave, personagem centrado, rótulo em caixa alta embaixo. A
 * borda de baixo leva também o relevo, que faz o cartão parecer uma tecla.
 *
 * Animação: só um recuo leve de escala, de 100 ms, no toque. É confirmação tátil, não
 * enfeite — §8 proíbe qualquer coisa que compita com o cartão. O destaque depois do
 * toque é troca de cor: o desenho e o rótulo não saem do lugar.
 */

import { memo, useCallback } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { coresDaCategoria, estiloDaCategoria } from '@/design-system/categorias';
import {
  borda,
  duracao,
  letraDoRotulo as letras,
  raio,
  relevo,
  superficie,
} from '@/design-system/tokens';
import { Texto } from '@/design-system/components';
import { conceitoDoDesenho } from '@/domain/catalogo';
import { LINHAS_DO_ROTULO, letraDoRotulo } from '@/domain/rotulo';
import type { Cartao } from '@/domain/tipos';
import { Ilustracao } from '@/features/ilustracoes/Ilustracao';
import { useAltoContraste } from '@/lib/contraste';
import { useMovimentoReduzido } from '@/lib/movimento';
import { useApp } from '@/stores/app.store';
import { RESPIRO_DO_CARTAO, espacoDoRotulo } from '../medidas';

/** Quanto o cartão encolhe com o dedo em cima. */
const RECUO = 0.982;

export interface CartaoDeFalaProps {
  readonly cartao: Cartao;
  readonly aoTocar: (cartao: Cartao) => void;
  /** O tamanho do cartão, em dp. Só decide a letra: quem dá o tamanho é a grade. */
  readonly largura: number;
  readonly altura: number;
  /**
   * Rótulo ao lado do desenho, para o cartão largo e baixo do celular deitado.
   * Embaixo, ele tomaria quase toda a altura e o desenho sumiria. A largura
   * mínima está em `medidas.ts`: em 3 colunas, o desenho cede.
   */
  readonly rotuloAoLado?: boolean;
  /** Logo depois do toque. Ver `destaque.ts`. */
  readonly destacado?: boolean;
}

function CartaoDeFalaBase({
  cartao,
  aoTocar,
  largura,
  altura,
  rotuloAoLado = false,
  destacado = false,
}: CartaoDeFalaProps) {
  const altoContraste = useAltoContraste();
  const vozAoTocar = useApp((estado) => estado.ajustes.vozAoTocar);
  const personagem = useApp((estado) => estado.ajustes.personagem);
  const tamanhoDoTexto = useApp((estado) => estado.ajustes.tamanhoDoTexto);
  const { fontScale } = useWindowDimensions();
  const espessura = altoContraste ? borda.cartaoGrande : borda.cartao;
  // A letra ampliada do sistema entra na conta aqui, e não no `Text`: assim ela
  // cresce até onde a palavra cabe, em vez de empurrar o desenho para fora.
  // A letra reduzida do sistema não vale: o rótulo não desce dos 22 px do PRD.
  const letra = letraDoRotulo(
    cartao.rotulo,
    letras[tamanhoDoTexto] * Math.max(1, fontScale),
    espacoDoRotulo({ width: largura, height: altura }, espessura, rotuloAoLado),
  );
  // O que a borda cresce sai do respiro: assim o destaque não empurra o conteúdo.
  const anel = destacado ? borda.anelDoCartao : 0;
  const semMovimento = useMovimentoReduzido();
  const escala = useSharedValue(1);

  const estiloAnimado = useAnimatedStyle(() => ({ transform: [{ scale: escala.value }] }));

  const aoPressionar = useCallback(() => {
    if (semMovimento) return;
    escala.value = withTiming(RECUO, { duration: duracao.toque });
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
          borderWidth: espessura + anel,
          borderBottomWidth: espessura + anel + relevo.cartao,
          padding: RESPIRO_DO_CARTAO - anel,
          borderColor: coresDaCategoria(cartao.categoria, altoContraste).forte,
          backgroundColor: destacado
            ? estiloDaCategoria(cartao.categoria).suave
            : superficie.cartao,
        }}
        className={`items-center overflow-hidden ${
          rotuloAoLado ? 'flex-row' : 'justify-end'
        }`}
        accessibilityRole="button"
        accessibilityLabel={cartao.rotulo}
        accessibilityHint={vozAoTocar ? 'Toque para falar' : 'Toque para pôr na frase'}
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
            personagem={personagem}
          />
        </View>

        <Texto
          tom="rotulo"
          cor={altoContraste ? 'contraste' : 'padrao'}
          numberOfLines={LINHAS_DO_ROTULO}
          allowFontScaling={false}
          // Segurança para a palavra que nem na menor letra cabe.
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          style={{
            fontSize: letra.tamanho,
            lineHeight: letra.entrelinha,
            // O til e o agudo da primeira linha passam do alto dela. Sem esta folga, o
            // sistema os corta; com a margem negativa, ela não empurra o desenho.
            paddingTop: letra.acento,
            marginTop: -letra.acento,
          }}
          className={rotuloAoLado ? 'min-w-[80px] flex-1' : 'pb-1'}
        >
          {cartao.rotulo}
        </Texto>
      </Pressable>
    </Animated.View>
  );
}

export const CartaoDeFala = memo(CartaoDeFalaBase);
