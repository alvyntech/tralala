/**
 * Conexão com o banco local.
 *
 * `openDatabaseSync` abre o SQLite antes do primeiro render — é o que garante o
 * "abertura até a prancha < 2 s, nenhum spinner dentro da prancha" do §8. O
 * banco fica no aparelho; nada aqui fala com a rede.
 */

import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import * as schema from './schema';

export const NOME_DO_BANCO = 'tralala.db';

const conexao = openDatabaseSync(NOME_DO_BANCO, { enableChangeListener: true });

// Chave estrangeira ligada: apagar um perfil precisa levar junto pranchas,
// cartões e registro, senão sobra lixo órfão no aparelho.
conexao.execSync('PRAGMA foreign_keys = ON;');

export const bancoNativo = conexao;

export const db = drizzle(conexao, { schema });

export type Banco = typeof db;
