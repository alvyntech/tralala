/** Encostar no cadeado não custa a frase à criança (PRD v7, RF01). */

import { beforeEach, expect, it, vi } from 'vitest';

import type { Cartao } from '@/domain/tipos';
import { useFrase } from '@/stores/frase.store';
import { usePorta } from '@/stores/porta.store';
import { entrar, pedirParaEntrar } from '../entrada';

const pararFala = vi.hoisted(() => vi.fn());
vi.mock('@/features/fala/servico-de-fala', () => ({ pararFala }));
vi.mock('@/stores/app.store', () => ({}));
vi.mock('expo-haptics', () => ({}));

const naFrase = () => useFrase.getState().cartoes.length;

beforeEach(() => {
  pararFala.mockClear();
  usePorta.setState({ porta: 'fechada' });
  useFrase.setState({ cartoes: [{ id: 'eu' }, { id: 'quero' }] as Cartao[] });
});

it('pedir para entrar e desistir deixa a frase e a voz como estavam', () => {
  pedirParaEntrar();
  expect(usePorta.getState().porta).toBe('perguntando');
  usePorta.getState().avisar('desistiu');

  expect(naFrase()).toBe(2);
  expect(pararFala).not.toHaveBeenCalled();
});

it('entrar limpa a frase e cala a voz, uma vez só', () => {
  pedirParaEntrar();
  expect([entrar(), entrar()]).toEqual([true, false]);
  expect(usePorta.getState().porta).toBe('aberta');
  expect(naFrase()).toBe(0);
  expect(pararFala).toHaveBeenCalledTimes(1);
});

it('a resposta que chega depois do Voltar não abre nem limpa', () => {
  pedirParaEntrar();
  usePorta.getState().avisar('desistiu');
  expect(entrar()).toBe(false);
  expect(naFrase()).toBe(2);
});
