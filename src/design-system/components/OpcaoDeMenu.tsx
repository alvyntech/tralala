/**
 * Uma opção do menu do cuidador: ícone, nome e uma explicação curta, num cartão
 * grande. O adulto entra com pressa e uma mão só, então o cartão inteiro é o alvo.
 */

import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { acao, superficie } from '../tokens';
import { Icone, type NomeDoIcone } from './Icone';
import { Texto } from './Texto';

export interface OpcaoDeMenuProps {
  readonly titulo: string;
  readonly apoio: string;
  readonly icone: NomeDoIcone;
  /** No lugar do ícone, um desenho que mostra a escolha atual. */
  readonly amostra?: ReactNode;
  readonly onPress: () => void;
}

export function OpcaoDeMenu({ titulo, apoio, icone, amostra, onPress }: OpcaoDeMenuProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${titulo}. ${apoio}`}
      className={`min-h-[76px] flex-1 flex-row items-center gap-3 rounded-controle border-2 px-3 py-3 ${
        amostra
          ? 'border-acao/25 bg-acao-suave active:bg-card'
          : 'border-linha bg-card active:bg-acao-suave'
      }`}
    >
      {amostra ? (
        <View className="h-16 w-16">{amostra}</View>
      ) : (
        <View className="h-12 w-12 items-center justify-center rounded-campo bg-acao-suave">
          <Icone nome={icone} cor={acao.forte} />
        </View>
      )}
      <View className="flex-1">
        <Texto tom="corpo" className="font-extrabold">
          {titulo}
        </Texto>
        <Texto tom="apoio">{apoio}</Texto>
      </View>
      <Icone nome="direita" tamanho={19} cor={superficie.tintaFraca} />
    </Pressable>
  );
}
