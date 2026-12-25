/**
 * Registro de uso — RF20 a RF23.
 *
 * O registro só informa o cuidador. Ele não decide se um cartão fala (PRD v7,
 * RF05) e só é apagado quando o cuidador pede.
 *
 * `registrarToque` roda no caminho crítico do toque → fala. É `INSERT ... ON
 * CONFLICT DO UPDATE` síncrono numa tabela com chave primária composta: uma
 * escrita, sem leitura antes.
 */

import { and, desc, eq, inArray, sql } from 'drizzle-orm';

import { db } from '../db/client';
import { cartoes, frasesDiarias, pranchas, usoDiario } from '../db/schema';
import { hoje, ultimosDias } from '@/lib/datas';
import type { Conceito, DataISO, UsoDoCartao } from '@/domain/tipos';
import type { ToquesAgregados } from '@/domain/resumo';
import type { LinhaDeUsoDiario, LinhaDeUsoTotal } from '@/domain/csv';

export function registrarToque(
  perfilId: string,
  conceito: Conceito,
  data: DataISO = hoje(),
): void {
  db.insert(usoDiario)
    .values({ perfilId, conceito, data, toques: 1 })
    .onConflictDoUpdate({
      target: [usoDiario.perfilId, usoDiario.conceito, usoDiario.data],
      set: { toques: sql`${usoDiario.toques} + 1` },
    })
    .run();
}

export function registrarFraseMontada(perfilId: string, data: DataISO = hoje()): void {
  db.insert(frasesDiarias)
    .values({ perfilId, data, frases: 1 })
    .onConflictDoUpdate({
      target: [frasesDiarias.perfilId, frasesDiarias.data],
      set: { frases: sql`${frasesDiarias.frases} + 1` },
    })
    .run();
}

/** Rótulo atual de cada conceito, para os resumos não mostrarem slug cru. */
function rotulosPorConceito(perfilId: string): Map<Conceito, string> {
  const linhas = db
    .select({ conceito: cartoes.conceito, rotulo: cartoes.rotulo })
    .from(cartoes)
    .innerJoin(pranchas, eq(cartoes.pranchaId, pranchas.id))
    .where(eq(pranchas.perfilId, perfilId))
    .all();

  return new Map(linhas.map((linha) => [linha.conceito, linha.rotulo]));
}

/** Toques somados no período, do mais usado para o menos. */
export function toquesNoPeriodo(
  perfilId: string,
  datas: readonly DataISO[],
): ToquesAgregados[] {
  if (datas.length === 0) return [];

  const rotulos = rotulosPorConceito(perfilId);

  return db
    .select({
      conceito: usoDiario.conceito,
      toques: sql<number>`sum(${usoDiario.toques})`,
    })
    .from(usoDiario)
    .where(and(eq(usoDiario.perfilId, perfilId), inArray(usoDiario.data, [...datas])))
    .groupBy(usoDiario.conceito)
    .orderBy(desc(sql`sum(${usoDiario.toques})`))
    .all()
    .map((linha) => ({
      conceito: linha.conceito,
      rotulo: rotulos.get(linha.conceito) ?? linha.conceito,
      toques: Number(linha.toques),
    }));
}

export function frasesNoPeriodo(perfilId: string, datas: readonly DataISO[]): number {
  if (datas.length === 0) return 0;

  const linha = db
    .select({ total: sql<number>`coalesce(sum(${frasesDiarias.frases}), 0)` })
    .from(frasesDiarias)
    .where(and(eq(frasesDiarias.perfilId, perfilId), inArray(frasesDiarias.data, [...datas])))
    .get();

  return Number(linha?.total ?? 0);
}

/** Total de toques por dia nos últimos `n` dias, do mais recente ao mais antigo. */
export function toquesPorDia(
  perfilId: string,
  n = 7,
): { data: DataISO; toques: number }[] {
  const datas = ultimosDias(n);

  const linhas = db
    .select({
      data: usoDiario.data,
      toques: sql<number>`sum(${usoDiario.toques})`,
    })
    .from(usoDiario)
    .where(and(eq(usoDiario.perfilId, perfilId), inArray(usoDiario.data, datas)))
    .groupBy(usoDiario.data)
    .all();

  const porData = new Map(linhas.map((linha) => [linha.data, Number(linha.toques)]));
  return datas.map((data) => ({ data, toques: porData.get(data) ?? 0 }));
}

/** Consolidado por cartão desde o início — a tabela "Uso por cartão". */
export function usoPorCartao(perfilId: string): UsoDoCartao[] {
  const rotulos = rotulosPorConceito(perfilId);

  return db
    .select({
      conceito: usoDiario.conceito,
      toques: sql<number>`sum(${usoDiario.toques})`,
      dias: sql<number>`count(distinct ${usoDiario.data})`,
    })
    .from(usoDiario)
    .where(eq(usoDiario.perfilId, perfilId))
    .groupBy(usoDiario.conceito)
    .orderBy(desc(sql`sum(${usoDiario.toques})`))
    .all()
    .map((linha) => ({
      conceito: linha.conceito,
      rotulo: rotulos.get(linha.conceito) ?? linha.conceito,
      toques: Number(linha.toques),
      diasDistintos: Number(linha.dias),
    }));
}

/** Linhas cruas para o CSV (RF23). */
export function usoDiarioCompleto(perfilId: string): LinhaDeUsoDiario[] {
  const rotulos = rotulosPorConceito(perfilId);

  return db
    .select()
    .from(usoDiario)
    .where(eq(usoDiario.perfilId, perfilId))
    .orderBy(usoDiario.conceito, usoDiario.data)
    .all()
    .map((linha) => ({
      conceito: linha.conceito,
      rotulo: rotulos.get(linha.conceito) ?? '',
      data: linha.data,
      toques: linha.toques,
    }));
}

export function usoTotalCompleto(perfilId: string): LinhaDeUsoTotal[] {
  return usoPorCartao(perfilId).map((uso) => ({
    conceito: uso.conceito,
    rotulo: uso.rotulo,
    toques: uso.toques,
    diasDistintos: uso.diasDistintos,
  }));
}

export function frasesPorDiaCompleto(perfilId: string): { data: DataISO; frases: number }[] {
  return db
    .select()
    .from(frasesDiarias)
    .where(eq(frasesDiarias.perfilId, perfilId))
    .orderBy(frasesDiarias.data)
    .all()
    .map((linha) => ({ data: linha.data, frases: linha.frases }));
}

/**
 * Apaga o registro de uso do perfil.
 *
 * A tela precisa dizer antes de confirmar: toques, dias distintos e frases se
 * perdem, sem volta. Os cartões não mudam.
 */
export function apagarRegistro(perfilId: string): void {
  db.transaction((tx) => {
    tx.delete(usoDiario).where(eq(usoDiario.perfilId, perfilId)).run();
    tx.delete(frasesDiarias).where(eq(frasesDiarias.perfilId, perfilId)).run();
  });
}
