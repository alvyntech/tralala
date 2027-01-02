/**
 * O mesmo desenho, na tela e no papel.
 *
 * O app desenha com `react-native-svg`, e o PDF sai de uma página da web, que só lê SVG
 * em texto. Aqui a árvore de componentes vira esse texto, sem uma segunda versão dos
 * desenhos. Só funciona com componente sem hook, e o teste passa por todas as cenas.
 */

import { Children, Fragment, cloneElement, createElement, isValidElement } from 'react';
import type { ReactElement, ReactNode } from 'react';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  FeColorMatrix,
  Filter,
  G,
  Image,
  Path,
  Rect,
  Text,
} from 'react-native-svg';

type Props = Readonly<Record<string, unknown>> & { readonly children?: ReactNode };

const ETIQUETAS = new Map<unknown, string>([
  [Svg, 'svg'],
  [Circle, 'circle'],
  [ClipPath, 'clipPath'],
  [Defs, 'defs'],
  [Ellipse, 'ellipse'],
  [FeColorMatrix, 'feColorMatrix'],
  [Filter, 'filter'],
  [G, 'g'],
  [Image, 'image'],
  [Path, 'path'],
  [Rect, 'rect'],
  [Text, 'text'],
]);

/** Os que o SVG escreve com maiúscula no meio. Os outros levam hífen: `stroke-width`. */
const COM_MAIUSCULA = new Set(['viewBox', 'preserveAspectRatio']);
/** Só existem no `react-native-svg`: fora dele, o desenho sairia diferente, sem aviso. */
const SO_DO_APP = new Set(['rotation', 'origin', 'originX', 'originY', 'scale', 'translate', 'style']);

const escapar = (texto: string) =>
  texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Troca cada componente pelas peças de SVG dele, com as cores passadas por `mudarCor`. */
export function desmontar(no: ReactNode, mudarCor: (cor: string) => string): ReactNode {
  if (Array.isArray(no)) {
    return createElement(Fragment, null, ...no.map((item) => desmontar(item, mudarCor)));
  }
  if (!isValidElement<Props>(no)) return no;
  const { type, props } = no as ReactElement<Props>;

  if (type !== Fragment && !ETIQUETAS.has(type)) {
    if (typeof type !== 'function') throw new Error('Peça de desenho que não é de SVG.');
    return desmontar((type as (props: Props) => ReactNode)(props), mudarCor);
  }

  const filhos = Children.toArray(props.children).map((filho) => desmontar(filho, mudarCor));
  const cores = Object.fromEntries(
    ['fill', 'stroke'].flatMap((nome) => {
      const cor = props[nome];
      return typeof cor === 'string' ? [[nome, mudarCor(cor)]] : [];
    }),
  );
  return cloneElement(no as ReactElement<Props>, cores, ...filhos);
}

function atributos(props: Props): string {
  return Object.entries(props)
    .filter(([nome, valor]) => nome !== 'children' && valor !== undefined && valor !== null)
    .map(([nome, valor]) => {
      if (SO_DO_APP.has(nome) || typeof valor === 'object' || typeof valor === 'function') {
        throw new Error(`O atributo ${nome} não existe fora do app.`);
      }
      const escrito = COM_MAIUSCULA.has(nome)
        ? nome
        : nome.replace(/[A-Z]/g, (letra) => `-${letra.toLowerCase()}`);
      return ` ${escrito}="${escapar(String(valor))}"`;
    })
    .join('');
}

/** O SVG em texto. */
export function emTexto(no: ReactNode): string {
  if (no === null || no === undefined || typeof no === 'boolean') return '';
  if (typeof no === 'string' || typeof no === 'number') return escapar(String(no));
  if (Array.isArray(no)) return no.map(emTexto).join('');
  if (!isValidElement<Props>(no)) throw new Error('Peça de desenho que não é de SVG.');

  const { type, props } = no;
  const filhos = emTexto(props.children);
  if (type === Fragment) return filhos;
  const etiqueta = ETIQUETAS.get(type);
  if (etiqueta) return `<${etiqueta}${atributos(props)}>${filhos}</${etiqueta}>`;
  if (typeof type !== 'function') throw new Error('Peça de desenho que não é de SVG.');
  return emTexto((type as (props: Props) => ReactNode)(props));
}
