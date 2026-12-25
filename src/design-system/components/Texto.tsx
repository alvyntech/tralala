/**
 * Tipografia do Tralalá.
 *
 * Uma escala pequena de propósito: o app tem duas vozes só — a do cartão, que a
 * criança "lê" por forma, e a do painel do cuidador, que precisa ser lida às 22h
 * de um dia difícil. Toda combinação aqui passa em contraste AA (§8).
 */

import { forwardRef } from 'react';
import { Text as TextoRN, type TextProps } from 'react-native';
import { tva } from '@gluestack-ui/utils/nativewind-utils';
import type { VariantProps } from '@gluestack-ui/utils/nativewind-utils';

const estiloDoTexto = tva({
  base: 'text-tinta',
  variants: {
    tom: {
      /** Rótulo do cartão: caixa alta, bold, nunca abaixo de 22 px (IL6). */
      rotulo: 'font-extrabold uppercase tracking-wide text-center',
      /** Título de tela. */
      titulo: 'text-2xl font-bold',
      /** Título de seção do painel. */
      secao: 'text-xs font-bold uppercase tracking-widest text-tinta-fraca',
      /** Texto corrido. */
      corpo: 'text-base leading-6',
      /** Texto de apoio, explicação, dica. */
      apoio: 'text-sm leading-5 text-tinta-fraca',
      /** Número em destaque nos totais. */
      numero: 'text-2xl font-extrabold tabular-nums',
      /** Legenda mínima. */
      legenda: 'text-xs text-tinta-tenue',
    },
    cor: {
      padrao: '',
      fraca: 'text-tinta-fraca',
      tenue: 'text-tinta-tenue',
      sucesso: 'text-sucesso',
      atencao: 'text-atencao',
      perigo: 'text-perigo',
      inverso: 'text-white',
      /** Na prancha, com o alto contraste ligado. */
      contraste: 'text-tinta-contraste',
      fracaContraste: 'text-tinta-fraca-contraste',
    },
    centralizado: {
      true: 'text-center',
    },
  },
  defaultVariants: {
    tom: 'corpo',
    cor: 'padrao',
  },
});

export type TextoProps = TextProps & VariantProps<typeof estiloDoTexto>;

export const Texto = forwardRef<TextoRN, TextoProps>(function Texto(
  { className, tom, cor, centralizado, ...props },
  ref,
) {
  return (
    <TextoRN
      ref={ref}
      className={estiloDoTexto({ tom, cor, centralizado, class: className })}
      {...props}
    />
  );
});
