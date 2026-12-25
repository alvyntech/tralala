/**
 * Leva um banco vazio até uma versão antiga, com o migrator que roda no aparelho.
 * Serve para testar a atualização de quem já usa o app.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

import { drizzle } from 'drizzle-orm/expo-sqlite/driver';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';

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
export const migrarAte = (sqlite: DatabaseSync, ultima: number) =>
  migrate(drizzle(paraExpo(sqlite)), {
    journal: { entries: journal.entries.filter(({ idx }) => idx <= ultima) },
    migrations,
  });
