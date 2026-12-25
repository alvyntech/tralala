/** O cartão que mostra o efeito dos ajustes sensoriais. */

import { DEFINICAO_POR_CONCEITO } from '@/domain/catalogo';
import type { Cartao } from '@/domain/tipos';

/**
 * Um cartão original de uma palavra curta. Com duas palavras, o cartão baixo do
 * celular pequeno já está no limite, e mudar o tamanho do texto não faria nada.
 */
export const AMOSTRA: Cartao = {
  id: 'amostra',
  conceito: 'mais',
  rotulo: DEFINICAO_POR_CONCEITO.get('mais')?.rotulo ?? 'MAIS',
  categoria: 'nucleo',
  arte: { tipo: 'ilustracao', conceito: 'mais' },
  voz: { tipo: 'sintetizada' },
  posicao: 0,
  oculto: false,
  basico: false,
  personalizado: false,
};
