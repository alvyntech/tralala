/**
 * Exportação do registro em CSV — RF23.
 *
 * Separador `;` porque o destino real é o Excel em português, que interpreta
 * `,` como decimal e joga tudo numa coluna só. O arquivo sai do aparelho
 * apenas quando o cuidador manda (RF24).
 *
 * As contagens de toques e de frases só aparecem aqui, nunca nas telas (PRD v7
 * §8.2). Nenhuma coluna pode sair: é o histórico completo da família.
 */

import type { DataISO } from './tipos';

export interface LinhaDeUsoDiario {
  readonly conceito: string;
  readonly rotulo: string;
  readonly data: DataISO;
  readonly toques: number;
}

export interface LinhaDeUsoTotal {
  readonly conceito: string;
  readonly rotulo: string;
  readonly toques: number;
  readonly diasDistintos: number;
}

export interface DadosDoCsv {
  readonly nomeDaCrianca: string;
  readonly geradoEm: DataISO;
  readonly usoDiario: readonly LinhaDeUsoDiario[];
  readonly usoTotal: readonly LinhaDeUsoTotal[];
  readonly frasesPorDia: readonly { data: DataISO; frases: number }[];
  readonly palavrasQueFaltaram: readonly { texto: string; data: DataISO }[];
  readonly resumoDeHoje: string;
  readonly resumoDaSemana: string;
}

/** Um `;` dentro do texto quebraria a coluna; vira vírgula. */
function limpar(texto: string): string {
  return texto.replace(/[;\r\n]+/g, ', ').trim();
}

export function gerarCsv(dados: DadosDoCsv): string {
  const linhas: string[] = [];

  linhas.push(`# Tralala - registro de uso`);
  linhas.push(`# crianca;${limpar(dados.nomeDaCrianca || 'sem nome')}`);
  linhas.push(`# gerado_em;${dados.geradoEm}`);
  linhas.push('');

  linhas.push('conceito;rotulo;data;toques');
  for (const linha of dados.usoDiario) {
    linhas.push([linha.conceito, limpar(linha.rotulo), linha.data, linha.toques].join(';'));
  }
  linhas.push('');

  linhas.push('conceito;rotulo;toques_total;dias_distintos');
  for (const linha of dados.usoTotal) {
    linhas.push(
      [linha.conceito, limpar(linha.rotulo), linha.toques, linha.diasDistintos].join(';'),
    );
  }
  linhas.push('');

  linhas.push('data;frases_montadas');
  for (const linha of dados.frasesPorDia) {
    linhas.push(`${linha.data};${linha.frases}`);
  }
  linhas.push('');

  linhas.push('palavra_que_faltou;data');
  for (const linha of dados.palavrasQueFaltaram) {
    linhas.push(`${limpar(linha.texto)};${linha.data}`);
  }
  linhas.push('');

  linhas.push(`resumo_hoje;${limpar(dados.resumoDeHoje)}`);
  linhas.push(`resumo_7_dias;${limpar(dados.resumoDaSemana)}`);

  return linhas.join('\n');
}

export function nomeDoArquivoCsv(geradoEm: DataISO): string {
  return `tralala-uso-${geradoEm}.csv`;
}

/** Reconhece um CSV de qualquer dia, para o anterior poder ser apagado. */
export function ehArquivoCsv(nome: string): boolean {
  return /^tralala-uso-.*\.csv$/.test(nome);
}
