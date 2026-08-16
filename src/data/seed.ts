/**
 * Primeira abertura: cria o perfil, semeia o catálogo e liga o mês gratuito.
 *
 * RF14: uso imediato sem conta — o app abre direto numa prancha funcional. Não
 * existe onboarding, não existe tela de boas-vindas. Isso acontece aqui, antes
 * do primeiro render.
 */

import { CATALOGO } from '@/domain/catalogo';
import { novoId } from '@/lib/id';
import { db } from './db/client';
import { cartoes, perfis, pranchas } from './db/schema';
import { garantirAjustes } from './repositorios/ajustes.repo';
import { definirPerfilAtivo, listarPerfis, perfilAtivoId } from './repositorios/perfil.repo';
import { garantirPlano } from './repositorios/plano.repo';

/** Semeia as 4 pranchas e os 24 cartões do catálogo para um perfil. */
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
          .values({
            id: novoId(),
            pranchaId,
            conceito: cartao.conceito,
            rotulo: cartao.rotulo,
            categoria: prancha.categoria,
            arteTipo: 'ilustracao',
            vozTipo: 'sintetizada',
            ordem: indiceDoCartao,
            oculto: false,
            basico: cartao.basico ?? false,
            personalizado: false,
          })
          .run();
      });
    });
  });
}

/**
 * Garante que existe um perfil ativo com prancha pronta.
 * Idempotente: rodar duas vezes não duplica nada.
 */
export function prepararPrimeiraAbertura(): string {
  garantirPlano();

  const existentes = listarPerfis();

  if (existentes.length === 0) {
    const id = novoId();
    db.insert(perfis).values({ id, nome: '' }).run();
    semearCatalogo(id);
    garantirAjustes(id);
    definirPerfilAtivo(id);
    return id;
  }

  const ativo = perfilAtivoId();
  const valido = ativo && existentes.some((perfil) => perfil.id === ativo);
  const escolhido = valido ? ativo : existentes[0]!.id;

  if (!valido) definirPerfilAtivo(escolhido);
  garantirAjustes(escolhido);

  return escolhido;
}

/** Cria um perfil novo já com o catálogo semeado (recurso de assinatura, MO4). */
export function criarPerfilComCatalogo(nome: string): string {
  const id = novoId();
  db.insert(perfis).values({ id, nome }).run();
  semearCatalogo(id);
  garantirAjustes(id);
  return id;
}
