/** A página da web que o sistema transforma em PDF. Tudo vai dentro dela: nada vem da rede. */

import { createElement } from 'react';

import { fonte } from '@/design-system/tokens';
import { emCinza, type Folha } from '@/domain/folha';
import { FolhaDesenhada, type AparenciaDaFolha, type FotoDoCartao } from './FolhaDesenhada';
import { desmontar, emTexto } from './svg';

export interface DadosDoDocumento {
  readonly folhas: readonly Folha[];
  readonly aparencia: AparenciaDaFolha;
  readonly fotoDe: FotoDoCartao;
  /** Os arquivos da letra, em base64, pelo peso. */
  readonly letras: Readonly<Record<number, string>>;
}

/** A árvore da folha, já em cinza quando for o caso. Serve à prévia e ao documento. */
export function desenharFolha(folha: Folha, aparencia: AparenciaDaFolha, fotoDe: FotoDoCartao) {
  return desmontar(
    createElement(FolhaDesenhada, { folha, aparencia, fotoDe }),
    aparencia.pretoEBranco ? emCinza : (cor) => cor,
  );
}

export function montarDocumento({ folhas, aparencia, fotoDe, letras }: DadosDoDocumento): string {
  const deitada = folhas.some(({ largura, altura }) => largura > altura);
  const familias = Object.entries(letras)
    .map(
      ([peso, base64]) =>
        `@font-face{font-family:${fonte.familia};font-weight:${peso};src:url(data:font/ttf;base64,${base64})}`,
    )
    .join('');
  // A altura vem do `viewBox`. Cada sistema mede a página em uma unidade, e só a largura
  // cheia dá o mesmo resultado nos dois.
  const estilo = `${familias}@page{size:A4 ${deitada ? 'landscape' : 'portrait'};margin:0}
html,body{margin:0;padding:0}
svg{display:block;width:100%;height:auto;break-inside:avoid}
svg+svg{break-before:page}`;
  const corpo = folhas
    .map((folha) => emTexto(desenharFolha(folha, aparencia, fotoDe)))
    .join('')
    .replaceAll('height="100%"', '');

  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>${estilo}</style></head><body>${corpo}</body></html>`;
}
