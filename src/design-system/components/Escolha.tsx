/**
 * Uma opção de um grupo em que só uma vale. Quem usa põe o grupo num `View` com
 * `accessibilityRole="radiogroup"`.
 *
 * A escolhida muda de fundo, de borda e ganha a marca: a cor nunca diz isso sozinha.
 */

import { Pressable, View } from 'react-native';

import { acao } from '../tokens';
import { Icone } from './Icone';
import { Texto } from './Texto';

export interface EscolhaProps {
  readonly titulo: string;
  readonly descricao?: string;
  readonly escolhida: boolean;
  readonly onPress: () => void;
  /** Quando o título sozinho não diz do que é a escolha. */
  readonly rotuloAcessivel?: string;
  readonly className?: string;
}

export function Escolha({
  titulo,
  descricao,
  escolhida,
  onPress,
  rotuloAcessivel,
  className = '',
}: EscolhaProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: escolhida }}
      accessibilityLabel={rotuloAcessivel ?? (descricao ? `${titulo}. ${descricao}` : titulo)}
      className={`min-h-toque flex-row items-center gap-3 rounded-controle border-2 px-3 py-2.5 ${
        escolhida ? 'border-acao bg-acao-suave' : 'border-linha bg-card'
      } ${className}`}
    >
      <View
        className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
          escolhida ? 'border-acao bg-acao' : 'border-tinta-tenue'
        }`}
      >
        {escolhida ? <Icone nome="certo" tamanho={16} cor={acao.sobreForte} /> : null}
      </View>
      <View className="shrink">
        <Texto tom="corpo" className="font-extrabold">
          {titulo}
        </Texto>
        {descricao ? <Texto tom="apoio">{descricao}</Texto> : null}
      </View>
    </Pressable>
  );
}
