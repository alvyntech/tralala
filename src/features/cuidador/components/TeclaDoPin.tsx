/** Uma tecla do PIN, a mesma na entrada e nos ajustes. */

import { Pressable } from 'react-native';

import { Icone, Texto } from '@/design-system/components';

/** A tecla que apaga o último dígito. */
export const APAGAR = 'apagar';

/** O teclado, de três em três. O vazio guarda o lugar à esquerda do zero. */
export const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', APAGAR] as const;

export interface TeclaDoPinProps {
  readonly tecla: string;
  readonly onPress: () => void;
  /** Mais baixa, para o celular deitado. Nunca menos de 48 dp. */
  readonly baixa?: boolean;
}

export function TeclaDoPin({ tecla, onPress, baixa = false }: TeclaDoPinProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={tecla === APAGAR ? 'Apagar' : tecla}
      className={`w-[30%] items-center justify-center rounded-controle border-2 border-linha bg-papel active:bg-acao-suave ${
        baixa ? 'min-h-toque' : 'min-h-16'
      }`}
    >
      {tecla === APAGAR ? (
        <Icone nome="apagar" tamanho={28} />
      ) : (
        <Texto maxFontSizeMultiplier={1.5} className="text-2xl font-extrabold">
          {tecla}
        </Texto>
      )}
    </Pressable>
  );
}
