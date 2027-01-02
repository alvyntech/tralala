/**
 * Um recado ao adulto dentro do painel: o que aconteceu, o que fazer e, às vezes, os
 * botões para fazer. Título sempre presente, porque é o que se lê com pressa.
 */

import type { ReactNode } from 'react';
import { View } from 'react-native';

import { acao, estado } from '../tokens';
import { Icone } from './Icone';
import { Superficie } from './Superficie';
import { Texto } from './Texto';

export interface AvisoProps {
  readonly titulo: string;
  readonly intencao?: 'resumo' | 'atencao';
  readonly texto?: string;
  /** Mais conteúdo, abaixo do texto. */
  readonly children?: ReactNode;
  /** Os botões, que quebram a linha quando não cabem lado a lado. */
  readonly acoes?: ReactNode;
}

export function Aviso({ titulo, intencao = 'resumo', texto, children, acoes }: AvisoProps) {
  return (
    <Superficie destaque={intencao}>
      <View className="flex-row gap-3">
        <Icone nome="info" cor={intencao === 'atencao' ? estado.atencao : acao.forte} />
        <Texto tom="corpo" className="flex-1 font-extrabold">
          {titulo}
        </Texto>
      </View>
      {texto ? (
        <Texto tom="apoio" className="mt-1">
          {texto}
        </Texto>
      ) : null}
      {children}
      {acoes ? <View className="mt-3 flex-row flex-wrap gap-2">{acoes}</View> : null}
    </Superficie>
  );
}
