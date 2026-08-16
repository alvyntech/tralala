/**
 * A grade.
 *
 * Duas regras do §8 mandam neste arquivo:
 * - "Posição estável: um cartão nunca muda de lugar sozinho." A ordem vem do
 *   banco e não é reordenada aqui, em hipótese alguma.
 * - "Área de toque mínima 48×48 dp, com espaçamento entre cartões." O
 *   espaçamento é fixo em 8; quem encolhe é o cartão, nunca o respiro.
 *
 * A entrada em cascata dura no máximo 140 ms no total e só acontece ao trocar
 * de prancha — o suficiente para o olho perceber que a tela mudou, curto o
 * bastante para a criança não esperar por nada.
 */

import { memo } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { duracao } from '@/design-system/tokens';
import type { Cartao } from '@/domain/tipos';
import type { Grade } from '@/domain/grade';
import { useMovimentoReduzido } from '@/lib/movimento';
import { CartaoDeFala } from './CartaoDeFala';

export interface GradeDeCartoesProps {
  readonly cartoes: readonly Cartao[];
  readonly grade: Grade;
  readonly acessoDoCartao: (cartao: Cartao) => boolean;
  readonly aoTocar: (cartao: Cartao, liberado: boolean) => void;
  /** Muda quando a prancha troca, para a cascata reiniciar. */
  readonly chaveDaPrancha: string;
}

/** Quebra a lista em linhas do tamanho da grade. */
function emLinhas<T>(itens: readonly T[], colunas: number): T[][] {
  const linhas: T[][] = [];
  for (let i = 0; i < itens.length; i += colunas) {
    linhas.push(itens.slice(i, i + colunas));
  }
  return linhas;
}

function GradeDeCartoesBase({
  cartoes,
  grade,
  acessoDoCartao,
  aoTocar,
  chaveDaPrancha,
}: GradeDeCartoesProps) {
  const semMovimento = useMovimentoReduzido();
  const linhas = emLinhas(cartoes, grade.colunas);
  const rotuloCompacto = grade.colunas >= 3;

  return (
    <View className="flex-1 gap-2 p-2">
      {linhas.map((linha, indiceDaLinha) => (
        <View key={`${chaveDaPrancha}-${indiceDaLinha}`} className="flex-1 flex-row gap-2">
          {linha.map((cartao, indiceNaLinha) => {
            const posicao = indiceDaLinha * grade.colunas + indiceNaLinha;
            return (
              <Animated.View
                key={cartao.id}
                style={{ flex: 1 }}
                entering={
                  semMovimento
                    ? undefined
                    : FadeIn.duration(duracao.entrada).delay(Math.min(posicao * 18, 140))
                }
              >
                <CartaoDeFala
                  cartao={cartao}
                  liberado={acessoDoCartao(cartao)}
                  aoTocar={aoTocar}
                  rotuloCompacto={rotuloCompacto}
                />
              </Animated.View>
            );
          })}

          {/* Preenche a linha incompleta para os cartões não esticarem. */}
          {linha.length < grade.colunas
            ? Array.from({ length: grade.colunas - linha.length }, (_, i) => (
                <View key={`vazio-${i}`} className="flex-1" />
              ))
            : null}
        </View>
      ))}
    </View>
  );
}

export const GradeDeCartoes = memo(GradeDeCartoesBase);
