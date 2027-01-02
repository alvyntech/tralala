/**
 * A grade.
 *
 * Duas regras do §8 mandam neste arquivo:
 * - "Posição estável: um cartão nunca muda de lugar sozinho." O lugar vem do
 *   banco. Espaço vazio é desenhado vazio, nunca preenchido pelo cartão seguinte.
 * - Cartão de pelo menos 2 × 2 cm, com espaço entre eles (PRD v7 §5). O
 *   espaçamento é fixo em 8; quem encolhe é o cartão, nunca o respiro.
 *
 * A entrada em cascata dura no máximo 140 ms no total e só acontece ao trocar
 * de prancha — o suficiente para o olho perceber que a tela mudou, curto o
 * bastante para a criança não esperar por nada. Virar a página troca os cartões
 * na hora, sem cascata.
 */

import { memo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { duracao, espaco } from '@/design-system/tokens';
import type { Cartao } from '@/domain/tipos';
import type { Grade, PaginaDaPrancha, Tela } from '@/domain/grade';
import { useMovimentoReduzido } from '@/lib/movimento';
import { useToqueComDestaque } from '../useToqueComDestaque';
import { CartaoDeFala } from './CartaoDeFala';

export interface GradeDeCartoesProps {
  readonly pagina: PaginaDaPrancha;
  readonly grade: Grade;
  readonly aoTocar: (cartao: Cartao) => void;
  /** Muda quando a prancha troca, para a cascata reiniciar. */
  readonly chaveDaPrancha: string;
  /** Falso ao virar a página. */
  readonly comEntrada: boolean;
  /** Pouca altura: o cartão põe o rótulo ao lado do desenho. */
  readonly telaBaixa: boolean;
}

function GradeDeCartoesBase({
  pagina,
  grade,
  aoTocar,
  chaveDaPrancha,
  comEntrada,
  telaBaixa,
}: GradeDeCartoesProps) {
  const semMovimento = useMovimentoReduzido();
  const { destacadoId, tocar } = useToqueComDestaque(aoTocar);
  const janela = useWindowDimensions();
  const [medida, setMedida] = useState<Tela | null>(null);
  // Até a primeira medida, a janela serve de estimativa. Só a letra depende disto.
  const area = medida ?? janela;
  const largura = (area.width - espaco.sm * (grade.colunas + 1)) / grade.colunas;
  const altura = (area.height - espaco.sm * (grade.linhas + 1)) / grade.linhas;

  return (
    <View
      className="flex-1 gap-2 p-2"
      onLayout={({ nativeEvent: { layout } }) =>
        setMedida({ width: layout.width, height: layout.height })
      }
    >
      {/* Todas as linhas e colunas, mesmo sem cartão: numa página com um cartão
          só, ele tem o tamanho e o lugar que teria em qualquer outra. */}
      {Array.from({ length: grade.linhas }, (_, linha) => (
        <View key={`${chaveDaPrancha}-${linha}`} className="flex-1 flex-row gap-2">
          {Array.from({ length: grade.colunas }, (_, coluna) => {
            const posicao = linha * grade.colunas + coluna;
            const cartao = pagina[posicao];
            if (!cartao) return <View key={`vazio-${coluna}`} className="flex-1" />;

            return (
              <Animated.View
                key={cartao.id}
                style={{ flex: 1 }}
                entering={
                  semMovimento || !comEntrada
                    ? undefined
                    : FadeIn.duration(duracao.entrada).delay(Math.min(posicao * 18, 140))
                }
              >
                <CartaoDeFala
                  cartao={cartao}
                  aoTocar={tocar}
                  largura={largura}
                  altura={altura}
                  rotuloAoLado={telaBaixa}
                  destacado={cartao.id === destacadoId}
                />
              </Animated.View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export const GradeDeCartoes = memo(GradeDeCartoesBase);
