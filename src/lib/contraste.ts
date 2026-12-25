/** Se o cuidador pediu alto contraste. Vale para a prancha, não para o painel. */

import { useApp } from '@/stores/app.store';

export function useAltoContraste(): boolean {
  return useApp((estado) => estado.ajustes.altoContraste);
}
