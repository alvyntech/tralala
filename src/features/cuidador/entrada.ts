/**
 * Do cadeado até a área do cuidador (PRD v7, RF01 e RF06).
 *
 * O cadeado fica ao lado das pranchas, e a criança encosta nele sem querer. Por isso pedir
 * para entrar não mexe na frase nem corta a voz: limpar tudo é uma ação separada, e
 * a barreira não faz som que dispute com a fala. Só quem entra de fato limpa.
 */

import { limparFrase } from '@/features/prancha/useToqueNoCartao';
import { usePorta } from '@/stores/porta.store';

export function pedirParaEntrar(): void {
  usePorta.getState().avisar('pediu-para-entrar');
}

/** O adulto respondeu à barreira. `false` se a resposta não vale mais. */
export function entrar(): boolean {
  const { porta, avisar } = usePorta.getState();
  // Conferir o PIN demora um instante. Dois toques, ou uma resposta depois do
  // Voltar, não podem abrir a área.
  if (porta !== 'perguntando') return false;
  // O adulto pode mudar os cartões que estão na frase, e a voz não o acompanha.
  limparFrase();
  avisar('respondeu-a-barreira');
  return true;
}
