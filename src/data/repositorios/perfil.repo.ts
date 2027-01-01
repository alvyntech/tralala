/**
 * Perfis da criança (RF15) e qual deles está ativo.
 *
 * Qualquer família pode ter vários perfis. Prancha, ajuste e registro de uso
 * pertencem a um perfil: o que uma criança usa nunca se mistura com a outra.
 */

import { asc, eq } from 'drizzle-orm';

import { db } from '../db/client';
import { cartoes, estadoDoApp, perfis, pranchas } from '../db/schema';
import { paraPerfil } from '../mapeadores';
import { apagarMidia, uriDaMidia } from '../midia';
import { apagarMarcaDeEntrega } from './palavras-novas.repo';
import { tirarPergunta } from './personagem.repo';
import { ehCaminhoDeMidia, paraCaminhoRelativo } from '@/domain/midia';
import { novoId } from '@/lib/id';
import type { Perfil } from '@/domain/tipos';

const CHAVE_PERFIL_ATIVO = 'perfil_ativo';

export function listarPerfis(): Perfil[] {
  return db.select().from(perfis).orderBy(asc(perfis.criadoEm)).all().map(paraPerfil);
}

export function buscarPerfil(id: string): Perfil | null {
  const linha = db.select().from(perfis).where(eq(perfis.id, id)).get();
  return linha ? paraPerfil(linha) : null;
}

export function criarPerfil(nome: string, avatar: string | null = null): Perfil {
  const id = novoId();
  db.insert(perfis).values({ id, nome, avatar: avatar && paraCaminhoRelativo(avatar) }).run();
  return buscarPerfil(id)!;
}

export function renomearPerfil(id: string, nome: string): void {
  db.update(perfis).set({ nome }).where(eq(perfis.id, id)).run();
}

export function definirAvatar(id: string, avatar: string | null): void {
  db.update(perfis)
    .set({ avatar: avatar && paraCaminhoRelativo(avatar) })
    .where(eq(perfis.id, id))
    .run();
}

/**
 * Apagar um perfil leva junto pranchas, cartões, todo o registro dele e os
 * arquivos de foto e voz. Os arquivos saem por último: se o banco falhar, os
 * cartões continuam inteiros.
 */
export function apagarPerfil(id: string): void {
  const guardadas = db
    .select({ foto: cartoes.arteUri, voz: cartoes.vozUri })
    .from(cartoes)
    .innerJoin(pranchas, eq(cartoes.pranchaId, pranchas.id))
    .where(eq(pranchas.perfilId, id))
    .all()
    .flatMap(({ foto, voz }) => [foto, voz]);
  const perfil = db.select().from(perfis).where(eq(perfis.id, id)).get();

  db.transaction((tx) => {
    tx.delete(perfis).where(eq(perfis.id, id)).run();
    apagarMarcaDeEntrega(tx, id);
    tirarPergunta(id, tx);
  });

  // Só o que está nas pastas de mídia do app. O avatar pode ser um conceito, e
  // endereço desconhecido não é nosso para apagar.
  [...guardadas, perfil?.avatar].forEach((guardado) => {
    if (guardado && ehCaminhoDeMidia(guardado)) apagarMidia(uriDaMidia(guardado));
  });
}

export function perfilAtivoId(): string | null {
  const linha = db
    .select()
    .from(estadoDoApp)
    .where(eq(estadoDoApp.chave, CHAVE_PERFIL_ATIVO))
    .get();
  return linha?.valor ?? null;
}

export function definirPerfilAtivo(id: string, conexao: Pick<typeof db, 'insert'> = db): void {
  conexao
    .insert(estadoDoApp)
    .values({ chave: CHAVE_PERFIL_ATIVO, valor: id })
    .onConflictDoUpdate({ target: estadoDoApp.chave, set: { valor: id } })
    .run();
}
