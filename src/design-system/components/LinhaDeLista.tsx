/**
 * Linha de lista tocável do painel do cuidador: título, apoio à esquerda,
 * acessório à direita.
 *
 * Altura mínima de 48 dp mesmo aqui — o cuidador também erra o alvo com a
 * criança no colo.
 */

import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { superficie } from '../tokens';
import { Texto } from './Texto';

export interface LinhaDeListaProps {
  readonly titulo: string;
  readonly apoio?: string;
  readonly inicio?: ReactNode;
  readonly fim?: ReactNode;
  readonly onPress?: () => void;
  readonly primeira?: boolean;
  /** Em linha que abre e fecha: diz ao leitor de tela em qual estado ela está. */
  readonly aberta?: boolean;
}

export function LinhaDeLista({
  titulo,
  apoio,
  inicio,
  fim,
  onPress,
  primeira = false,
  aberta,
}: LinhaDeListaProps) {
  const conteudo = (
    <View
      className={`min-h-toque flex-row items-center gap-3 px-4 py-3 ${
        primeira ? '' : 'border-t border-linha-fraca'
      }`}
    >
      {inicio}
      <View className="flex-1">
        <Texto tom="corpo" numberOfLines={2}>
          {titulo}
        </Texto>
        {apoio ? (
          <Texto tom="apoio" numberOfLines={2}>
            {apoio}
          </Texto>
        ) : null}
      </View>
      {fim}
    </View>
  );

  if (!onPress) return conteudo;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={apoio ? `${titulo}. ${apoio}` : titulo}
      accessibilityState={aberta === undefined ? undefined : { expanded: aberta }}
      android_ripple={{ color: superficie.linhaFraca }}
    >
      {({ pressed }) => (
        <View className={pressed ? 'bg-muted' : undefined}>{conteudo}</View>
      )}
    </Pressable>
  );
}
