/**
 * No máximo um CSV fica no aparelho: é o que a página de privacidade promete. O banco
 * é o de verdade, em memória; o disco e a folha de compartilhamento são de mentira.
 */

import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { esvaziarBanco } from '@/data/__tests__/banco-em-memoria';
import { fotoDoDisco, porArquivo, trocarDeAparelho } from '@/data/__tests__/disco-em-memoria';
import { useApp } from '@/stores/app.store';
import { exportarCsv } from '../exportar';

vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-secure-store', () => ({}));
vi.mock('expo-file-system', () => import('@/data/__tests__/disco-em-memoria'));
vi.mock('expo-sharing', () => ({
  isAvailableAsync: async () => true,
  shareAsync: async () => undefined,
}));

const CACHE = 'file:///cache/';

beforeEach(() => {
  vi.useFakeTimers();
  esvaziarBanco();
  trocarDeAparelho('file:///documentos/', CACHE);
  useApp.getState().iniciar();
});
afterEach(() => vi.useRealTimers());

it('exportar em outro dia, ou de novo no mesmo, apaga o CSV anterior e mais nada', async () => {
  const outro = porArquivo(`${CACHE}copias/tralala-copia-2026-12-24.tralala`, 'cópia');
  porArquivo(`${CACHE}foto.jpg`, 'foto');
  for (const dia of [24, 25, 25]) {
    vi.setSystemTime(new Date(2026, 11, dia, 12));
    expect(await exportarCsv(useApp.getState().perfilId, 'Bento')).toEqual({ ok: true });
  }

  expect([...fotoDoDisco().keys()]).toEqual([
    outro,
    `${CACHE}foto.jpg`,
    `${CACHE}tralala-uso-2026-12-25.csv`,
  ]);
});
