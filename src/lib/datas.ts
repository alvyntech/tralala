/**
 * Datas do registro de uso.
 *
 * Tudo aqui trabalha no fuso do APARELHO, de propósito. O registro responde a
 * "em quantos dias diferentes ela usou este cartão" — e o dia que importa é o
 * dia da casa, não o UTC. `toISOString()` daria o dia errado depois das 21h no
 * horário de Brasília.
 */

import type { DataISO } from '@/domain/tipos';

function doisDigitos(n: number): string {
  return String(n).padStart(2, '0');
}

/** Converte uma `Date` para `AAAA-MM-DD` no fuso local. */
export function paraDataISO(data: Date): DataISO {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

export function hoje(agora: Date = new Date()): DataISO {
  return paraDataISO(agora);
}

/** Soma (ou subtrai, com número negativo) dias a uma data ISO. */
export function somarDias(data: DataISO, dias: number): DataISO {
  const d = deDataISO(data);
  d.setDate(d.getDate() + dias);
  return paraDataISO(d);
}

/** Interpreta `AAAA-MM-DD` como meia-noite local, não como UTC. */
export function deDataISO(data: DataISO): Date {
  const [ano, mes, dia] = data.split('-').map(Number);
  return new Date(ano ?? 1970, (mes ?? 1) - 1, dia ?? 1);
}

/** Diferença em dias inteiros entre duas datas ISO (b - a). */
export function diferencaEmDias(a: DataISO, b: DataISO): number {
  const umDia = 24 * 60 * 60 * 1000;
  return Math.round((deDataISO(b).getTime() - deDataISO(a).getTime()) / umDia);
}

/** Os últimos `n` dias, do mais recente para o mais antigo. */
export function ultimosDias(n: number, agora: Date = new Date()): DataISO[] {
  const base = paraDataISO(agora);
  return Array.from({ length: n }, (_, i) => somarDias(base, -i));
}

/** `2026-08-11` → `11/08`. Formato curto dos gráficos. */
export function paraDiaMes(data: DataISO): string {
  return `${data.slice(8, 10)}/${data.slice(5, 7)}`;
}

/** `2026-08-11` → `11/08/2026`. */
export function paraDataBR(data: DataISO): string {
  return `${data.slice(8, 10)}/${data.slice(5, 7)}/${data.slice(0, 4)}`;
}
