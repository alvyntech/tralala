/**
 * A tira de frase — RF03 e RF04.
 *
 * "EU" + "QUERO" + "ÁGUA". O ▶ fala a frase inteira, o ⌫ apaga o último e o
 * toque longo no ⌫ limpa tudo.
 *
 * Toque longo aqui não fere a regra do §8 ("nenhum gesto complexo para função
 * essencial no modo criança"): limpar a tira inteira não é função essencial —
 * apagar um a um chega no mesmo lugar, e é o caminho que a criança usa.
 */

import { memo, useCallback } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import { estiloDaCategoria } from '@/design-system/categorias';
import { Texto } from '@/design-system/components';
import { duracao, raio, superficie, toque } from '@/design-system/tokens';
import { Ilustracao } from '@/features/ilustracoes/Ilustracao';
import { useMovimentoReduzido } from '@/lib/movimento';
import { useFrase } from '@/stores/frase.store';

export interface TiraDeFraseProps {
  readonly aoFalarFrase: () => void;
}

function Controle({
  simbolo,
  rotulo,
  onPress,
  onLongPress,
  destaque = false,
  desabilitado = false,
}: {
  simbolo: string;
  rotulo: string;
  onPress: () => void;
  onLongPress?: () => void;
  destaque?: boolean;
  desabilitado?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={desabilitado}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      className={`h-toque-confortavel w-toque-confortavel items-center justify-center rounded-controle ${
        destaque ? 'bg-nucleo' : 'bg-muted'
      } ${desabilitado ? 'opacity-35' : ''}`}
    >
      {({ pressed }) => (
        <Texto
          className={`text-2xl ${destaque ? 'text-white' : 'text-tinta'} ${pressed ? 'opacity-60' : ''}`}
        >
          {simbolo}
        </Texto>
      )}
    </Pressable>
  );
}

function TiraDeFraseBase({ aoFalarFrase }: TiraDeFraseProps) {
  const cartoes = useFrase((estado) => estado.cartoes);
  const apagarUltimo = useFrase((estado) => estado.apagarUltimo);
  const limpar = useFrase((estado) => estado.limpar);
  const semMovimento = useMovimentoReduzido();

  const vazia = cartoes.length === 0;

  const aoApagar = useCallback(() => apagarUltimo(), [apagarUltimo]);
  const aoLimpar = useCallback(() => limpar(), [limpar]);

  return (
    <View className="flex-row items-stretch gap-2 border-b-2 border-linha bg-card p-2">
      <View className="flex-1 justify-center">
        {vazia ? (
          <Texto tom="apoio" cor="tenue" className="pl-2">
            Toque nos cartões para montar uma frase
          </Texto>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 items-center pr-2"
          >
            {cartoes.map((cartao, indice) => (
              <Animated.View
                key={`${cartao.id}-${indice}`}
                entering={semMovimento ? undefined : FadeIn.duration(duracao.entrada)}
                exiting={semMovimento ? undefined : FadeOut.duration(duracao.toque)}
                layout={semMovimento ? undefined : LinearTransition.duration(duracao.transicao)}
                // Componente animado recebe só `style` — ver CartaoDeFala.
                style={{
                  height: toque.confortavel,
                  width: 64,
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  backgroundColor: superficie.cartao,
                  borderRadius: raio.campo,
                  borderWidth: 3,
                  borderColor: estiloDaCategoria(cartao.categoria).forte,
                }}
              >
                <Ilustracao
                  arte={cartao.arte}
                  categoria={cartao.categoria}
                  rotulo={cartao.rotulo}
                  comCirculo={false}
                />
              </Animated.View>
            ))}
          </ScrollView>
        )}
      </View>

      <Controle
        simbolo="⌫"
        rotulo="Apagar o último cartão. Toque e segure para limpar a frase."
        onPress={aoApagar}
        onLongPress={aoLimpar}
        desabilitado={vazia}
      />
      <Controle
        simbolo="▶"
        rotulo="Falar a frase inteira"
        onPress={aoFalarFrase}
        destaque
        desabilitado={vazia}
      />
    </View>
  );
}

export const TiraDeFrase = memo(TiraDeFraseBase);
