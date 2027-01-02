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

/**
 * Os tamanhos de rótulo do `global.css`. Sem esta lista, o tailwind-merge toma
 * `text-rotulo-p` por cor e descarta a cor da tinta: o texto sai preto.
 */
const TAMANHOS_DO_ROTULO = ['rotulo-p', 'rotulo', 'rotulo-g', 'rotulo-gg'];

const estiloDoTexto = tva(
  {
    base: 'font-nunito text-tinta',
    variants: {
      tom: {
        /** Rótulo do cartão: caixa alta, o peso maior da fonte. Mudou aqui, mude `domain/rotulo.ts`. */
        rotulo: 'font-black uppercase text-center',
        /** Título de tela. */
        titulo: 'text-2xl font-black',
        /** Título de seção do painel. */
        secao: 'text-lg font-black leading-6',
        /** Nome de um campo ou de um grupo de opções, dentro da seção. */
        campo: 'text-base font-extrabold leading-6',
        /** Texto corrido. */
        corpo: 'text-base leading-6',
        /** Texto de apoio, explicação, dica. */
        apoio: 'text-sm leading-5 text-tinta-fraca',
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
  },
  { twMergeConfig: { classGroups: { 'font-size': [{ text: TAMANHOS_DO_ROTULO }] } } },
);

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
