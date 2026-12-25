/** O que tocar quando o adulto quer conferir o som. */

import { DEFINICAO_POR_CONCEITO } from '@/domain/catalogo';
import { soTemAVozDoAparelho, type CartaoFalado } from '@/domain/voz';

/** Um cartão original: o áudio dele vem no app e soa como a prancha. */
export const CARTAO_DE_TESTE: CartaoFalado = {
  conceito: 'fome',
  rotulo: DEFINICAO_POR_CONCEITO.get('fome')?.rotulo ?? 'ESTOU COM FOME',
  personalizado: false,
  voz: { tipo: 'sintetizada' },
};

/**
 * Se o cartão mudo depende da voz do aparelho, um original toca antes dele. Assim
 * o adulto separa os dois problemas: se só o primeiro sair, o volume está bom e o
 * que falta é a voz.
 */
export function cartoesDoTeste(mudo: CartaoFalado | null): readonly CartaoFalado[] {
  if (mudo === null) return [CARTAO_DE_TESTE];
  return soTemAVozDoAparelho(mudo) ? [CARTAO_DE_TESTE, mudo] : [mudo];
}
