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

  definirLimite: (limite: number) => void;
  acrescentar: (cartao: Cartao) => void;
  avisarCheia: () => void;
  /** RF04: apagar o último. */
  apagarUltimo: () => void;
  /** RF04: limpar a tira inteira. */
  limpar: () => void;
}

export const useFrase = create<EstadoDaFrase>((set, get) => ({
  cartoes: [],
  limite: 4,
  avisosDeCheia: 0,

  definirLimite: (limite) => set({ limite }),

  acrescentar: (cartao) => {
    const { cartoes, limite } = get();
    if (cartoes.length >= limite) return;
    set({ cartoes: [...cartoes, cartao] });
  },

  avisarCheia: () => set(({ avisosDeCheia }) => ({ avisosDeCheia: avisosDeCheia + 1 })),

  apagarUltimo: () => {
    const { cartoes } = get();
    if (cartoes.length === 0) return;
    set({ cartoes: cartoes.slice(0, -1) });
  },

  limpar: () => set({ cartoes: [] }),
}));

/** A frase escrita, para o leitor de tela. A voz fala cartão por cartão. */
export function textoDaFrase(cartoes: readonly Cartao[]): string {
  return cartoes.map((cartao) => cartao.rotulo).join(' ');
}
