/**
 * De qual conjunto sai o desenho. `original` e conceito sem cena no conjunto devolvem
 * `null`, e `Ilustracao` usa o desenho de sempre.
 */

import type { ReactElement } from 'react';

import type { Conceito, Personagem } from '@/domain/tipos';
import { dani } from './dani';
import { lia } from './lia';
import { teo } from './teo';

type Cenas = Readonly<Record<Conceito, () => ReactElement>>;

const CONJUNTOS: Readonly<Record<Exclude<Personagem, 'original'>, Cenas>> = { teo, lia, dani };

export function cenaDoPersonagem(conceito: Conceito, personagem: Personagem) {
  if (personagem === 'original') return null;
  const cenas = CONJUNTOS[personagem];
  // `hasOwn`: o conceito de um cartão da família é texto livre.
  return Object.hasOwn(cenas, conceito) ? cenas[conceito]! : null;
}
