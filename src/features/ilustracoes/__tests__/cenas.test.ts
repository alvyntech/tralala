/** Conceito do catálogo sem cena vira só a inicial no cartão, sem nenhum erro. */

import { expect, it, vi } from 'vitest';

import { DEFINICAO_POR_CONCEITO } from '@/domain/catalogo';
import { CONCEITOS_ILUSTRADOS } from '../personagem/cenas';

vi.mock('react-native-svg', () => ({
  Circle: 'circle',
  Ellipse: 'ellipse',
  G: 'g',
  Path: 'path',
  Rect: 'rect',
}));

it('todo conceito do catálogo tem o seu desenho', () => {
  expect([...CONCEITOS_ILUSTRADOS].sort()).toEqual([...DEFINICAO_POR_CONCEITO.keys()].sort());
});
