/** Se o cuidador pediu o visual discreto. Vale para a prancha, não para o painel. */

import { useApp } from '@/stores/app.store';

export function useVisualDiscreto(): boolean {
  return useApp((estado) => estado.ajustes.visualDiscreto);
}
