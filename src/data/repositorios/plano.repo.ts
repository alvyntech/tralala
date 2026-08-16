/**
 * Entitlement local (RF18).
 *
 * A cobrança é exclusivamente por In-App Purchase (MO5) — este repositório
 * guarda só o RESULTADO que a loja informa. Enquanto a integração com
 * RevenueCat/StoreKit não existe (v1.1 do roadmap), `simularAssinatura` faz o
 * papel da loja para a tela de assinatura funcionar de ponta a ponta.
 */

import { eq } from 'drizzle-orm';

import { db } from '../db/client';
import { plano } from '../db/schema';
import { hoje, somarDias } from '@/lib/datas';
import type { RegistroDoPlano } from '@/domain/plano';

const LINHA_UNICA = 1;

export function garantirPlano(): void {
  db.insert(plano)
    .values({ id: LINHA_UNICA, instaladoEm: hoje(), assinaturaAtiva: false })
    .onConflictDoNothing()
    .run();
}

export function lerPlano(): RegistroDoPlano {
  const linha = db.select().from(plano).where(eq(plano.id, LINHA_UNICA)).get();

  if (!linha) {
    return {
      instaladoEm: hoje(),
      assinaturaAtiva: false,
      renovaEm: null,
      pagamentoFalhouEm: null,
    };
  }

  return {
    instaladoEm: linha.instaladoEm,
    assinaturaAtiva: linha.assinaturaAtiva,
    renovaEm: linha.renovaEm,
    pagamentoFalhouEm: linha.pagamentoFalhouEm,
  };
}

/**
 * Grava o que a loja respondeu. Só é chamado com resposta confirmada — sem
 * rede, o valor anterior continua valendo e o acesso já concedido não cai
 * (MO9 e RF18).
 */
export function gravarEntitlement(dados: {
  assinaturaAtiva: boolean;
  renovaEm: string | null;
  pagamentoFalhouEm: string | null;
}): void {
  db.update(plano)
    .set({ ...dados, sincronizadoEm: hoje() })
    .where(eq(plano.id, LINHA_UNICA))
    .run();
}

/** Simulação de compra até a integração de IAP entrar (roadmap v1.1). */
export function simularAssinatura(): void {
  gravarEntitlement({
    assinaturaAtiva: true,
    renovaEm: somarDias(hoje(), 30),
    pagamentoFalhouEm: null,
  });
}

export function simularCancelamento(): void {
  gravarEntitlement({ assinaturaAtiva: false, renovaEm: null, pagamentoFalhouEm: null });
}

/** Só para testar a regra de tolerância (MO9) durante o desenvolvimento. */
export function simularFalhaDePagamento(): void {
  gravarEntitlement({ assinaturaAtiva: false, renovaEm: null, pagamentoFalhouEm: hoje() });
}
