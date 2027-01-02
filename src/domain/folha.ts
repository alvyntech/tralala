/**
 * A prancha no papel (PRD v7, RF07).
 *
 * Uma folha A4 por página da prancha, com cada cartão na mesma linha e coluna da tela. A
 * divisão em páginas é a de `paginasDaPrancha`, a mesma que a criança vê: a folha só
 * serve se a mão dela for ao mesmo lugar. Por isso a página vazia do meio também sai.
 */

import { paginasDaPrancha, type Grade } from './grade';
import type { Cartao, Prancha } from './tipos';

/**
 * A4 em pontos, com a altura 2 pontos menor: na medida exata, um arredondamento do sistema
 * empurraria uma folha em branco para depois de cada uma.
 */
const EM_PE = { largura: 595, altura: 840 };
const DEITADA = { largura: 842, altura: 593 };

/** Uns 10 mm: quase toda impressora de casa deixa essa borda sem tinta. */
export const MARGEM = 30;
const CABECALHO = 32;
const RODAPE = 20;
/** Folga para quem for recortar os cartões. */
const ESPACO = 11;

export interface LugarNaFolha {
  readonly cartao: Cartao;
  readonly x: number;
  readonly y: number;
  readonly largura: number;
  readonly altura: number;
}

export interface Folha {
  readonly titulo: string;
  readonly numero: number;
  readonly total: number;
  readonly largura: number;
  readonly altura: number;
  /** Só os cartões à vista. Lugar oculto ou sem cartão fica em branco. */
  readonly lugares: readonly LugarNaFolha[];
}

/** Com mais colunas que linhas, a folha deita. Em pé, os cartões ficariam estreitos demais. */
export function tamanhoDaFolha({ colunas, linhas }: Grade): { largura: number; altura: number } {
  return colunas > linhas ? DEITADA : EM_PE;
}

export function folhasDaPrancha(prancha: Prancha, grade: Grade): Folha[] {
  const { colunas, linhas, capacidade } = grade;
  const { largura, altura } = tamanhoDaFolha(grade);
  const larguraDoCartao = (largura - 2 * MARGEM - (colunas - 1) * ESPACO) / colunas;
  const alturaDoCartao =
    (altura - 2 * MARGEM - CABECALHO - RODAPE - (linhas - 1) * ESPACO) / linhas;
  const paginas = paginasDaPrancha(prancha.cartoes, capacidade);

  return paginas.map((pagina, indice) => ({
    titulo: prancha.nome,
    numero: indice + 1,
    total: paginas.length,
    largura,
    altura,
    lugares: pagina.flatMap((cartao, lugar) =>
      cartao
        ? {
            cartao,
            x: MARGEM + (lugar % colunas) * (larguraDoCartao + ESPACO),
            y: MARGEM + CABECALHO + Math.floor(lugar / colunas) * (alturaDoCartao + ESPACO),
            largura: larguraDoCartao,
            altura: alturaDoCartao,
          }
        : [],
    ),
  }));
}

export function creditosDaFolha(temFotos: boolean): string {
  return [
    'Ilustrações © Alvyn Tech',
    'Todos os direitos reservados',
    ...(temFotos ? ['Fotos da família'] : []),
    'Nunito (SIL OFL 1.1)',
  ].join(' · ');
}

/** O mesmo brilho, sem cor. Aceita só `#RRGGBB`; o resto, como `none`, volta igual. */
export function emCinza(cor: string): string {
  const partes = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(cor);
  if (!partes) return cor;
  const [r, g, b] = partes.slice(1).map((parte) => parseInt(parte, 16)) as [number, number, number];
  const tom = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b)
    .toString(16)
    .padStart(2, '0');
  return `#${tom}${tom}${tom}`;
}

/** O nome que a família vê ao compartilhar. */
export function nomeDoArquivoPdf(prancha: string): string {
  const nome = prancha
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `tralala-prancha-${nome || 'sem-nome'}.pdf`;
}

/** Reconhece o PDF de qualquer prancha, para o anterior poder ser apagado. */
export function ehArquivoPdf(nome: string): boolean {
  return /^tralala-prancha-.*\.pdf$/.test(nome);
}
