/**
 * Perfis da criança (RF15) e qual deles está ativo.
 *
 * Múltiplos perfis são recurso de assinatura (MO4), mas o modelo já suporta
 * vários desde o começo — trocar isso depois significaria migrar o registro de
 * uso inteiro, que é justamente o dado que não pode se perder.
 */

import { asc, eq } from 'drizzle-orm';

import { db } from '../db/client';
import { estadoDoApp, perfis } from '../db/schema';
import { paraPerfil } from '../mapeadores';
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
  db.insert(perfis).values({ id, nome, avatar }).run();
  return buscarPerfil(id)!;
}

export function renomearPerfil(id: string, nome: string): void {
  db.update(perfis).set({ nome }).where(eq(perfis.id, id)).run();
}

export function definirAvatar(id: string, avatar: string | null): void {
  db.update(perfis).set({ avatar }).where(eq(perfis.id, id)).run();
}

/** Apagar um perfil leva junto pranchas, cartões e todo o registro dele. */
export function apagarPerfil(id: string): void {
  db.delete(perfis).where(eq(perfis.id, id)).run();
}

export function perfilAtivoId(): string | null {
  const linha = db
    .select()
    .from(estadoDoApp)
    .where(eq(estadoDoApp.chave, CHAVE_PERFIL_ATIVO))
    .get();
  return linha?.valor ?? null;
}

export function definirPerfilAtivo(id: string): void {
  db.insert(estadoDoApp)
    .values({ chave: CHAVE_PERFIL_ATIVO, valor: id })
    .onConflictDoUpdate({ target: estadoDoApp.chave, set: { valor: id } })
    .run();
}
