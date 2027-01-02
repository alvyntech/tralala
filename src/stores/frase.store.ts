/**
 * A tira de frase — RF03 e RF04.
 *
 * Store separado do resto do app de propósito: a frase muda a cada toque, e
 * misturá-la com pranchas e ajustes faria a grade inteira re-renderizar toda
 * vez que um cartão entrasse na tira.
 */

import { create } from 'zustand';

import type { Cartao } from '@/domain/tipos';

interface EstadoDaFrase {
  readonly cartoes: readonly Cartao[];
  /** Limite vindo dos ajustes; o padrão do PRD (V0-4) é 4. */
  readonly limite: number;
  /** Sobe a cada toque que não coube em silêncio. A tira mostra um sinal. */
  readonly avisosDeCheia: number;
  /**
   * O último cartão que não coube em silêncio. A faixa oferece ouvir só ele, até a frase
   * mudar. Sem isto, este toque seria o único que não leva à fala (ADR 0001).
   */
  readonly foraDaFrase: Cartao | null;

  definirLimite: (limite: number) => void;
  acrescentar: (cartao: Cartao) => void;
  avisarCheia: (cartao: Cartao) => void;
  /** RF04: apagar o último. */
  apagarUltimo: () => void;
  /** RF04: limpar a tira inteira. */
  limpar: () => void;
}

export const useFrase = create<EstadoDaFrase>((set, get) => ({
  cartoes: [],
  limite: 4,
  avisosDeCheia: 0,
  foraDaFrase: null,

  definirLimite: (limite) => {
    if (limite !== get().limite) set({ limite, foraDaFrase: null });
  },

  acrescentar: (cartao) => {
    const { cartoes, limite } = get();
    if (cartoes.length >= limite) return;
    set({ cartoes: [...cartoes, cartao], foraDaFrase: null });
  },

  avisarCheia: (cartao) =>
    set(({ avisosDeCheia }) => ({ avisosDeCheia: avisosDeCheia + 1, foraDaFrase: cartao })),

  apagarUltimo: () => {
    const { cartoes } = get();
    if (cartoes.length === 0) return;
    set({ cartoes: cartoes.slice(0, -1), foraDaFrase: null });
  },

  limpar: () => set({ cartoes: [], foraDaFrase: null }),
}));

/** A frase escrita, para o leitor de tela. A voz fala cartão por cartão. */
export function textoDaFrase(cartoes: readonly Cartao[]): string {
  return cartoes.map((cartao) => cartao.rotulo).join(' ');
}
