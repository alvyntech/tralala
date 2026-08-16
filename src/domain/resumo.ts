/**
 * Resumos em linguagem natural — RF21.
 *
 * O cuidador não quer um gráfico: quer a frase que ele manda para a
 * fonoaudióloga às 22h. "Pediu água 40 vezes" resolve; uma barra azul não.
 * Por isso o texto vem antes do número em toda a tela de resumo.
 */

import { fraseDoConceito } from './catalogo';
import type { Conceito, DataISO } from './tipos';

export interface ToquesAgregados {
  readonly conceito: Conceito;
  readonly rotulo: string;
  readonly toques: number;
}

export interface DadosDoResumo {
  /** Toques somados no período, já ordenados do mais usado para o menos. */
  readonly porCartao: readonly ToquesAgregados[];
  /** Frases montadas e reproduzidas no período. */
  readonly frasesMontadas: number;
  /** Nome da criança; vazio vira "A criança". */
  readonly nomeDaCrianca: string;
}

export interface Resumo {
  readonly texto: string;
  readonly totalDeToques: number;
  readonly cartoesDiferentes: number;
  readonly frasesMontadas: number;
  readonly vazio: boolean;
}

function vezes(n: number): string {
  return `${n} ${n === 1 ? 'vez' : 'vezes'}`;
}

function quem(nome: string): string {
  const limpo = nome.trim();
  return limpo.length > 0 ? limpo : 'A criança';
}

/**
 * Monta o resumo do período. `quando` entra na frase como está: "hoje",
 * "nos últimos 7 dias".
 */
export function montarResumo(dados: DadosDoResumo, quando: string): Resumo {
  const { porCartao, frasesMontadas, nomeDaCrianca } = dados;
  const totalDeToques = porCartao.reduce((soma, item) => soma + item.toques, 0);

  if (porCartao.length === 0) {
    return {
      texto: `${quem(nomeDaCrianca)} não usou nenhum cartão ${quando}.`,
      totalDeToques: 0,
      cartoesDiferentes: 0,
      frasesMontadas,
      vazio: true,
    };
  }

  const partes = porCartao.map(
    (item) => `${fraseDoConceito(item.conceito, item.rotulo)} ${vezes(item.toques)}`,
  );

  const complementoDeFrases =
    frasesMontadas > 0
      ? ` e ${frasesMontadas} ${frasesMontadas === 1 ? 'frase montada' : 'frases montadas'}`
      : '';

  const texto =
    `${quem(nomeDaCrianca)} ${quando}: ${partes.join(', ')}. ` +
    `No total, ${vezes(totalDeToques)} em ${porCartao.length} ` +
    `${porCartao.length === 1 ? 'cartão diferente' : 'cartões diferentes'}${complementoDeFrases}.`;

  return {
    texto,
    totalDeToques,
    cartoesDiferentes: porCartao.length,
    frasesMontadas,
    vazio: false,
  };
}

export interface ToquesPorDia {
  readonly data: DataISO;
  readonly toques: number;
}

/**
 * Lê a tendência da semana em uma frase. Compara os 3 dias mais recentes com os
 * 3 anteriores — janela curta o bastante para o cuidador reconhecer o que
 * aconteceu, longa o bastante para não oscilar com um dia atípico.
 */
export function lerTendencia(porDia: readonly ToquesPorDia[]): string | null {
  if (porDia.length < 6) return null;

  const recentes = porDia.slice(0, 3).reduce((s, d) => s + d.toques, 0);
  const anteriores = porDia.slice(3, 6).reduce((s, d) => s + d.toques, 0);

  if (recentes === 0 && anteriores === 0) return null;
  if (anteriores === 0) return 'O uso começou nestes últimos dias.';

  const variacao = (recentes - anteriores) / anteriores;
  if (variacao > 0.25) return 'O uso está subindo em relação aos dias anteriores.';
  if (variacao < -0.25) return 'O uso está caindo em relação aos dias anteriores.';
  return 'O uso está estável em relação aos dias anteriores.';
}
