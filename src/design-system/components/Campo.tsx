/**
 * Campo de texto rotulado.
 *
 * Rótulo sempre visível, nunca placeholder no lugar de rótulo: o cuidador
 * preenche isso com a criança no colo, e um campo que perde o rótulo ao
 * digitar obriga a apagar tudo para lembrar o que era.
 */

import { View } from 'react-native';
import { Input, InputField } from '@ui/input';

import { superficie } from '../tokens';
import { Texto } from './Texto';

export interface CampoProps {
  readonly rotulo: string;
  readonly valor: string;
  readonly aoMudar: (valor: string) => void;
  readonly dica?: string;
  readonly exemplo?: string;
  readonly autoFoco?: boolean;
  readonly maiusculas?: boolean;
  readonly maximoDeCaracteres?: number;
  readonly aoEnviar?: () => void;
  readonly className?: string;
}

export function Campo({
  rotulo,
  valor,
  aoMudar,
  dica,
  exemplo,
  autoFoco = false,
  maiusculas = false,
  maximoDeCaracteres,
  aoEnviar,
  className,
}: CampoProps) {
  return (
    <View className={className}>
      <Texto tom="secao" className="mb-2">
        {rotulo}
      </Texto>
      <Input className="min-h-toque rounded-campo border-2 border-linha bg-card px-1">
        <InputField
          value={valor}
          onChangeText={aoMudar}
          placeholder={exemplo}
          autoFocus={autoFoco}
          autoCapitalize={maiusculas ? 'characters' : 'sentences'}
          maxLength={maximoDeCaracteres}
          onSubmitEditing={aoEnviar}
          returnKeyType={aoEnviar ? 'done' : 'default'}
          className="font-nunito text-base text-tinta"
          placeholderTextColor={superficie.tintaTenue}
        />
      </Input>
      {dica ? (
        <Texto tom="apoio" className="mt-2">
          {dica}
        </Texto>
      ) : null}
    </View>
  );
}
