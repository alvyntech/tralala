/** Como a tela da prancha se arruma na janela de agora. A regra está em `medidas.ts`. */

import { useWindowDimensions } from 'react-native';

import { arranjoDaTela, type ArranjoDaTela } from './medidas';

export function useArranjoDaTela(): ArranjoDaTela {
  return arranjoDaTela(useWindowDimensions());
}
