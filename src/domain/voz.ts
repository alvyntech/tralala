/**
 * De onde sai a voz de um cartão (PRD v7, RF02).
 *
 * É o único lugar que decide isso. O toque, a frase e a prévia do cuidador
 * perguntam aqui, para o mesmo cartão nunca soar de dois jeitos.
 */

import { DEFINICAO_POR_CONCEITO } from './catalogo';
import type { Cartao, Conceito } from './tipos';

export type FonteDaVoz =
  /** Gravação da família. */
  | { readonly tipo: 'gravada'; readonly uri: string }
  /** Áudio que vem dentro do app, um por conceito do catálogo. */
  | { readonly tipo: 'embarcada'; readonly conceito: Conceito }
  /** Motor de voz do aparelho. Lê qualquer texto, mas pode não estar instalado. */
  | { readonly tipo: 'sistema'; readonly texto: string };

export type CartaoFalado = Pick<Cartao, 'conceito' | 'rotulo' | 'personalizado' | 'voz'>;

/**
 * As fontes que servem para o cartão, da preferida para a última. Quem toca usa a
 * primeira e só passa para a seguinte se ela falhar. A voz do sistema fecha a
 * lista: sempre há o que tentar.
 */
export function fontesDaVoz(cartao: CartaoFalado): readonly FonteDaVoz[] {
  return [
    ...(cartao.voz.tipo === 'gravada' ? [cartao.voz] : []),
    ...(temAudioEmbarcado(cartao)
      ? [{ tipo: 'embarcada', conceito: cartao.conceito } as const]
      : []),
    { tipo: 'sistema', texto: cartao.rotulo },
  ];
}

/**
 * O áudio embarcado diz o rótulo original. Se o adulto mudou o texto, tocá-lo
 * faria o cartão falar uma coisa e mostrar outra.
 */
function temAudioEmbarcado({ conceito, rotulo, personalizado }: CartaoFalado): boolean {
  return !personalizado && DEFINICAO_POR_CONCEITO.get(conceito)?.rotulo === rotulo.trim();
}

/** A velocidade com que o app começa. */
export const VELOCIDADE_PADRAO = 0.95;

/**
 * Quanto acelerar o áudio embarcado. O ajuste de velocidade nasceu para a voz do
 * sistema, em que 0,95 é o padrão; aqui esse mesmo padrão toca o áudio na
 * velocidade natural, e o resto acompanha na proporção.
 */
export function ritmoDoAudioEmbarcado(velocidade: number): number {
  return velocidade / VELOCIDADE_PADRAO;
}
