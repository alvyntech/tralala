/**
 * Quem aparece nos desenhos da prancha (ADR 0003).
 *
 * O gênero só existe aqui, entre a resposta do adulto e o personagem que ela sugere.
 * Ele não vai para o banco, para a cópia nem para o registro.
 */

import type { Personagem } from './tipos';

export const PERSONAGENS: readonly Personagem[] = ['teo', 'lia', 'dani', 'original'];

export const NOME_DO_PERSONAGEM: Readonly<Record<Personagem, string>> = {
  teo: 'Téo',
  lia: 'Lia',
  dani: 'Dani',
  original: 'Original',
};

export type Genero = 'menino' | 'menina';

/** Dani não sai de nenhuma resposta: a família o escolhe na tela Personagem. */
export function personagemInicial(genero: Genero | null): Personagem {
  if (genero === 'menino') return 'teo';
  if (genero === 'menina') return 'lia';
  return 'original';
}

/** O que veio do banco ou de um endereço. O que não é conhecido vira o original. */
export function paraPersonagem(valor: string | undefined): Personagem {
  return PERSONAGENS.find((personagem) => personagem === valor) ?? 'original';
}
