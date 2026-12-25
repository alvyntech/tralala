/**
 * De onde sai a voz de um cartão (PRD v7, RF02).
 *
 * É o único lugar que decide isso. O toque, a frase e a prévia do cuidador
 * perguntam aqui, para o mesmo cartão nunca soar de dois jeitos.
 */

import { temRotuloOriginal } from './catalogo';
import type { Cartao, Conceito } from './tipos';

export type FonteDaVoz =
  /** Gravação da família. */
  | { readonly tipo: 'gravada'; readonly uri: string }
  /** Áudio que vem dentro do app, um por conceito do catálogo. */
  | { readonly tipo: 'embarcada'; readonly conceito: Conceito }
  /** Motor de voz do aparelho. Lê qualquer texto, mas pode não estar instalado. */
  | { readonly tipo: 'sistema'; readonly texto: string };

export type CartaoFalado = Pick<Cartao, 'conceito' | 'rotulo' | 'personalizado' | 'voz'> & {
  /** Falta no cartão que ainda não foi salvo. */
  readonly id?: string;
};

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
  return !personalizado && temRotuloOriginal(conceito, rotulo);
}

/**
 * O cartão só fala se o motor de voz do aparelho funcionar. Nele, gravar a voz da
 * família resolve de vez.
 */
export function soTemAVozDoAparelho(cartao: CartaoFalado): boolean {
  return fontesDaVoz(cartao).every(({ tipo }) => tipo === 'sistema');
}

/**
 * Se `cartao` é o que ficou mudo. O adulto pode ouvir um cartão novo antes de
 * salvar, e aí ele ainda não tem id. Sem comparar o texto, o aviso continuaria
 * mandando gravar a voz de um cartão já criado com gravação.
 */
export function eOCartaoMudo(mudo: CartaoFalado, cartao: CartaoFalado): boolean {
  return mudo.id === undefined
    ? mudo.rotulo.trim() === cartao.rotulo.trim()
    : mudo.id === cartao.id;
}

/**
 * Qual cartão o adulto precisa saber que ficou mudo, depois de mais uma tentativa
 * de falar. `tocou` é a fonte que saiu, ou `null` se nenhuma saiu.
 *
 * O aviso só some com um som que prove o conserto: o próprio cartão falando, ou
 * outro pela mesma fonte. O áudio embarcado de ÁGUA não prova que a voz do
 * aparelho voltou, e uma gravação só prova que aquele arquivo abre.
 */
export function cartaoMudoDepoisDe(
  mudo: CartaoFalado | null,
  falado: CartaoFalado,
  tocou: FonteDaVoz | null,
): CartaoFalado | null {
  if (tocou === null) return falado;
  if (mudo === null) return null;

  const mesmaFonte =
    tocou.tipo !== 'gravada' && fontesDaVoz(mudo).some(({ tipo }) => tipo === tocou.tipo);
  return eOCartaoMudo(mudo, falado) || mesmaFonte ? null : mudo;
}

export interface VozDoAparelho {
  readonly identifier: string;
  readonly language: string;
}

/**
 * Qual voz do aparelho lê os cartões. Português do Brasil primeiro, mas antes disso
 * uma voz que fale sem internet (RF02): o Android lista junto as que dependem dela,
 * e com uma dessas o cartão da família ficaria mudo no modo avião. O sistema não
 * conta qual é qual; só o nome delas traz `network`. A de rede fica para quando não
 * há outra.
 */
export function escolherVoz(vozes: readonly VozDoAparelho[]): VozDoAparelho | undefined {
  const emPortugues = vozes.filter(({ language }) => /^pt/i.test(language));
  const locais = emPortugues.filter(({ identifier }) => !/network/i.test(identifier));
  const candidatas = locais.length > 0 ? locais : emPortugues;
  return candidatas.find(({ language }) => /^pt[-_]BR$/i.test(language)) ?? candidatas[0];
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
