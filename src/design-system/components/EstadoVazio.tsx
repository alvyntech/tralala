/**
 * Estado vazio.
 *
 * Vazio no Tralalá quase nunca é erro — é "ainda não aconteceu". O texto diz o
 * que fazer para preencher, em vez de lamentar a falta.
 */

import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Texto } from './Texto';

export interface EstadoVazioProps {
  readonly titulo: string;
  readonly descricao?: string;
  readonly acao?: ReactNode;
}

export function EstadoVazio({ titulo, descricao, acao }: EstadoVazioProps) {
  return (
    <View className="items-center gap-2 rounded-painel border border-dashed border-linha px-5 py-8">
      <Texto tom="corpo" cor="fraca" centralizado className="font-extrabold">
        {titulo}
      </Texto>
      {descricao ? (
        <Texto tom="apoio" centralizado>
          {descricao}
        </Texto>
      ) : null}
      {acao ? <View className="mt-2">{acao}</View> : null}
    </View>
  );
}
