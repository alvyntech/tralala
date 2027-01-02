/** Como a tela da prancha se arruma na janela de agora. A regra está em `medidas.ts`. */

import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { arranjoDaTela, type ArranjoDaTela } from './medidas';
import { useGradeAtual } from './useGradeAtual';

export function useArranjoDaTela(): ArranjoDaTela {
  return arranjoDaTela(useWindowDimensions(), useSafeAreaInsets(), useGradeAtual().formato);
}
