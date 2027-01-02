/**
 * As opções do menu, em uma ou duas colunas. Com número ímpar, a última ocupa a linha
 * inteira.
 */

import { Children, type ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';

import { colunasDoMenu, emLinhas } from '../colunas';

export function GradeDeOpcoes({ children }: { readonly children: ReactNode }) {
  const { width, fontScale } = useWindowDimensions();
  const linhas = emLinhas(Children.toArray(children), colunasDoMenu(width, fontScale));

  return (
    <View className="gap-3">
      {linhas.map((linha, indice) => (
        <View key={indice} className="flex-row gap-3">
          {linha}
        </View>
      ))}
    </View>
  );
}
