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

import { acao, superficie } from '../tokens';
import { Icone, type NomeDoIcone } from './Icone';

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
  base: 'min-h-toque min-w-toque px-4',
  variants: {
    largura: {
      auto: 'self-start',
      cheia: 'min-h-toque-confortavel w-full',
    },
    intencao: {
      principal: '',
      secundario: '',
      contorno: 'border-2 border-linha bg-card',
      fantasma: '',
      perigo: '',
    },
  },
  defaultVariants: { largura: 'auto' },
});

/** O SVG não herda a cor do texto: aqui ela repete a do `ButtonText` de cada variante. */
const COR_DO_ICONE: Record<IntencaoDoBotao, string> = {
  principal: acao.sobreForte,
  secundario: superficie.tinta,
  contorno: acao.forte,
  fantasma: acao.forte,
  perigo: acao.sobreForte,
};

export interface BotaoAcaoProps {
  readonly children: ReactNode;
  readonly onPress?: () => void;
  readonly intencao?: IntencaoDoBotao;
  /** Antes do texto, e nunca no lugar dele. */
  readonly icone?: NomeDoIcone;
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
  icone,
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
      className={estiloDoBotao({ largura, intencao, class: className })}
    >
      {carregando ? (
        <ButtonSpinner />
      ) : icone ? (
        <Icone nome={icone} tamanho={22} cor={COR_DO_ICONE[intencao]} />
      ) : null}
      {/* `shrink`: com a letra ampliada, o texto quebra a linha em vez de sair do botão. */}
      <ButtonText
        className={`shrink text-center font-nunito text-base font-extrabold ${
          intencao === 'fantasma' ? 'text-acao' : ''
        }`}
      >
        {children}
      </ButtonText>
    </Button>
  );
}
