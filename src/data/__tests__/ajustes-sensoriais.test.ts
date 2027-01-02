/** Os ajustes do PRD v7, RF06: quem já usa o app não vê nada mudar sozinho. */

import { DatabaseSync } from 'node:sqlite';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { db, esvaziarBanco } from '@/data/__tests__/banco-em-memoria';
import { ajustes } from '@/data/db/schema';
import * as ajustesRepo from '@/data/repositorios/ajustes.repo';
import { criarPerfilComCatalogo } from '@/data/seed';
import { useApp } from '@/stores/app.store';
import { migrarAte } from './migrar-ate';

vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-secure-store', () => ({}));
vi.mock('expo-file-system', () => import('@/data/__tests__/arquivos-em-memoria'));

it('a migration acrescenta os campos e preserva o que o adulto escolheu', async () => {
  const sqlite = new DatabaseSync(':memory:');
  await migrarAte(sqlite, 2);
  sqlite.exec(`
    INSERT INTO perfis (id) VALUES ('a'), ('b');
    INSERT INTO ajustes (perfil_id) VALUES ('a');
    INSERT INTO ajustes VALUES ('b', '3x4', 70, 110, 6, 1);`);
  const linhas = () =>
    sqlite
      .prepare('SELECT * FROM ajustes ORDER BY perfil_id')
      .all()
      .map((linha) => ({ ...linha }));
  const antes = linhas();

  await migrarAte(sqlite, 3);

  expect(linhas()).toEqual(
    antes.map((linha) => ({
      ...linha,
      voz_ao_tocar: 1,
      alto_contraste: 0,
      tamanho_do_texto: 'normal',
    })),
  );
  expect(linhas().map((linha) => linha.reduzir_movimento)).toEqual([0, 1]);
});

it('a migration do visual discreto o deixa desligado para quem já usava o app', async () => {
  const sqlite = new DatabaseSync(':memory:');
  await migrarAte(sqlite, 4);
  sqlite.exec(`
    INSERT INTO perfis (id) VALUES ('a');
    INSERT INTO ajustes (perfil_id, alto_contraste, personagem) VALUES ('a', 1, 'lia');`);
  const linha = () => ({ ...sqlite.prepare('SELECT * FROM ajustes').get() });
  const antes = linha();

  await migrarAte(sqlite, 5);

  expect(linha()).toEqual({ ...antes, visual_discreto: 0 });
});

describe('no app', () => {
  beforeEach(() => {
    esvaziarBanco();
    useApp.getState().iniciar();
  });

  const CALMOS = {
    reduzirMovimento: true,
    vozAoTocar: true,
    altoContraste: false,
    visualDiscreto: false,
    tamanhoDoTexto: 'normal',
  };

  it('todo perfil novo começa sem animação e com voz', () => {
    expect(useApp.getState().ajustes).toMatchObject(CALMOS);

    useApp.getState().trocarPerfil(criarPerfilComCatalogo('Lia'));
    expect(useApp.getState().ajustes).toMatchObject(CALMOS);
  });

  it('o perfil antigo que ficou sem linha continua com as animações que tinha', () => {
    db.delete(ajustes).run();
    useApp.getState().iniciar();

    expect(db.select().from(ajustes).all()).toMatchObject([{ reduzirMovimento: false }]);
  });

  it('reabrir não religa o que o adulto desligou', () => {
    const { perfilId } = useApp.getState();
    ajustesRepo.definirReduzirMovimento(perfilId, false);
    useApp.getState().iniciar();

    expect(useApp.getState().ajustes.reduzirMovimento).toBe(false);
  });

  it('cada ajuste vale só para o perfil em uso', () => {
    const { perfilId } = useApp.getState();
    const outro = criarPerfilComCatalogo('Lia');
    ajustesRepo.definirVozAoTocar(perfilId, false);
    ajustesRepo.definirAltoContraste(perfilId, true);
    ajustesRepo.definirVisualDiscreto(perfilId, true);
    ajustesRepo.definirTamanhoDoTexto(perfilId, 'maior');

    expect(ajustesRepo.lerAjustes(perfilId)).toMatchObject({
      vozAoTocar: false,
      altoContraste: true,
      visualDiscreto: true,
      tamanhoDoTexto: 'maior',
    });
    expect(ajustesRepo.lerAjustes(outro)).toMatchObject(CALMOS);
  });
});
