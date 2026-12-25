/**
 * O caminho da issue #17: a família aumenta a grade, e as palavras que a criança
 * já conhece ficam onde estavam. Banco SQLite de verdade, em memória.
 */

import { sql } from 'drizzle-orm';
import { beforeEach, expect, it, vi } from 'vitest';

import { db, esvaziarBanco } from '@/data/__tests__/banco-em-memoria';
import { lerAjustes } from '@/data/repositorios/ajustes.repo';
import {
  criarCartao,
  editarCartao,
  listarPranchas,
  mudarGrade,
} from '@/data/repositorios/prancha.repo';
import { criarPerfilComCatalogo } from '@/data/seed';
import { useApp } from '@/stores/app.store';

vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-secure-store', () => ({}));
vi.mock('expo-file-system', () => import('@/data/__tests__/arquivos-em-memoria'));

const CELULAR = 390;
const perfilId = () => useApp.getState().perfilId;
const posicoes = (perfil = perfilId()) =>
  listarPranchas(perfil).map(({ cartoes }) => cartoes.map(({ posicao }) => posicao));

beforeEach(() => {
  db.run(sql`DROP TRIGGER IF EXISTS falha`);
  esvaziarBanco();
  useApp.getState().iniciar();
});

it('aumentar a grade grava posições e ajuste em todas as pranchas, oculto junto', () => {
  editarCartao(listarPranchas(perfilId())[0]!.cartoes[3]!.id, { oculto: true });

  mudarGrade(perfilId(), '3x4', CELULAR);

  // Falar tem mais três palavras, que continuam no alto da página 2.
  const seis = [0, 1, 3, 4, 6, 7];
  expect(posicoes()).toEqual([seis, seis, seis, [...seis, 12, 13, 15]]);
  expect(lerAjustes(perfilId()).grade).toBe('3x4');
});

it('só mexe no perfil em uso', () => {
  const irmao = criarPerfilComCatalogo('Irmão');
  const antes = listarPranchas(irmao);

  mudarGrade(perfilId(), '2x2', CELULAR);

  expect(listarPranchas(irmao)).toEqual(antes);
  expect(lerAjustes(irmao).grade).toBe('auto');
});

it('de automático para o formato equivalente, nenhum cartão muda', () => {
  const antes = listarPranchas(perfilId());
  mudarGrade(perfilId(), '2x3', CELULAR);
  expect(listarPranchas(perfilId())).toEqual(antes);
  expect(lerAjustes(perfilId()).grade).toBe('2x3');
});

it('parte da grade guardada, mesmo que duas mudanças venham em seguida', () => {
  mudarGrade(perfilId(), '3x3', CELULAR);
  mudarGrade(perfilId(), '2x3', CELULAR);
  const seis = [0, 1, 2, 3, 4, 5];
  expect(posicoes()).toEqual([seis, seis, seis, [...seis, 6, 7, 8]]);
});

it('cartão novo, depois de a grade crescer, não entra no lugar vazio', () => {
  mudarGrade(perfilId(), '3x3', CELULAR);
  const { id: pranchaId, categoria } = listarPranchas(perfilId())[0]!;
  criarCartao({
    pranchaId,
    conceito: 'bola',
    rotulo: 'BOLA',
    categoria,
    arte: { tipo: 'ilustracao', conceito: 'bola' },
  });
  expect(posicoes()[0]).toEqual([0, 1, 3, 4, 6, 7, 8]);
});

it('se o ajuste não grava, as posições também não', () => {
  const antes = listarPranchas(perfilId());
  db.run(
    sql`CREATE TRIGGER falha BEFORE UPDATE ON ajustes BEGIN SELECT RAISE(ABORT, 'disco cheio'); END`,
  );

  expect(() => mudarGrade(perfilId(), '3x3', CELULAR)).toThrow();

  expect(listarPranchas(perfilId())).toEqual(antes);
  expect(lerAjustes(perfilId()).grade).toBe('auto');
});
