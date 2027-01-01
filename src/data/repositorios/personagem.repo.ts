/**
 * A pergunta sobre o personagem que ainda falta fazer ao adulto.
 *
 * O primeiro perfil nasce sozinho, porque o app abre direto na prancha (PRD v7, RF08).
 * Ele começa com o desenho original, e a pergunta fica esperando na área do adulto. A
 * marca existe enquanto ninguém respondeu, e nunca guarda a resposta (ADR 0003).
 *
 * Quem já usava o app não tem a marca: a criança dele já conhece os desenhos.
 */

import { eq } from 'drizzle-orm';

import { db } from '../db/client';
import { estadoDoApp } from '../db/schema';

type Conexao = Pick<typeof db, 'insert' | 'delete'>;

const chaveDoPerfil = (perfilId: string) => `perguntar_personagem:${perfilId}`;

export function deixarPergunta(perfilId: string): void {
  db.insert(estadoDoApp)
    .values({ chave: chaveDoPerfil(perfilId), valor: '' })
    .onConflictDoNothing()
    .run();
}

export function faltaPerguntar(perfilId: string): boolean {
  const marca = db
    .select()
    .from(estadoDoApp)
    .where(eq(estadoDoApp.chave, chaveDoPerfil(perfilId)))
    .get();
  return marca !== undefined;
}

/** O adulto respondeu ou dispensou. Também sai junto com o perfil apagado. */
export function tirarPergunta(perfilId: string, conexao: Conexao = db): void {
  conexao.delete(estadoDoApp).where(eq(estadoDoApp.chave, chaveDoPerfil(perfilId))).run();
}
