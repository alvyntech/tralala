/**
 * Pranchas e cartões.
 *
 * Toda leitura devolve a prancha inteira, cada cartão com o lugar guardado no
 * banco. A grade do modo criança nunca decide um lugar sozinha: posição estável é
 * requisito (PRD v7, RF01), e ordenar na tela é como esse tipo de bug entra.
 */

import { and, asc, eq, max, sql } from 'drizzle-orm';

import { db } from '../db/client';
import { ajustes, cartoes, pranchas } from '../db/schema';
import { paraCartao, paraGrade } from '../mapeadores';
import { proximaPosicao, remapearCartoes, resolverGrade, separarPosicoes } from '@/domain/grade';
import { paraCaminhoRelativo } from '@/domain/midia';
import { novoId } from '@/lib/id';
import type {
  Cartao,
  Categoria,
  FonteDaArte,
  Prancha,
  PreferenciaGrade,
  Voz,
} from '@/domain/tipos';

/**
 * Os cartões de uma prancha, um por lugar. Se o banco trouxer dois no mesmo
 * lugar, o conserto é gravado na hora: refeito a cada leitura, ele daria outro
 * resultado depois que um cartão entrasse ou saísse.
 */
function lerCartoes(conexao: Pick<typeof db, 'select' | 'update'>, pranchaId: string): Cartao[] {
  const lidos = conexao
    .select()
    .from(cartoes)
    .where(eq(cartoes.pranchaId, pranchaId))
    .orderBy(asc(cartoes.posicao), sql`rowid`)
    .all()
    .map(paraCartao);

  const separados = separarPosicoes(lidos);
  separados
    .filter((cartao) => !lidos.includes(cartao))
    .forEach(({ id, posicao }) =>
      conexao.update(cartoes).set({ posicao }).where(eq(cartoes.id, id)).run(),
    );
  return separados;
}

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
    cartoes: lerCartoes(db, prancha.id),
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
    ? { arteTipo: 'foto' as const, arteUri: paraCaminhoRelativo(arte.uri) }
    : { arteTipo: 'ilustracao' as const, arteUri: null };
}

function colunasDeVoz(voz: Voz | undefined) {
  return voz?.tipo === 'gravada'
    ? { vozTipo: 'gravada' as const, vozUri: paraCaminhoRelativo(voz.uri) }
    : { vozTipo: 'sintetizada' as const, vozUri: null };
}

/**
 * O cartão novo entra depois de todos os outros. Nunca ocupa o espaço de um
 * oculto, que precisa estar livre quando ele voltar.
 */
export function criarCartao(dados: NovoCartao): string {
  const id = novoId();

  db.transaction((tx) => {
    tx.insert(cartoes)
      .values({
        id,
        pranchaId: dados.pranchaId,
        conceito: dados.conceito,
        rotulo: dados.rotulo,
        categoria: dados.categoria,
        posicao: proximaPosicao(lerCartoes(tx, dados.pranchaId)),
        oculto: false,
        basico: dados.basico ?? false,
        personalizado: dados.personalizado ?? true,
        ...colunasDeArte(dados.arte),
        ...colunasDeVoz(dados.voz),
      })
      .run();
  });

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
 * (RF08) — apagar quebraria o histórico de uso da palavra. O lugar fica vazio.
 */
export function apagarCartao(id: string): void {
  db.delete(cartoes).where(and(eq(cartoes.id, id), eq(cartoes.personalizado, true))).run();
}

/** Troca dois cartões da mesma prancha de lugar. Nenhum outro se mexe. */
export function trocarDeLugar(pranchaId: string, umId: string, outroId: string): void {
  db.transaction((tx) => {
    const naPrancha = lerCartoes(tx, pranchaId);
    const um = naPrancha.find((cartao) => cartao.id === umId);
    const outro = naPrancha.find((cartao) => cartao.id === outroId);
    if (!um || !outro) return;

    tx.update(cartoes).set({ posicao: outro.posicao }).where(eq(cartoes.id, um.id)).run();
    tx.update(cartoes).set({ posicao: um.posicao }).where(eq(cartoes.id, outro.id)).run();
  });
}

/**
 * Muda a grade do perfil e leva os cartões dele para o lugar equivalente. O
 * ajuste e as posições entram juntos ou não entram: um sem o outro embaralharia
 * a prancha inteira.
 *
 * A grade de partida é lida aqui dentro, e não recebida da tela: um aviso aberto
 * antes de outra mudança traria a grade errada.
 */
export function mudarGrade(
  perfilId: string,
  preferencia: PreferenciaGrade,
  ladoMenorDaTela: number,
): void {
  db.transaction((tx) => {
    const guardada = tx.select().from(ajustes).where(eq(ajustes.perfilId, perfilId)).get();
    const de = resolverGrade(paraGrade(guardada?.grade), ladoMenorDaTela);
    const para = resolverGrade(preferencia, ladoMenorDaTela);

    if (de.formato !== para.formato) {
      tx.select({ id: pranchas.id })
        .from(pranchas)
        .where(eq(pranchas.perfilId, perfilId))
        .all()
        .forEach((prancha) => {
          const antes = lerCartoes(tx, prancha.id);
          remapearCartoes(antes, de, para)
            .cartoes.filter((cartao) => !antes.includes(cartao))
            .forEach(({ id, posicao }) =>
              tx.update(cartoes).set({ posicao }).where(eq(cartoes.id, id)).run(),
            );
        });
    }

    tx.insert(ajustes)
      .values({ perfilId, grade: preferencia })
      .onConflictDoUpdate({ target: ajustes.perfilId, set: { grade: preferencia } })
      .run();
  });
}
