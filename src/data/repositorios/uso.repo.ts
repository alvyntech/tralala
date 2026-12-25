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

import { asc, desc, eq, sql } from 'drizzle-orm';

import { db } from '../db/client';
import { cartoes, frasesDiarias, pranchas, usoDiario } from '../db/schema';
import { DEFINICAO_POR_CONCEITO } from '@/domain/catalogo';
import { hoje } from '@/lib/datas';
import type { Conceito, DataISO, PalavraNoRegistro, UsoDoCartao } from '@/domain/tipos';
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

/**
 * Rótulo atual de cada conceito, para os resumos não mostrarem slug cru. As chaves
 * saem na ordem das pranchas.
 */
function rotulosPorConceito(perfilId: string): Map<Conceito, string> {
  const linhas = db
    .select({ conceito: cartoes.conceito, rotulo: cartoes.rotulo })
    .from(cartoes)
    .innerJoin(pranchas, eq(cartoes.pranchaId, pranchas.id))
    .where(eq(pranchas.perfilId, perfilId))
    .orderBy(asc(pranchas.ordem), asc(cartoes.posicao))
    .all();

  return new Map(linhas.map((linha) => [linha.conceito, linha.rotulo]));
}

/**
 * Põe na ordem das pranchas, nunca na de mais usado (PRD v7 §8.2). Palavra de
 * cartão apagado vai para o fim.
 */
function naOrdemDasPranchas<T extends { readonly conceito: Conceito }>(
  linhas: readonly T[],
  rotulos: ReadonlyMap<Conceito, string>,
): T[] {
  const lugares = new Map([...rotulos.keys()].map((conceito, lugar) => [conceito, lugar]));
  const lugarDe = ({ conceito }: T) => lugares.get(conceito) ?? lugares.size;
  return [...linhas].sort((a, b) => lugarDe(a) - lugarDe(b));
}

/** Cada palavra já usada e os dias em que apareceu. É o que as telas mostram. */
export function palavrasNoRegistro(perfilId: string): PalavraNoRegistro[] {
  const rotulos = rotulosPorConceito(perfilId);
  const dias = new Map<Conceito, DataISO[]>();

  db.select({ conceito: usoDiario.conceito, data: usoDiario.data })
    .from(usoDiario)
    .where(eq(usoDiario.perfilId, perfilId))
    .orderBy(asc(usoDiario.conceito), desc(usoDiario.data))
    .all()
    .forEach(({ conceito, data }) => {
      const doConceito = dias.get(conceito);
      if (doConceito) doConceito.push(data);
      else dias.set(conceito, [data]);
    });

  const palavras = [...dias].map(([conceito, datas]) => ({
    conceito,
    // Sem o cartão, vale o texto do catálogo: a palavra não vira um código na tela.
    rotulo: rotulos.get(conceito) ?? DEFINICAO_POR_CONCEITO.get(conceito)?.rotulo ?? conceito,
    dias: datas,
  }));
  return naOrdemDasPranchas(palavras, rotulos);
}

/** Consolidado por cartão desde o início, com as contagens. Só o CSV usa. */
export function usoPorCartao(perfilId: string): UsoDoCartao[] {
  const rotulos = rotulosPorConceito(perfilId);

  const linhas = db
    .select({
      conceito: usoDiario.conceito,
      toques: sql<number>`sum(${usoDiario.toques})`,
      dias: sql<number>`count(distinct ${usoDiario.data})`,
    })
    .from(usoDiario)
    .where(eq(usoDiario.perfilId, perfilId))
    .groupBy(usoDiario.conceito)
    .orderBy(asc(usoDiario.conceito))
    .all();

  return naOrdemDasPranchas(linhas, rotulos).map((linha) => ({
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
