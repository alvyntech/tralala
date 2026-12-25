/**
 * A grade que vale agora neste aparelho.
 *
 * Um lugar só, porque a tela da criança e o aviso ao cuidador precisam da mesma
 * conta: dizer "página 2" com outra grade em mente mandaria o adulto procurar o
 * cartão onde ele não está.
 */

import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import { resolverGrade, type Grade } from '@/domain/grade';
import { useApp } from '@/stores/app.store';

export function useGradeAtual(): Grade {
  const { width, height } = useWindowDimensions();
  const preferencia = useApp((estado) => estado.ajustes.grade);

  return useMemo(
    () => resolverGrade(preferencia, width, width > height),
    [preferencia, width, height],
  );
}
