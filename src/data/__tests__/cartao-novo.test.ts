/**
 * O caminho da issue #7: a família cria um cartão numa prancha que já está
 * cheia, e ele precisa chegar à criança. Banco SQLite de verdade, em memória.
 */

import { beforeEach, expect, it, vi } from 'vitest';

import { esvaziarBanco } from '@/data/__tests__/banco-em-memoria';
import { criarCartao } from '@/data/repositorios/prancha.repo';
import { lugarDoCartao, paginasDaPrancha, resolverGrade } from '@/domain/grade';
import { useApp } from '@/stores/app.store';

vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-secure-store', () => ({}));
vi.mock('expo-file-system', () => import('@/data/__tests__/arquivos-em-memoria'));

beforeEach(() => {
  esvaziarBanco();
  useApp.getState().iniciar();
});

it('cartão criado na prancha de seis fica sozinho na página 2', () => {
  const { capacidade } = resolverGrade('auto', 390);
  const antes = useApp.getState().pranchas[0]!;
  expect(antes.cartoes).toHaveLength(6);

  const id = criarCartao({
    pranchaId: antes.id,
    conceito: 'dinossauro',
    rotulo: 'DINOSSAURO',
    categoria: antes.categoria,
    arte: { tipo: 'foto', uri: 'file:///dinossauro.jpg' },
  });
  useApp.getState().recarregarPranchas();

  const { cartoes } = useApp.getState().pranchas[0]!;
  const [primeira, segunda] = paginasDaPrancha(cartoes, capacidade);
  expect(primeira).toEqual(antes.cartoes);
  expect(segunda?.map((cartao) => cartao?.id ?? null)).toEqual([id, null, null, null, null, null]);
  expect(lugarDoCartao(cartoes, id, capacidade)).toEqual({ pagina: 2, total: 2 });
});
