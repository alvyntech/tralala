/**
 * A entrada da área do adulto: um cadeado, com a menor ênfase da tela. Existe para o
 * adulto, não para a criança.
 *
 * Quando um cartão fica mudo, o botão ganha um ponto parado. É só um recado para o
 * adulto: a criança não vê alerta nem texto de erro, e a orientação fica no painel.
 */

import { memo } from 'react';
import { Pressable, View } from 'react-native';

import { Icone, Texto } from '@/design-system/components';
import { contraste, superficie } from '@/design-system/tokens';
import { useAltoContraste } from '@/lib/contraste';
import { useSom } from '@/stores/som.store';

export interface BotaoDoCuidadorProps {
  readonly aoAbrir: () => void;
  /** Escreve "Cuidador" ao lado do cadeado. */
  readonly comNome?: boolean;
}

function BotaoDoCuidadorBase({ aoAbrir, comNome = false }: BotaoDoCuidadorProps) {
  const algumCartaoMudo = useSom((estado) => estado.cartaoMudo !== null);
  const altoContraste = useAltoContraste();

  return (
    <Pressable
      onPress={aoAbrir}
      accessibilityRole="button"
      accessibilityLabel={
        algumCartaoMudo
          ? 'Modo cuidador. Um cartão não falou. Entre para conferir o som.'
          : 'Modo cuidador'
      }
      className={`min-h-toque min-w-toque flex-row items-center justify-center gap-2 rounded-full border-2 bg-card ${
        comNome ? 'px-4' : ''
      } ${altoContraste ? 'border-linha-contraste' : 'border-linha'}`}
    >
      <Icone
        nome="cadeado"
        tamanho={20}
        cor={(altoContraste ? contraste : superficie).tintaFraca}
      />
      {comNome ? (
        <Texto
          cor={altoContraste ? 'fracaContraste' : 'fraca'}
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          className="font-extrabold"
        >
          Cuidador
        </Texto>
      ) : null}
      {algumCartaoMudo ? (
        <View className="absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full border-2 border-card bg-atencao" />
      ) : null}
    </Pressable>
  );
}

export const BotaoDoCuidador = memo(BotaoDoCuidadorBase);
