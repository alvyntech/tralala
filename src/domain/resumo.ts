/**
 * O registro contado em palavras — RF21, sem tom de avaliação (PRD v7 §0 e §8.2).
 *
 * O cuidador quer entender o que a criança quis dizer, e quando. Por isso nada aqui
 * conta toques, compara dias ou elogia: "pediu água 40 vezes, mais que ontem" vira
 * nota para a criança. As contagens continuam gravadas e saem no CSV.
 *
 * As palavras chegam na ordem das pranchas e ficam nela. Ordenar pelo uso seria
 * um ranking.
 */

import { fraseDoConceito } from './catalogo';
import { juntar } from './texto';
import type { DataISO, PalavraNoRegistro } from './tipos';

export type Periodo = 'hoje' | 'semana';

const QUANDO: Record<Periodo, string> = { hoje: 'hoje', semana: 'nos últimos 7 dias' };
const DO_PERIODO: Record<Periodo, string> = { hoje: 'de hoje', semana: 'dos últimos 7 dias' };

/** Dia sem uso não é falha: a criança se comunica também sem o app. */
function semRegistro(periodo: Periodo): string {
  return `O registro ${DO_PERIODO[periodo]} está em branco. A criança pode ter se comunicado de outros jeitos.`;
}

/** Duas palavras podem ter o mesmo texto; ler "PAUSA e PAUSA" não ajuda ninguém. */
const semRepetir = (textos: readonly string[]) => [...new Set(textos)];

export function palavrasNoPeriodo(
  registro: readonly PalavraNoRegistro[],
  datas: readonly DataISO[],
): PalavraNoRegistro[] {
  return registro.filter(({ dias }) => dias.some((dia) => datas.includes(dia)));
}

/** A frase do painel: "Hoje apareceram QUERO ÁGUA e PAUSA." */
export function palavrasDeHoje(palavras: readonly PalavraNoRegistro[]): string {
  const rotulos = semRepetir(palavras.map(({ rotulo }) => rotulo));
  if (rotulos.length === 0) return semRegistro('hoje');
  return `Hoje ${rotulos.length === 1 ? 'apareceu' : 'apareceram'} ${juntar(rotulos)}.`;
}

/** O texto que o cuidador copia e manda para a fonoaudióloga. */
export function montarResumo(
  palavras: readonly PalavraNoRegistro[],
  nomeDaCrianca: string,
  periodo: Periodo,
): string {
  if (palavras.length === 0) return semRegistro(periodo);

  const frases = palavras.map(({ conceito, rotulo }) => fraseDoConceito(conceito, rotulo));
  return `${nomeDaCrianca.trim() || 'A criança'}, ${QUANDO[periodo]}: ${juntar(semRepetir(frases))}.`;
}

export interface PalavrasDoDia {
  readonly data: DataISO;
  readonly rotulos: readonly string[];
}

/** Só os dias com registro: um dia vazio na lista pareceria uma falta. */
export function palavrasPorDia(
  registro: readonly PalavraNoRegistro[],
  datas: readonly DataISO[],
): PalavrasDoDia[] {
  return datas
    .map((data) => ({
      data,
      rotulos: semRepetir(palavrasNoPeriodo(registro, [data]).map(({ rotulo }) => rotulo)),
    }))
    .filter(({ rotulos }) => rotulos.length > 0);
}
