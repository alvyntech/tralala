/**
 * Tipagem do bundle de migrations gerado pelo drizzle-kit.
 * O arquivo .js é gerado; este .d.ts é escrito à mão e não é sobrescrito.
 */
declare const migrations: {
  journal: {
    entries: { idx: number; when: number; tag: string; breakpoints: boolean }[];
  };
  migrations: Record<string, string>;
};

export default migrations;
