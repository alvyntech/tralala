/**
 * O que o adulto precisa saber sobre o som.
 *
 * Separado do store do app porque muda no meio do toque, e a prancha não pode
 * renderizar de novo por causa disso. Fica só em memória: ao abrir o app outra
 * vez, o próximo toque já mostra se o problema continua.
 */

import { create } from 'zustand';

import { cartaoMudoDepoisDe, eOCartaoMudo, type CartaoFalado, type FonteDaVoz } from '@/domain/voz';

interface EstadoDoSom {
  /** O último cartão que ninguém ouviu, ou `null` se está tudo bem. */
  readonly cartaoMudo: CartaoFalado | null;
  /** Falso também enquanto o aparelho não respondeu. */
  readonly semVozEmPortugues: boolean;

  /** `tocou` é a fonte que saiu, ou `null` se o cartão ficou mudo. */
  contarFala: (cartao: CartaoFalado, tocou: FonteDaVoz | null) => void;
  dispensarCartaoMudo: () => void;
  /** O cartão foi apagado: não há mais o que consertar nele. */
  esquecerCartao: (cartao: CartaoFalado) => void;
  definirSemVozEmPortugues: (semVoz: boolean) => void;
}

export const useSom = create<EstadoDoSom>((set) => ({
  cartaoMudo: null,
  semVozEmPortugues: false,

  contarFala: (cartao, tocou) =>
    set((estado) => {
      const cartaoMudo = cartaoMudoDepoisDe(estado.cartaoMudo, cartao, tocou);
      // Quase toda fala cai aqui: nada mudou, nenhuma tela é avisada.
      return cartaoMudo === estado.cartaoMudo ? estado : { cartaoMudo };
    }),
  dispensarCartaoMudo: () => set({ cartaoMudo: null }),
  esquecerCartao: (cartao) =>
    set((estado) =>
      estado.cartaoMudo && eOCartaoMudo(estado.cartaoMudo, cartao) ? { cartaoMudo: null } : estado,
    ),
  definirSemVozEmPortugues: (semVozEmPortugues) => set({ semVozEmPortugues }),
}));
