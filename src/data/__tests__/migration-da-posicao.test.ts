/**
 * Quem já usa o app tem o banco na versão 0000. A atualização precisa abrir cada
 * prancha igual ao que a criança via, e quem aplica é o migrator que roda no
 * aparelho.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { drizzle } from 'drizzle-orm/expo-sqlite/driver';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { expect, it } from 'vitest';

import { paraExpo } from './banco-em-memoria';

const PASTA = resolve(import.meta.dirname, '../../../drizzle');
const journal = JSON.parse(readFileSync(resolve(PASTA, 'meta/_journal.json'), 'utf8')) as {
  entries: { idx: number; when: number; tag: string; breakpoints: boolean }[];
};
const migrations = Object.fromEntries(
  journal.entries.map(({ idx, tag }) => [
    `m${String(idx).padStart(4, '0')}`,
    readFileSync(resolve(PASTA, `${tag}.sql`), 'utf8'),
  ]),
);

/** Aplica as migrations até a de número `ultima`, inclusive. */
const migrarAte = (sqlite: DatabaseSync, ultima: number) =>
  migrate(drizzle(paraExpo(sqlite)), {
    journal: { entries: journal.entries.filter(({ idx }) => idx <= ultima) },
    migrations,
  });

/** O que a versão antiga mostrava: os visíveis, pela `ordem`, sem buraco. */
const VISIVEIS_ANTES =
  'SELECT id FROM cartoes WHERE prancha_id = ? AND oculto = 0 ORDER BY ordem';

it('abre a prancha antiga igual, com os ocultos depois dos visíveis', async () => {
  const sqlite = new DatabaseSync(':memory:');
  await migrarAte(sqlite, 0);

  sqlite.exec(`
    INSERT INTO perfis (id) VALUES ('perfil');
    INSERT INTO pranchas (id, perfil_id, nome, categoria) VALUES
      ('p1', 'perfil', 'Preciso', 'necessidades'), ('p2', 'perfil', 'Sinto', 'emocoes');
  `);
  const inserir = sqlite.prepare(
    `INSERT INTO cartoes (id, prancha_id, conceito, rotulo, categoria, ordem, oculto)
     VALUES (?, ?, ?, 'X', 'necessidades', ?, ?)`,
  );
  // Os ids não seguem a ordem, e a gravação intercala as pranchas, para nenhum
  // acerto vir por acaso. `h`, `b` e `e` empatam na ordem: vale a de gravação.
  (
    [
      ['z', 'p1', 0, 0],
      ['m', 'p2', 1, 0],
      ['y', 'p1', 1, 1],
      ['h', 'p1', 2, 0],
      ['b', 'p1', 2, 0],
      ['e', 'p1', 2, 1],
      ['c', 'p2', 0, 0],
      ['a', 'p1', 3, 0],
    ] as const
  ).forEach(([id, prancha, ordem, oculto]) => inserir.run(id, prancha, id, ordem, oculto));

  const vistos = (prancha: string) => sqlite.prepare(VISIVEIS_ANTES).all(prancha).map(({ id }) => id);
  const antes = { p1: vistos('p1'), p2: vistos('p2') };
  expect(antes).toEqual({ p1: ['z', 'h', 'b', 'a'], p2: ['c', 'm'] });

  await migrarAte(sqlite, 1);

  const depois = (prancha: string) =>
    sqlite
      .prepare('SELECT id, posicao FROM cartoes WHERE prancha_id = ? ORDER BY posicao')
      .all(prancha)
      .map(({ id, posicao }) => [id, posicao]);
  expect(depois('p1')).toEqual([...antes.p1, 'y', 'e'].map((id, lugar) => [id, lugar]));
  expect(depois('p2')).toEqual(antes.p2.map((id, lugar) => [id, lugar]));

  // Abrir o app de novo não refaz a conta por cima do que o adulto já mudou.
  sqlite.exec("UPDATE cartoes SET posicao = 9 WHERE id = 'z'");
  await migrarAte(sqlite, 1);
  expect(depois('p1').at(-1)).toEqual(['z', 9]);
});
