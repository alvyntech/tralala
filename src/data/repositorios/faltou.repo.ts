/**
 * "Palavra que faltou" — RF22.
 *
 * O LEIA-ME da v0 chama isto de "o dado mais valioso da v0.5", e é: é a lista
 * do vocabulário que o app ainda não tem. Por isso a anotação é de um campo só,
 * sem categoria e sem confirmação — se der trabalho, o cuidador não anota.
 */

import { desc, eq } from 'drizzle-orm';

import { db } from '../db/client';
import { palavrasQueFaltaram } from '../db/schema';
import { hoje } from '@/lib/datas';
import { novoId } from '@/lib/id';
import type { PalavraQueFaltou } from '@/domain/tipos';

export function listarPalavrasQueFaltaram(perfilId: string): PalavraQueFaltou[] {
  return db
    .select()
    .from(palavrasQueFaltaram)
    .where(eq(palavrasQueFaltaram.perfilId, perfilId))
    .orderBy(desc(palavrasQueFaltaram.data), desc(palavrasQueFaltaram.id))
    .all()
    .map((linha) => ({ id: linha.id, texto: linha.texto, data: linha.data }));
}

export function anotarPalavraQueFaltou(perfilId: string, texto: string): void {
  const limpo = texto.trim();
  if (limpo.length === 0) return;

  db.insert(palavrasQueFaltaram)
    .values({ id: novoId(), perfilId, texto: limpo, data: hoje() })
    .run();
}

export function apagarPalavraQueFaltou(id: string): void {
  db.delete(palavrasQueFaltaram).where(eq(palavrasQueFaltaram.id, id)).run();
}
