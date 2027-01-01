/**
 * Primeira abertura: cria o perfil e semeia o catálogo.
 *
 * RF14: uso imediato sem conta — o app abre direto numa prancha funcional. Não
 * existe onboarding, não existe tela de boas-vindas. Isso acontece aqui, antes
 * do primeiro render.
 */

import { and, asc, eq, max } from 'drizzle-orm';

import {
  CATALOGO,
  PALAVRAS_NOVAS,
  type DefinicaoDeCartao,
  type DefinicaoDePrancha,
} from '@/domain/catalogo';
import type { Personagem } from '@/domain/tipos';
import { novoId } from '@/lib/id';
import { db } from './db/client';
import { cartoes, perfis, pranchas } from './db/schema';
import { criarAjustes, garantirAjustes } from './repositorios/ajustes.repo';
import { jaRecebeuPalavrasNovas, marcarEntrega } from './repositorios/palavras-novas.repo';
import { definirPerfilAtivo, listarPerfis, perfilAtivoId } from './repositorios/perfil.repo';
import { deixarPergunta } from './repositorios/personagem.repo';

/** A linha de um cartão do catálogo, ainda sem nada da família. */
function linhaDoCatalogo(
  { categoria }: DefinicaoDePrancha,
  cartao: DefinicaoDeCartao,
  pranchaId: string,
  posicao: number,
): typeof cartoes.$inferInsert {
  return {
    id: novoId(),
    pranchaId,
    conceito: cartao.conceito,
    rotulo: cartao.rotulo,
    categoria,
    arteTipo: 'ilustracao',
    vozTipo: 'sintetizada',
    posicao,
    oculto: false,
    basico: cartao.basico ?? false,
    personalizado: false,
  };
}

/** Semeia as 4 pranchas e todos os cartões do catálogo para um perfil. */
export function semearCatalogo(perfilId: string): void {
  db.transaction((tx) => {
    CATALOGO.forEach((prancha, indiceDaPrancha) => {
      const pranchaId = novoId();

      tx.insert(pranchas)
        .values({
          id: pranchaId,
          perfilId,
          nome: prancha.nome,
          categoria: prancha.categoria,
          ordem: indiceDaPrancha,
        })
        .run();

      prancha.cartoes.forEach((cartao, indiceDoCartao) => {
        tx.insert(cartoes)
          .values(linhaDoCatalogo(prancha, cartao, pranchaId, indiceDoCartao))
          .run();
      });
    });

    // Quem nasce com as palavras novas não as recebe de novo na próxima abertura,
    // e não há mudança para contar ao adulto.
    marcarEntrega(tx, perfilId, []);
  });
}

/**
 * Entrega as palavras novas a um perfil criado antes delas, uma única vez. Elas
 * entram depois do último cartão, contando os ocultos, e nenhum outro é tocado:
 * a criança achou cada palavra pelo lugar.
 *
 * Fica de fora a palavra que o perfil já tem em qualquer prancha, porque a família
 * a criou. Dois cartões com o mesmo conceito somariam o uso um do outro.
 *
 * Sem a prancha Falar, nada acontece e nada é marcado: criar uma prancha mudaria a
 * barra que a criança usa. Se ela voltar um dia, a entrega acontece então.
 */
export function entregarPalavrasNovas(perfilId: string): void {
  db.transaction((tx) => {
    if (jaRecebeuPalavrasNovas(tx, perfilId)) return;

    // Pela categoria, e não pelo nome, que pode ser trocado.
    const prancha = tx
      .select({ id: pranchas.id })
      .from(pranchas)
      .where(and(eq(pranchas.perfilId, perfilId), eq(pranchas.categoria, 'nucleo')))
      .orderBy(asc(pranchas.ordem))
      .get();
    const definicao = CATALOGO.find(({ categoria }) => categoria === 'nucleo');
    if (!prancha || !definicao) return;

    const existentes = tx
      .select({ conceito: cartoes.conceito })
      .from(cartoes)
      .innerJoin(pranchas, eq(cartoes.pranchaId, pranchas.id))
      .where(eq(pranchas.perfilId, perfilId))
      .all()
      .map(({ conceito }) => conceito);
    const faltam = definicao.cartoes.filter(
      ({ conceito }) => PALAVRAS_NOVAS.includes(conceito) && !existentes.includes(conceito),
    );

    const ultima = tx
      .select({ posicao: max(cartoes.posicao) })
      .from(cartoes)
      .where(eq(cartoes.pranchaId, prancha.id))
      .get();
    const livre = (ultima?.posicao ?? -1) + 1;

    faltam.forEach((cartao, indice) => {
      tx.insert(cartoes)
        .values(linhaDoCatalogo(definicao, cartao, prancha.id, livre + indice))
        .run();
    });

    marcarEntrega(
      tx,
      perfilId,
      faltam.map(({ conceito }) => conceito),
    );
  });
}

/**
 * Garante que existe um perfil ativo com prancha pronta.
 * Idempotente: rodar duas vezes não duplica nada.
 */
export function prepararPrimeiraAbertura(): string {
  const existentes = listarPerfis();

  if (existentes.length === 0) {
    const id = novoId();
    db.insert(perfis).values({ id, nome: '' }).run();
    semearCatalogo(id);
    criarAjustes(id);
    deixarPergunta(id);
    definirPerfilAtivo(id);
    return id;
  }

  existentes.forEach(({ id }) => {
    try {
      entregarPalavrasNovas(id);
    } catch {
      // Sem as palavras novas a prancha de sempre ainda fala, e um erro aqui
      // deixaria a criança sem nenhuma. A transação desfez tudo, e a próxima
      // abertura tenta de novo.
    }
  });

  const ativo = perfilAtivoId();
  const valido = ativo && existentes.some((perfil) => perfil.id === ativo);
  const escolhido = valido ? ativo : existentes[0]!.id;

  if (!valido) definirPerfilAtivo(escolhido);
  garantirAjustes(escolhido);

  return escolhido;
}

/** Cria um perfil novo já com o catálogo semeado e o personagem que o adulto indicou. */
export function criarPerfilComCatalogo(nome: string, personagem?: Personagem): string {
  const id = novoId();
  db.insert(perfis).values({ id, nome }).run();
  semearCatalogo(id);
  criarAjustes(id, personagem);
  return id;
}
