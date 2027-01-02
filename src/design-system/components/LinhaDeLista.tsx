/**
 * Linha de lista tocável do painel do cuidador: título, apoio à esquerda,
 * acessório à direita.
 *
 * Altura mínima de 48 dp mesmo aqui — o cuidador também erra o alvo com a
 * criança no colo. Nada é cortado com reticências: com a letra do sistema
 * ampliada, a linha cresce.
 *
 * O acessório fica fora da área tocável. Dentro dela, o leitor de tela leria a linha
 * como um botão só, e o botão do acessório ficaria sem alcance.
 */

import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { superficie } from '../tokens';
import { Icone } from './Icone';
import { Texto } from './Texto';

export interface LinhaDeListaProps {
  readonly titulo: string;
  readonly apoio?: string;
  readonly inicio?: ReactNode;
  /** Sem ele, a linha tocável ganha a seta de "abre outra tela". */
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
  const abreEFecha = aberta !== undefined;
  const conteudo = (
    <View className="min-h-toque-confortavel flex-row items-center gap-3 px-4 py-3">
      {inicio}
      <View className="flex-1">
        <Texto tom="corpo" className="font-extrabold">
          {titulo}
        </Texto>
        {apoio ? <Texto tom="apoio">{apoio}</Texto> : null}
      </View>
      {onPress && (abreEFecha || !fim) ? (
        <Icone
          nome={abreEFecha ? (aberta ? 'cima' : 'baixo') : 'direita'}
          tamanho={19}
          cor={superficie.tintaFraca}
        />
      ) : null}
    </View>
  );

  return (
    <View
      className={`flex-row items-center ${primeira ? '' : 'border-t border-linha-fraca'}`}
    >
      {onPress ? (
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={apoio ? `${titulo}. ${apoio}` : titulo}
          accessibilityState={abreEFecha ? { expanded: aberta } : undefined}
          className="flex-1 active:bg-muted"
        >
          {conteudo}
        </Pressable>
      ) : (
        <View className="flex-1">{conteudo}</View>
      )}
      {fim ? <View className="pr-4">{fim}</View> : null}
    </View>
  );
}
