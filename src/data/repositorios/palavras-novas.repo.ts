/**
 * O recado de que um perfil recebeu palavras novas (issue #22).
 *
 * A mesma linha serve para duas coisas. Existir quer dizer que a entrega já foi
 * feita e não se repete. O valor diz quais palavras o adulto ainda não sabe que
 * chegaram: vazio quando não há o que contar.
 */

import { eq } from 'drizzle-orm';

import { db } from '../db/client';
import { estadoDoApp } from '../db/schema';
import type { Conceito } from '@/domain/tipos';

type Conexao = Pick<typeof db, 'select' | 'insert' | 'delete'>;

/**
 * O nome diz qual leva de palavras é. A próxima precisa de outro nome, senão quem
 * já recebeu esta nunca recebe a seguinte.
 */
const chaveDoPerfil = (perfilId: string) => `palavras_novas_pausa_e_comentario:${perfilId}`;

function lerMarca(conexao: Conexao, perfilId: string) {
  return conexao
    .select()
    .from(estadoDoApp)
    .where(eq(estadoDoApp.chave, chaveDoPerfil(perfilId)))
    .get();
}

export function jaRecebeuPalavrasNovas(conexao: Conexao, perfilId: string): boolean {
  return lerMarca(conexao, perfilId) !== undefined;
}

/** Grava a entrega. `paraContar` são as palavras que o adulto precisa saber. */
export function marcarEntrega(
  conexao: Conexao,
  perfilId: string,
  paraContar: readonly Conceito[],
): void {
  const valor = paraContar.join(',');
  conexao
    .insert(estadoDoApp)
    .values({ chave: chaveDoPerfil(perfilId), valor })
    .onConflictDoUpdate({ target: estadoDoApp.chave, set: { valor } })
    .run();
}

export function palavrasParaContar(perfilId: string): Conceito[] {
  return (lerMarca(db, perfilId)?.valor ?? '').split(',').filter(Boolean);
}

/** O adulto leu. A linha fica, para a entrega não se repetir. */
export function dispensarAviso(perfilId: string): void {
  marcarEntrega(db, perfilId, []);
}

/** `estado_do_app` não tem chave estrangeira: a marca não sai junto com o perfil. */
export function apagarMarcaDeEntrega(conexao: Conexao, perfilId: string): void {
  conexao.delete(estadoDoApp).where(eq(estadoDoApp.chave, chaveDoPerfil(perfilId))).run();
}
