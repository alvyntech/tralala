/**
 * Preferência de movimento.
 *
 * O PRD §8 já proíbe animação longa; isto é a camada de baixo: se o sistema
 * pede "reduzir movimento", ou se o cuidador desligou nos ajustes, o app para
 * de animar de vez em vez de animar mais devagar.
 */

import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { useApp } from '@/stores/app.store';

/**
 * Só a preferência do sistema — o equivalente nativo do
 * `prefers-reduced-motion` do CSS.
 *
 * Existe separado porque a splash e os componentes de marca rodam antes do
 * banco abrir: eles não podem depender dos ajustes do cuidador.
 */
export function useMovimentoReduzidoDoSistema(): boolean {
  const [reduzido, setReduzido] = useState(false);

  useEffect(() => {
    let ativo = true;

    AccessibilityInfo.isReduceMotionEnabled().then((valor) => {
      if (ativo) setReduzido(valor);
    });

    const inscricao = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduzido);

    return () => {
      ativo = false;
      inscricao.remove();
    };
  }, []);

  return reduzido;
}

/** A preferência do sistema somada à escolha do cuidador nos ajustes. */
export function useMovimentoReduzido(): boolean {
  const doSistema = useMovimentoReduzidoDoSistema();
  const doCuidador = useApp((estado) => estado.ajustes.reduzirMovimento);

  return doSistema || doCuidador;
}
