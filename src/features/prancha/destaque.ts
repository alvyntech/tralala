/**
 * O destaque do cartão tocado: por um instante, ele fica com a cor da categoria, para a
 * criança ver qual palavra acabou de falar.
 *
 * É cor parada, não animação, e por isso pode durar mais que os 140 ms do modo criança
 * e continua com o movimento reduzido.
 */

import type { Cartao } from '@/domain/tipos';

export const DESTAQUE_MS = 450;

export interface ToqueComDestaque {
  readonly tocar: (cartao: Cartao) => void;
  readonly cancelar: () => void;
}

/**
 * O toque vem primeiro: ele faz a voz sair, e o destaque não pode atrasá-la. Um cartão
 * só fica destacado por vez, o último.
 */
export function criarToqueComDestaque(
  aoTocar: (cartao: Cartao) => void,
  aoDestacar: (cartaoId: string | null) => void,
): ToqueComDestaque {
  let relogio: ReturnType<typeof setTimeout> | undefined;

  return {
    tocar: (cartao) => {
      aoTocar(cartao);
      clearTimeout(relogio);
      aoDestacar(cartao.id);
      relogio = setTimeout(() => aoDestacar(null), DESTAQUE_MS);
    },
    cancelar: () => clearTimeout(relogio),
  };
}
