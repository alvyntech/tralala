import type { Config } from 'drizzle-kit';

/**
 * Migration é o versionamento do banco — o histórico de versões do arquivo,
 * só que do SQLite. Rode `npm run db:generate` sempre que mexer no schema.
 */
export default {
  schema: './src/data/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'expo',
} satisfies Config;
