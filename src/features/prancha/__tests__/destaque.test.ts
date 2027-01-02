/** O cartão tocado fica destacado por um instante, sem atrasar a voz. */

import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import type { Cartao } from '@/domain/tipos';
import { DESTAQUE_MS, criarToqueComDestaque } from '../destaque';

const cartao = (id: string) => ({ id }) as Cartao;

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function montar() {
  const ordem: string[] = [];
  const toque = criarToqueComDestaque(
    ({ id }) => void ordem.push(`toque:${id}`),
    (id) => void ordem.push(`destaque:${id}`),
  );
  return { ordem, ...toque };
}

it('o toque, que faz a voz sair, vem antes do destaque', () => {
  const { ordem, tocar } = montar();
  tocar(cartao('agua'));
  expect(ordem).toEqual(['toque:agua', 'destaque:agua']);
});

it('o destaque sai sozinho', () => {
  const { ordem, tocar } = montar();
  tocar(cartao('agua'));
  vi.advanceTimersByTime(DESTAQUE_MS - 1);
  expect(ordem).toHaveLength(2);
  vi.advanceTimersByTime(1);
  expect(ordem.at(-1)).toBe('destaque:null');
});

it('outro cartão leva o destaque, e o tempo conta de novo', () => {
  const { ordem, tocar } = montar();
  tocar(cartao('eu'));
  vi.advanceTimersByTime(300);
  tocar(cartao('quero'));
  vi.advanceTimersByTime(300);
  expect(ordem).toEqual(['toque:eu', 'destaque:eu', 'toque:quero', 'destaque:quero']);
  vi.advanceTimersByTime(150);
  expect(ordem.at(-1)).toBe('destaque:null');
});

it('sem a prancha na tela, nada muda depois', () => {
  const { ordem, tocar, cancelar } = montar();
  tocar(cartao('eu'));
  cancelar();
  vi.runAllTimers();
  expect(ordem).toHaveLength(2);
});
