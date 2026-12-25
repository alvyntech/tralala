/**
 * Situação da assinatura — §6.1 do PRD.
 *
 * O entitlement fica em cache local e funciona offline (RF18). O cálculo
 * só olha datas gravadas no aparelho; a rede, quando existir, apenas atualiza
 * essas datas.
 *
 * Nada aqui decide se um cartão fala. Todo cartão fala sempre, em qualquer
 * situação de plano (PRD v7, RF05) — o plano só alcança recursos do adulto.
 */

import { diferencaEmDias, hoje, somarDias } from '@/lib/datas';
import type { DataISO, SituacaoDoPlano } from './tipos';

/** MO1: o primeiro mês é gratuito. */
export const DIAS_DO_PERIODO_GRATUITO = 30;

/** MO9: prazo para resolver uma falha de pagamento. */
export const DIAS_DE_TOLERANCIA = 7;

/** Preço da assinatura, em reais (MO2). Cobrado só por IAP (MO5). */
export const PRECO_MENSAL = 5;

export interface RegistroDoPlano {
  /** Dia em que o app foi instalado — início do mês gratuito. */
  readonly instaladoEm: DataISO;
  /** Assinatura ativa confirmada pela loja. */
  readonly assinaturaAtiva: boolean;
  /** Próxima renovação conhecida, quando a loja informa. */
  readonly renovaEm: DataISO | null;
  /** Dia em que a cobrança falhou. Dispara a tolerância de MO9. */
  readonly pagamentoFalhouEm: DataISO | null;
}

export function situacaoDoPlano(
  registro: RegistroDoPlano,
  hojeISO: DataISO = hoje(),
): SituacaoDoPlano {
  if (registro.assinaturaAtiva) {
    return { tipo: 'assinante', renovaEm: registro.renovaEm };
  }

  // MO9: tolerância antes de encerrar a assinatura.
  if (registro.pagamentoFalhouEm) {
    const fimDaTolerancia = somarDias(registro.pagamentoFalhouEm, DIAS_DE_TOLERANCIA);
    if (diferencaEmDias(hojeISO, fimDaTolerancia) >= 0) {
      return { tipo: 'tolerancia', terminaEm: fimDaTolerancia };
    }
  }

  // MO1: primeiro mês gratuito, sem cartão de crédito.
  const fimDoPeriodo = somarDias(registro.instaladoEm, DIAS_DO_PERIODO_GRATUITO);
  const diasRestantes = diferencaEmDias(hojeISO, fimDoPeriodo);
  if (diasRestantes >= 0) {
    return { tipo: 'periodo-gratuito', terminaEm: fimDoPeriodo, diasRestantes };
  }

  return { tipo: 'gratuito' };
}

/** Frase curta de status para o modo cuidador. */
export function descreverPlano(situacao: SituacaoDoPlano): string {
  switch (situacao.tipo) {
    case 'periodo-gratuito':
      if (situacao.diasRestantes === 0) return 'Último dia do mês gratuito.';
      if (situacao.diasRestantes === 1) return 'Falta 1 dia do mês gratuito.';
      return `Faltam ${situacao.diasRestantes} dias do mês gratuito.`;
    case 'assinante':
      return 'Assinatura ativa.';
    case 'tolerancia':
      return 'O pagamento não passou. Os cartões continuam falando.';
    case 'gratuito':
      return 'Plano gratuito. Todos os cartões falam.';
  }
}

/**
 * Se a mensagem discreta da assinatura deve aparecer no modo cuidador (MO2).
 * Nunca aparece no modo criança (MO7) — quem chama isto já está atrás do PIN.
 */
export function deveConvidarParaAssinar(situacao: SituacaoDoPlano): boolean {
  return situacao.tipo !== 'assinante';
}
