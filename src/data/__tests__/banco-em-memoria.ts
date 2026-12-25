/**
 * O banco do app, em memória, para testar repositório sem simulador.
 *
 * Entra no lugar de `db/client.ts`:
 *
 *   vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
 *
 * O driver do Drizzle, o schema e as migrations de `drizzle/` são os de verdade.
 * Só o SQLite nativo do Expo é trocado pelo que já vem no Node (22.13 ou mais
 * novo), sem dependência a mais. Cada arquivo de teste recebe um banco só dele.
 */

import { resolve } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import { drizzle } from 'drizzle-orm/expo-sqlite/driver';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import type { SQLiteDatabase } from 'expo-sqlite';

import * as schema from '../db/schema';

// O Node já liga a chave estrangeira sozinho; aqui fica explícito porque o app
// depende dela para apagar um perfil inteiro.
const sqlite = new DatabaseSync(':memory:', { enableForeignKeyConstraints: true });

const PASTA_DAS_MIGRATIONS = resolve(import.meta.dirname, '../../../drizzle');

for (const migration of readMigrationFiles({ migrationsFolder: PASTA_DAS_MIGRATIONS })) {
  migration.sql.forEach((comando) => sqlite.exec(comando));
}

/** Só o pedaço do `expo-sqlite` que o driver do Drizzle chama. */
export const paraExpo = (sqlite: DatabaseSync) => ({
  prepareSync(comando: string) {
    return {
      executeSync(valores: SQLInputValue[]) {
        const instrucao = sqlite.prepare(comando);
        // Consulta não passa por `run()`: rodaria duas vezes, uma aqui e outra
        // na leitura das linhas.
        if (instrucao.columns().length > 0) {
          const linhas = instrucao.all(...valores);
          return {
            changes: 0,
            lastInsertRowId: 0,
            getAllSync: () => linhas,
            getFirstSync: () => linhas[0] ?? null,
          };
        }
        const { changes, lastInsertRowid } = instrucao.run(...valores);
        return {
          changes: Number(changes),
          lastInsertRowId: Number(lastInsertRowid),
          getAllSync: () => [],
          getFirstSync: () => null,
        };
      },
      executeForRawResultSync(valores: SQLInputValue[]) {
        const instrucao = sqlite.prepare(comando);
        // Em lista, não em objeto: duas colunas de mesmo nome num join se
        // sobrescreveriam.
        instrucao.setReturnArrays(true);
        const linhas = instrucao.all(...valores);
        return { getAllSync: () => linhas };
      },
    };
  },
}) as unknown as SQLiteDatabase;

export const db = drizzle(paraExpo(sqlite), { schema });

/** Volta ao aparelho recém-instalado: tabelas criadas e nenhuma linha. */
export function esvaziarBanco(): void {
  const tabelas = sqlite
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
    .all();
  tabelas.forEach(({ name }) => sqlite.exec(`DELETE FROM "${String(name)}"`));
}
