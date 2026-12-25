/**
 * A grade que vale agora neste aparelho.
 *
 * Um lugar só, porque a tela da criança e o aviso ao cuidador precisam da mesma
 * conta: dizer "página 2" com outra grade em mente mandaria o adulto procurar o
 * cartão onde ele não está.
 */

import { useMemo, useSyncExternalStore } from 'react';
import { Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ladoMenor, resolverGrade, type Grade, type Tela } from '@/domain/grade';
import type { FormatoGrade } from '@/domain/tipos';
import { useApp } from '@/stores/app.store';
import { cartaoEmPe, formatosDoAparelho } from './medidas';

function aoMudarDeTela(avisar: () => void) {
  const assinatura = Dimensions.addEventListener('change', avisar);
  return () => assinatura.remove();
}

function lerLadoMenor(): number {
  // `screen`, não `window`: dividir a tela com outro app encolhe a janela, e a
  // prancha não pode mudar de colunas por causa disso.
  return ladoMenor(Dimensions.get('screen'));
}

/** O mesmo número com o aparelho em pé ou deitado. Só muda em tela dobrável. */
export function useLadoMenorDaTela(): number {
  return useSyncExternalStore(aoMudarDeTela, lerLadoMenor);
}

export function useGradeAtual(): Grade {
  const lado = useLadoMenorDaTela();
  const preferencia = useApp((estado) => estado.ajustes.grade);

  return useMemo(() => resolverGrade(preferencia, lado), [preferencia, lado]);
}

/** O tamanho que o cartão tem hoje na prancha, com o aparelho em pé. */
export function useTamanhoDoCartao(): Tela {
  const tela = useSyncExternalStore(aoMudarDeTela, () => Dimensions.get('screen'));
  return cartaoEmPe(useGradeAtual().formato, tela, useSafeAreaInsets());
}

/** Os formatos com cartão de pelo menos 2 cm neste aparelho. */
export function useFormatosDoAparelho(): FormatoGrade[] {
  const tela = useSyncExternalStore(aoMudarDeTela, () => Dimensions.get('screen'));
  return formatosDoAparelho(tela, useSafeAreaInsets());
}
