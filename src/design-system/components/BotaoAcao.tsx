/**
 * Botão do modo cuidador.
 *
 * Envolve o Button do gluestack para fixar duas coisas que não podem variar
 * por tela: altura mínima de 48 dp (§8) e o vocabulário de intenções do app —
 * `principal`, `secundario`, `contorno`, `fantasma`, `perigo`. Nenhuma tela
 * escolhe cor de botão; escolhe intenção.
 */

import type { ReactNode } from 'react';
import { Button, ButtonSpinner, ButtonText } from '@ui/button';
import { tva } from '@gluestack-ui/utils/nativewind-utils';

export type IntencaoDoBotao =
  | 'principal'
  | 'secundario'
  | 'contorno'
  | 'fantasma'
  | 'perigo';

const VARIANTE: Record<IntencaoDoBotao, 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive'> = {
  principal: 'default',
  secundario: 'secondary',
  contorno: 'outline',
  fantasma: 'ghost',
  perigo: 'destructive',
};

const estiloDoBotao = tva({
  base: 'min-h-toque rounded-controle px-4',
  variants: {
    largura: {
      auto: 'self-start',
      cheia: 'w-full',
    },
  },
  defaultVariants: { largura: 'auto' },
});

export interface BotaoAcaoProps {
  readonly children: ReactNode;
  readonly onPress?: () => void;
  readonly intencao?: IntencaoDoBotao;
  readonly largura?: 'auto' | 'cheia';
  readonly desabilitado?: boolean;
  readonly carregando?: boolean;
  readonly className?: string;
  /** Descrição para leitor de tela quando o texto do botão não basta. */
  readonly rotuloAcessivel?: string;
}

export function BotaoAcao({
  children,
  onPress,
  intencao = 'contorno',
  largura = 'auto',
  desabilitado = false,
  carregando = false,
  className,
  rotuloAcessivel,
}: BotaoAcaoProps) {
  return (
    <Button
      variant={VARIANTE[intencao]}
      onPress={onPress}
      isDisabled={desabilitado || carregando}
      accessibilityLabel={rotuloAcessivel}
      className={estiloDoBotao({ largura, class: className })}
    >
      {carregando ? <ButtonSpinner /> : null}
      <ButtonText className="font-nunito text-base font-bold">{children}</ButtonText>
    </Button>
  );
}
