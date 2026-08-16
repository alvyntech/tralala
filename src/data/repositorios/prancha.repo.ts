/**
 * Pranchas e cartões.
 *
 * Toda leitura devolve a prancha inteira com os cartões já ordenados. A grade
 * do modo criança nunca monta a ordem sozinha: posição estável é requisito de
 * acessibilidade (§8), e ordenar na tela é como esse tipo de bug entra.
 */

import { and, asc, eq, max } from 'drizzle-orm';

import { db } from '../db/client';
import { cartoes, pranchas } from '../db/schema';
import { paraCartao } from '../mapeadores';
import { novoId } from '@/lib/id';
import type { Cartao, Categoria, FonteDaArte, Prancha, Voz } from '@/domain/tipos';

export function listarPranchas(perfilId: string): Prancha[] {
  const linhasDePrancha = db
    .select()
    .from(pranchas)
    .where(eq(pranchas.perfilId, perfilId))
    .orderBy(asc(pranchas.ordem))
    .all();

  return linhasDePrancha.map((prancha) => ({
    id: prancha.id,
    nome: prancha.nome,
    categoria: prancha.categoria as Categoria,
    ordem: prancha.ordem,
    cartoes: db
      .select()
      .from(cartoes)
      .where(eq(cartoes.pranchaId, prancha.id))
      .orderBy(asc(cartoes.ordem))
      .all()
      .map(paraCartao),
  }));
}

export function buscarCartao(id: string): Cartao | null {
  const linha = db.select().from(cartoes).where(eq(cartoes.id, id)).get();
  return linha ? paraCartao(linha) : null;
}

export function criarPrancha(
  perfilId: string,
  nome: string,
  categoria: Categoria,
): string {
  const id = novoId();
  const ultima = db
    .select({ maior: max(pranchas.ordem) })
    .from(pranchas)
    .where(eq(pranchas.perfilId, perfilId))
    .get();

  db.insert(pranchas)
    .values({ id, perfilId, nome, categoria, ordem: (ultima?.maior ?? -1) + 1 })
    .run();

  return id;
}

export function renomearPrancha(id: string, nome: string): void {
  db.update(pranchas).set({ nome }).where(eq(pranchas.id, id)).run();
}

export function apagarPrancha(id: string): void {
  db.delete(pranchas).where(eq(pranchas.id, id)).run();
}

export interface NovoCartao {
  readonly pranchaId: string;
  readonly conceito: string;
  readonly rotulo: string;
  readonly categoria: Categoria;
  readonly arte: FonteDaArte;
  readonly voz?: Voz;
  readonly basico?: boolean;
  readonly personalizado?: boolean;
}

function colunasDeArte(arte: FonteDaArte) {
  return arte.tipo === 'foto'
    ? { arteTipo: 'foto' as const, arteUri: arte.uri }
    : { arteTipo: 'ilustracao' as const, arteUri: null };
}

function colunasDeVoz(voz: Voz | undefined) {
  return voz?.tipo === 'gravada'
    ? { vozTipo: 'gravada' as const, vozUri: voz.uri }
    : { vozTipo: 'sintetizada' as const, vozUri: null };
}

export function criarCartao(dados: NovoCartao): string {
  const id = novoId();
  const ultimo = db
    .select({ maior: max(cartoes.ordem) })
    .from(cartoes)
    .where(eq(cartoes.pranchaId, dados.pranchaId))
    .get();

  db.insert(cartoes)
    .values({
      id,
      pranchaId: dados.pranchaId,
      conceito: dados.conceito,
      rotulo: dados.rotulo,
      categoria: dados.categoria,
      ordem: (ultimo?.maior ?? -1) + 1,
      oculto: false,
      basico: dados.basico ?? false,
      personalizado: dados.personalizado ?? true,
      ...colunasDeArte(dados.arte),
      ...colunasDeVoz(dados.voz),
    })
    .run();

  return id;
}

export interface EdicaoDeCartao {
  readonly rotulo?: string;
  readonly arte?: FonteDaArte;
  readonly voz?: Voz;
  readonly oculto?: boolean;
}

export function editarCartao(id: string, edicao: EdicaoDeCartao): void {
  const mudancas: Record<string, unknown> = {};

  if (edicao.rotulo !== undefined) mudancas.rotulo = edicao.rotulo;
  if (edicao.oculto !== undefined) mudancas.oculto = edicao.oculto;
  if (edicao.arte !== undefined) Object.assign(mudancas, colunasDeArte(edicao.arte));
  if (edicao.voz !== undefined) Object.assign(mudancas, colunasDeVoz(edicao.voz));

  if (Object.keys(mudancas).length === 0) return;
  db.update(cartoes).set(mudancas).where(eq(cartoes.id, id)).run();
}

/**
 * Só cartão criado pela família pode ser apagado. Cartão do catálogo é ocultado
 * (RF08) — apagar quebraria o histórico de uso que sustenta a regra da §6.2.
 */
export function apagarCartao(id: string): void {
  db.delete(cartoes).where(and(eq(cartoes.id, id), eq(cartoes.personalizado, true))).run();
}

/** Reordena uma prancha inteira de uma vez, na ordem em que os ids chegam. */
export function reordenarCartoes(pranchaId: string, idsNaOrdem: readonly string[]): void {
  db.transaction((tx) => {
    idsNaOrdem.forEach((id, indice) => {
      tx.update(cartoes)
        .set({ ordem: indice })
        .where(and(eq(cartoes.id, id), eq(cartoes.pranchaId, pranchaId)))
        .run();
    });
  });
}
