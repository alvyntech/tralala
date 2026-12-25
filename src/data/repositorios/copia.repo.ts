/**
 * O banco inteiro de uma vez, para a cópia completa (PRD v7, RF04).
 *
 * A tabela `plano` não entra: é sobra da assinatura e fala do aparelho, não da
 * criança. O PIN também não, e nem está no banco.
 */

import { sql } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';

import { db } from '../db/client';
import {
  ajustes,
  cartoes,
  estadoDoApp,
  frasesDiarias,
  palavrasQueFaltaram,
  perfis,
  pranchas,
  usoDiario,
} from '../db/schema';
import { definirPerfilAtivo } from './perfil.repo';
import type { Manifesto } from '@/domain/copia/manifesto';

/** Na ordem em que as linhas entraram: é ela que desempata perfis e pranchas. */
const NA_ORDEM = sql`rowid`;

/** Todas as linhas, como o banco as guarda. */
export function lerTudo() {
  return {
    perfis: db.select().from(perfis).orderBy(NA_ORDEM).all(),
    pranchas: db.select().from(pranchas).orderBy(NA_ORDEM).all(),
    cartoes: db.select().from(cartoes).orderBy(NA_ORDEM).all(),
    ajustes: db.select().from(ajustes).orderBy(NA_ORDEM).all(),
    usoDiario: db.select().from(usoDiario).orderBy(NA_ORDEM).all(),
    frasesDiarias: db.select().from(frasesDiarias).orderBy(NA_ORDEM).all(),
    palavrasQueFaltaram: db.select().from(palavrasQueFaltaram).orderBy(NA_ORDEM).all(),
    estadoDoApp: db.select().from(estadoDoApp).orderBy(NA_ORDEM).all(),
  };
}

/** Os caminhos de foto e gravação que o banco cita, sem repetir. */
export function caminhosDeMidia(): string[] {
  const dosCartoes = db.select({ foto: cartoes.arteUri, voz: cartoes.vozUri }).from(cartoes).all();
  const dosPerfis = db.select({ avatar: perfis.avatar }).from(perfis).all();
  const todos = [
    ...dosCartoes.flatMap(({ foto, voz }) => [foto, voz]),
    ...dosPerfis.map(({ avatar }) => avatar),
  ];
  return [...new Set(todos.filter((caminho) => caminho !== null))];
}

/**
 * Quantas linhas entram por comando. O histórico tem milhares, e uma a uma a tela
 * ficaria parada. O SQLite antigo aceita 999 valores, e o cartão tem 14 colunas.
 */
const LOTE = 50;

type Transacao = Parameters<Parameters<typeof db.transaction>[0]>[0];

function inserir<T extends SQLiteTable>(
  tx: Transacao,
  tabela: T,
  linhas: readonly T['$inferInsert'][],
): void {
  for (let i = 0; i < linhas.length; i += LOTE) {
    tx.insert(tabela)
      .values(linhas.slice(i, i + LOTE))
      .run();
  }
}

/**
 * Troca tudo o que está no banco pelo conteúdo da cópia. Entra inteiro ou não entra.
 *
 * `caminhos` diz onde cada mídia da cópia foi gravada neste aparelho.
 */
export function substituirTudo(
  { tabelas, perfilAtivo }: Pick<Manifesto, 'tabelas' | 'perfilAtivo'>,
  caminhos: ReadonlyMap<string, string>,
): void {
  const caminhoDe = (nome: string | null): string | null => {
    if (nome === null) return null;
    const caminho = caminhos.get(nome);
    if (!caminho) throw new Error(`Mídia sem arquivo: ${nome}`);
    return caminho;
  };

  db.transaction((tx) => {
    // Dos filhos para os pais. `plano` fica.
    [
      cartoes,
      pranchas,
      ajustes,
      usoDiario,
      frasesDiarias,
      palavrasQueFaltaram,
      perfis,
      estadoDoApp,
    ].forEach((tabela) => tx.delete(tabela).run());

    inserir(
      tx,
      perfis,
      tabelas.perfis.map(({ fotoDoAvatar, ...perfil }) => ({
        ...perfil,
        avatar: caminhoDe(fotoDoAvatar) ?? perfil.avatar,
      })),
    );
    inserir(tx, pranchas, tabelas.pranchas);
    inserir(
      tx,
      cartoes,
      tabelas.cartoes.map(({ foto, gravacao, ...cartao }) => ({
        ...cartao,
        arteTipo: foto ? 'foto' : 'ilustracao',
        arteUri: caminhoDe(foto),
        vozTipo: gravacao ? 'gravada' : 'sintetizada',
        vozUri: caminhoDe(gravacao),
      })),
    );
    inserir(
      tx,
      ajustes,
      tabelas.ajustes.map(({ gradeEmVigor: _soNaCopia, ...doPerfil }) => doPerfil),
    );
    inserir(tx, usoDiario, tabelas.usoDiario);
    inserir(tx, frasesDiarias, tabelas.frasesDiarias);
    inserir(tx, palavrasQueFaltaram, tabelas.palavrasQueFaltaram);
    inserir(
      tx,
      estadoDoApp,
      tabelas.marcas.map(({ perfilId, nome, valor }) => ({ chave: `${nome}:${perfilId}`, valor })),
    );
    definirPerfilAtivo(perfilAtivo, tx);
  });
}
