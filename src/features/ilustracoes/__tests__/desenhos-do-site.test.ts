/**
 * Os desenhos de `site/desenhos` são os do app, exportados daqui. Mudou uma cena,
 * este teste falha até alguém atualizar os arquivos com
 * `npm test -- -u desenhos-do-site`.
 */

import { createElement, type ReactNode } from 'react';
// @ts-expect-error O app não usa react-dom, e os tipos dele não estão instalados.
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';

import { CATALOGO } from '@/domain/catalogo';
import { Ilustracao } from '../Ilustracao';

vi.mock('react-native', () => ({ View: 'div' }));
vi.mock('expo-image', () => ({ Image: 'img' }));
vi.mock('react-native-svg', () => ({
  // Sozinho num arquivo, o SVG precisa dizer que é SVG.
  default: ({ children, viewBox }: { children: ReactNode; viewBox: string }) =>
    createElement('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox }, children),
  Circle: 'circle',
  Ellipse: 'ellipse',
  G: 'g',
  Path: 'path',
  Rect: 'rect',
  Text: 'text',
}));

const TODOS = CATALOGO.flatMap(({ categoria, cartoes }) =>
  cartoes.map(({ conceito }) => ({ conceito, categoria })),
);

it.each(TODOS)('o desenho de $conceito no site é o do app', async ({ conceito, categoria }) => {
  const svg = renderToStaticMarkup(
    createElement(Ilustracao, { arte: { tipo: 'ilustracao', conceito }, categoria }),
  );
  await expect(`${svg}\n`).toMatchFileSnapshot(`../../../../site/desenhos/${conceito}.svg`);
});
