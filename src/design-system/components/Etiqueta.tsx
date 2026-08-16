/**
 * Etiqueta curta de estado: "livre", "faltam 2 dias", "plano completo".
 *
 * Sempre acompanhada de texto, nunca só de cor — daltonismo é comum entre os
 * cuidadores tanto quanto entre qualquer outro público.
 */

import { View } from 'react-native';
import { tva } from '@gluestack-ui/utils/nativewind-utils';
import type { VariantProps } from '@gluestack-ui/utils/nativewind-utils';

import { Texto } from './Texto';

const estiloDaEtiqueta = tva({
  base: 'self-start rounded-full px-3 py-1',
  variants: {
    intencao: {
      neutra: 'bg-muted',
      sucesso: 'bg-sucesso-suave',
      atencao: 'bg-atencao-suave',
      perigo: 'bg-perigo-suave',
      informacao: 'bg-nucleo-suave',
    },
  },
  defaultVariants: { intencao: 'neutra' },
});

const COR_DO_TEXTO = {
  neutra: 'tenue',
  sucesso: 'sucesso',
  atencao: 'atencao',
  perigo: 'perigo',
  informacao: 'padrao',
} as const;

export type EtiquetaProps = VariantProps<typeof estiloDaEtiqueta> & {
  readonly children: string;
  readonly className?: string;
};

export function Etiqueta({ children, intencao = 'neutra', className }: EtiquetaProps) {
  const chave = (intencao ?? 'neutra') as keyof typeof COR_DO_TEXTO;

  return (
    <View className={estiloDaEtiqueta({ intencao, class: className })}>
      <Texto tom="legenda" cor={COR_DO_TEXTO[chave]} className="font-bold">
        {children}
      </Texto>
    </View>
  );
}
