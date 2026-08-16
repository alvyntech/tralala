/**
 * Regra de acesso aos cartões — §6 do PRD.
 *
 * Função pura de propósito: ela é o coração comercial do produto e precisa ser
 * testável sem banco, sem tela e sem relógio real. Toda data entra por
 * parâmetro.
 *
 * A regra em uma frase: nada que a criança já usa desaparece.
 */

import type { AcessoAoCartao, Cartao, Conceito, SituacaoDoPlano } from './tipos';

/** §6.2: três dias DISTINTOS de uso liberam o cartão para sempre. */
export const DIAS_PARA_CONQUISTAR = 3;

/** MO1: o primeiro mês é completo e gratuito. */
export const DIAS_DO_PERIODO_GRATUITO = 30;

/** MO9: falha de pagamento não restringe nada de imediato. */
export const DIAS_DE_TOLERANCIA = 7;

export interface EntradaDeAcesso {
  readonly plano: SituacaoDoPlano;
  /** Dias distintos de uso por conceito, vindos do registro (RF20). */
  readonly diasDeUsoPorConceito: ReadonlyMap<Conceito, number>;
}

/**
 * Decide se um cartão está liberado e por quê. O "porquê" alimenta os textos do
 * modo cuidador — sem ele, o cuidador vê um cadeado e não entende a regra.
 */
export function avaliarAcesso(cartao: Cartao, entrada: EntradaDeAcesso): AcessoAoCartao {
  const { plano, diasDeUsoPorConceito } = entrada;

  if (plano.tipo === 'assinante') {
    return { liberado: true, motivo: 'assinatura' };
  }
  if (plano.tipo === 'periodo-gratuito') {
    return { liberado: true, motivo: 'periodo-gratuito' };
  }
  if (plano.tipo === 'tolerancia') {
    return { liberado: true, motivo: 'tolerancia' };
  }

  // MO8: cartão criado pela família nunca é apagado nem bloqueado no downgrade.
  if (cartao.personalizado) {
    return { liberado: true, motivo: 'personalizado' };
  }

  // MO3: uma necessidade básica de cada tipo fica livre para sempre.
  if (cartao.basico) {
    return { liberado: true, motivo: 'necessidade-basica' };
  }

  // §6.2: vocabulário conquistado.
  const dias = diasDeUsoPorConceito.get(cartao.conceito) ?? 0;
  if (dias >= DIAS_PARA_CONQUISTAR) {
    return { liberado: true, motivo: 'vocabulario-conquistado' };
  }

  return { liberado: false, motivo: 'bloqueado' };
}

/** Quantos dias distintos ainda faltam para o cartão ficar livre para sempre. */
export function diasParaConquistar(diasDistintos: number): number {
  return Math.max(0, DIAS_PARA_CONQUISTAR - diasDistintos);
}

export function conquistado(diasDistintos: number): boolean {
  return diasDistintos >= DIAS_PARA_CONQUISTAR;
}

/** Texto curto que explica o motivo do acesso, para o painel do cuidador. */
export function explicarAcesso(acesso: AcessoAoCartao): string {
  switch (acesso.motivo) {
    case 'periodo-gratuito':
      return 'Liberado pelo primeiro mês gratuito.';
    case 'assinatura':
      return 'Liberado pela assinatura.';
    case 'tolerancia':
      return 'Liberado — o pagamento falhou, mas nada foi restrito ainda.';
    case 'necessidade-basica':
      return 'Necessidade básica: livre em qualquer plano.';
    case 'vocabulario-conquistado':
      return 'Conquistado: usado em 3 dias diferentes, livre para sempre.';
    case 'personalizado':
      return 'Cartão da família: fica no aparelho, em qualquer plano.';
    case 'bloqueado':
      return 'Faz parte do plano completo.';
  }
}
