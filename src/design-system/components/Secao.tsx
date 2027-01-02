/**
 * Bloco de seção do painel do cuidador: título curto, uma linha de explicação
 * opcional, e o conteúdo.
 *
 * O painel inteiro é feito de Seções empilhadas. É o que mantém o ritmo
 * vertical igual em todas as telas sem cada uma repetir margens.
 */

import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Texto } from './Texto';

export interface SecaoProps {
  readonly titulo: string;
  readonly descricao?: string;
  readonly acessorio?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}

export function Secao({ titulo, descricao, acessorio, children, className }: SecaoProps) {
  return (
    <View className={className}>
      <View className={`flex-row items-center justify-between gap-3 ${descricao ? 'mb-1' : 'mb-3'}`}>
        <Texto tom="secao" accessibilityRole="header" className="shrink">
          {titulo}
        </Texto>
        {acessorio}
      </View>
      {descricao ? (
        <Texto tom="apoio" className="mb-3">
          {descricao}
        </Texto>
      ) : null}
      {children}
    </View>
  );
}
