/**
 * Superfícies do painel do cuidador: bloco branco sobre papel, com borda de
 * 1 px. Sem sombra — sombra em cima de sombra vira ruído numa tela cheia de
 * resumo, e o app já usa a borda como sinal de categoria.
 */

import type { ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';
import { tva } from '@gluestack-ui/utils/nativewind-utils';
import type { VariantProps } from '@gluestack-ui/utils/nativewind-utils';

const estiloDaSuperficie = tva({
  base: 'rounded-painel border border-linha bg-card',
  variants: {
    preenchimento: {
      /** Com `''`, o `tva` usaria o padrão. */
      nenhum: 'p-0',
      apertado: 'p-3',
      normal: 'p-4',
      folgado: 'p-5',
    },
    destaque: {
      /** Bloco de resumo — o texto que o cuidador vai copiar e mandar. */
      resumo: 'border-2 border-linha-fraca bg-muted',
      atencao: 'border-2 border-atencao/30 bg-atencao-suave',
      sucesso: 'border-2 border-sucesso/25 bg-sucesso-suave',
      perigo: 'border-2 border-perigo/25 bg-perigo-suave',
    },
  },
  defaultVariants: {
    preenchimento: 'normal',
  },
});

export type SuperficieProps = ViewProps &
  VariantProps<typeof estiloDaSuperficie> & { children?: ReactNode };

export function Superficie({
  className,
  preenchimento,
  destaque,
  ...props
}: SuperficieProps) {
  return (
    <View
      className={estiloDaSuperficie({ preenchimento, destaque, class: className })}
      {...props}
    />
  );
}
