/**
 * O que o adulto lê quando chegam palavras novas: quais são e onde estão.
 *
 * Só o cuidador vê isto. Na prancha da criança, as palavras aparecem sem aviso.
 */

import { lugarDoCartao } from './grade';
import type { Cartao, Conceito, Prancha } from './tipos';

export interface AvisoDePalavras {
  readonly titulo: string;
  readonly texto: string;
}

function juntar(rotulos: readonly string[]): string {
  return rotulos.length > 1
    ? `${rotulos.slice(0, -1).join(', ')} e ${rotulos.at(-1)}`
    : (rotulos[0] ?? '');
}

/**
 * `null` quando não há o que contar: nada chegou, ou o adulto já achou as palavras
 * e as ocultou. A página sai da grade atual, e numa grade pequena as palavras
 * podem se dividir em duas.
 */
export function avisoDePalavrasNovas(
  pranchas: readonly Prancha[],
  conceitos: readonly Conceito[],
  capacidade: number,
): AvisoDePalavras | null {
  const ehNova = (cartao: Cartao) =>
    !cartao.personalizado && !cartao.oculto && conceitos.includes(cartao.conceito);

  // Todas chegam na mesma prancha, e o app não muda cartão de prancha.
  const prancha = pranchas.find(({ cartoes }) => cartoes.some(ehNova));
  if (!prancha) return null;

  const porPagina = new Map<number, string[]>();
  prancha.cartoes.filter(ehNova).forEach((cartao) => {
    const pagina = lugarDoCartao(prancha.cartoes, cartao.id, capacidade)!.pagina;
    porPagina.set(pagina, [...(porPagina.get(pagina) ?? []), cartao.rotulo]);
  });

  const onde = [...porPagina].map(
    ([pagina, rotulos]) =>
      `${juntar(rotulos)} ${rotulos.length > 1 ? 'estão' : 'está'} na página ${pagina}.`,
  );
  const comoChegar = Math.max(...porPagina.keys()) > 1 ? ' Para chegar lá, toque na seta →.' : '';

  return {
    titulo: `Palavras novas em ${prancha.nome}`,
    texto: `${onde.join(' ')}${comoChegar} Os outros cartões não mudaram de lugar.`,
  };
}
