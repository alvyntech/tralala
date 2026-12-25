/**
 * Grade de cartões — PRD v7, RF01 e o alvo de 2 cm da §5.
 *
 * A grade é configurável, mas o padrão é decidido pelo tamanho do aparelho:
 * celular abre em 2×3, tablet em 3×3. O cuidador pode fixar um formato, e aí a
 * escolha dele vence sempre — posição estável vale mais que aproveitamento de tela.
 */

import type { Cartao, FormatoGrade, PreferenciaGrade } from './tipos';

export interface Grade {
  readonly colunas: number;
  readonly linhas: number;
  readonly capacidade: number;
  readonly formato: FormatoGrade;
}

const FORMATOS: Record<FormatoGrade, { colunas: number; linhas: number }> = {
  '2x2': { colunas: 2, linhas: 2 },
  '2x3': { colunas: 2, linhas: 3 },
  '2x4': { colunas: 2, linhas: 4 },
  '3x3': { colunas: 3, linhas: 3 },
  '3x4': { colunas: 3, linhas: 4 },
  '4x4': { colunas: 4, linhas: 4 },
  '6x4': { colunas: 6, linhas: 4 },
};

/** A partir daqui a tela comporta 3 colunas sem encolher o alvo de toque. */
const LADO_DE_TABLET = 700;

/** A largura do aparelho em pé, em dp. É o mesmo número com ele deitado. */
export function ladoMenor(tela: Tela): number {
  return Math.min(tela.width, tela.height);
}

/** Decide pelo lado menor da tela: girar não o muda, então não muda a grade. */
export function resolverGrade(preferencia: PreferenciaGrade, ladoMenorDaTela: number): Grade {
  const formato: FormatoGrade =
    preferencia !== 'auto'
      ? preferencia
      : ladoMenorDaTela >= LADO_DE_TABLET
        ? '3x3'
        : '2x3';

  const { colunas, linhas } = FORMATOS[formato];
  return { colunas, linhas, capacidade: colunas * linhas, formato };
}

/** Todos os que existem. O que cada aparelho oferece sai de `formatosQueCabem`. */
export const FORMATOS_DISPONIVEIS: readonly FormatoGrade[] = [
  '2x2',
  '2x3',
  '2x4',
  '3x3',
  '3x4',
  '4x4',
  '6x4',
];

export interface Tela {
  readonly width: number;
  readonly height: number;
}

/** O que o relógio, o recorte da câmera e os botões do sistema tomam da tela. */
export interface Bordas {
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
}

export interface MedidasDaPrancha {
  readonly bordas: Bordas;
  /** Altura da frase, das páginas e das pranchas, somadas. */
  readonly barras: number;
  /** Entre os cartões e em volta da grade. */
  readonly espaco: number;
}

/** O tamanho de um cartão, em dp, com as barras empilhadas acima e abaixo. */
export function tamanhoDoCartao(
  formato: FormatoGrade,
  tela: Tela,
  { bordas, barras, espaco }: MedidasDaPrancha,
): Tela {
  const { colunas, linhas } = FORMATOS[formato];
  const largura = tela.width - bordas.left - bordas.right - espaco * (colunas + 1);
  const altura = tela.height - bordas.top - bordas.bottom - barras - espaco * (linhas + 1);
  return { width: largura / colunas, height: altura / linhas };
}

/** O menor lado de um cartão. */
export function ladoDoCartao(
  formato: FormatoGrade,
  tela: Tela,
  medidas: MedidasDaPrancha,
): number {
  return ladoMenor(tamanhoDoCartao(formato, tela, medidas));
}

/** Lado menor a partir do qual o aparelho é um tablet, mesmo pequeno. */
export const TABLET = 600;

/** No celular, mais palavras viram mais páginas. */
const SO_NO_TABLET: readonly FormatoGrade[] = ['4x4', '6x4'];

/**
 * Os formatos em que todo cartão tem o tamanho mínimo neste aparelho.
 *
 * No tablet, em pé e deitado, porque girar não muda a grade. No celular a conta é
 * só com ele em pé: deitado não há altura para três linhas de 2 cm em nenhum.
 */
export function formatosQueCabem(
  tela: Tela,
  medidas: MedidasDaPrancha,
  ladoMinimo: number,
): FormatoGrade[] {
  const menor = ladoMenor(tela);
  const maior = Math.max(tela.width, tela.height);
  const tablet = menor >= TABLET;
  const posicoes = [
    { width: menor, height: maior },
    ...(tablet ? [{ width: maior, height: menor }] : []),
  ];

  return FORMATOS_DISPONIVEIS.filter(
    (formato) =>
      (tablet || !SO_NO_TABLET.includes(formato)) &&
      posicoes.every((posicao) => ladoDoCartao(formato, posicao, medidas) >= ladoMinimo),
  );
}

export function descreverFormato(formato: PreferenciaGrade): string {
  switch (formato) {
    case 'auto':
      return 'Automático — 6 no celular, 9 no tablet';
    case '2x2':
      return '4 cartões — os maiores possíveis';
    case '2x3':
      return '6 cartões — padrão do celular';
    case '2x4':
      return '8 cartões — uma linha a mais que o padrão do celular';
    case '3x3':
      return '9 cartões — padrão do tablet';
    case '3x4':
      return '12 cartões — mais vocabulário à vista';
    case '4x4':
      return '16 cartões — só no tablet';
    case '6x4':
      return '24 cartões — só no tablet, os menores';
  }
}

/** Os lugares de uma página, na ordem da grade. `null` é um espaço vazio. */
export type PaginaDaPrancha = readonly (Cartao | null)[];

/**
 * As páginas que a criança vê. Cada cartão fica no lugar guardado no banco:
 * oculto (RF08) ou apagado, deixa o espaço vazio e ninguém é puxado para lá.
 *
 * Uma página vazia no meio continua contando, porque tirá-la mudaria quantas
 * vezes a criança toca na seta para chegar às seguintes. No fim não: ali não há
 * nada para encontrar.
 *
 * A tela da prancha e o aviso ao cuidador partem daqui, para nunca discordarem
 * sobre onde um cartão está.
 */
export function paginasDaPrancha(
  cartoes: readonly Cartao[],
  capacidade: number,
): PaginaDaPrancha[] {
  const visiveis = cartoes.filter((cartao) => !cartao.oculto);
  const lugares = 1 + Math.max(-1, ...visiveis.map((cartao) => cartao.posicao));
  const paginas = Array.from({ length: Math.max(1, Math.ceil(lugares / capacidade)) }, () =>
    Array<Cartao | null>(capacidade).fill(null),
  );
  visiveis.forEach((cartao) => {
    paginas[Math.floor(cartao.posicao / capacidade)]![cartao.posicao % capacidade] = cartao;
  });
  return paginas;
}

/** O lugar de um cartão novo: depois de todos, inclusive dos ocultos. */
export function proximaPosicao(cartoes: readonly Cartao[]): number {
  return 1 + Math.max(-1, ...cartoes.map((cartao) => cartao.posicao));
}

/**
 * Dois cartões no mesmo lugar é defeito, e um esconderia o outro. O primeiro
 * fica; o repetido vai para depois do último, sem mover mais ninguém.
 */
export function separarPosicoes(cartoes: readonly Cartao[]): Cartao[] {
  const ocupadas = new Set<number>();
  let livre = proximaPosicao(cartoes);
  return cartoes
    .map((cartao) => {
      if (cartao.posicao < 0 || ocupadas.has(cartao.posicao)) {
        return { ...cartao, posicao: livre++ };
      }
      ocupadas.add(cartao.posicao);
      return cartao;
    })
    .sort((a, b) => a.posicao - b.posicao);
}

export interface Remapeamento {
  readonly cartoes: readonly Cartao[];
  /** Quantos deixaram a página, a linha ou a coluna em que estavam. */
  readonly deslocados: number;
}

/**
 * Os cartões na grade nova, cada um na mesma página, linha e coluna de antes. O
 * número da posição muda, porque a página muda de tamanho; o lugar que a criança
 * conhece, não.
 *
 * Quem estava numa linha ou coluna que deixou de existir vai para páginas depois
 * de todos os que ficaram, na ordem de leitura. O oculto conta como os outros.
 */
export function remapearCartoes(
  cartoes: readonly Cartao[],
  de: Grade,
  para: Grade,
): Remapeamento {
  const lugares = cartoes.map((cartao) => {
    const naPagina = cartao.posicao % de.capacidade;
    const pagina = Math.floor(cartao.posicao / de.capacidade);
    const linha = Math.floor(naPagina / de.colunas);
    const coluna = naPagina % de.colunas;
    const cabe = linha < para.linhas && coluna < para.colunas;
    return {
      cartao,
      pagina,
      posicao: cabe ? pagina * para.capacidade + linha * para.colunas + coluna : null,
    };
  });

  const paginasDosQueFicam = lugares.filter((l) => l.posicao !== null).map((l) => l.pagina);
  const inicioDoFim = (1 + Math.max(-1, ...paginasDosQueFicam)) * para.capacidade;
  const deslocados = lugares
    .filter((l) => l.posicao === null)
    .map((l) => l.cartao)
    .sort((a, b) => a.posicao - b.posicao);

  return {
    cartoes: lugares
      .map(({ cartao, posicao }) => {
        const nova = posicao ?? inicioDoFim + deslocados.indexOf(cartao);
        return nova === cartao.posicao ? cartao : { ...cartao, posicao: nova };
      })
      .sort((a, b) => a.posicao - b.posicao),
    deslocados: deslocados.length,
  };
}

/** O que o adulto lê antes de confirmar. Diz o que muda para a criança. */
export function descreverMudanca(de: Grade, para: Grade, deslocados: number): string {
  const tamanho = `Cada página passa a ter ${para.capacidade} lugares, em ${para.colunas} colunas e ${para.linhas} linhas.`;

  if (deslocados === 0) {
    const vazios = para.capacidade > de.capacidade ? ' Os lugares novos ficam vazios.' : '';
    return `${tamanho} Nenhum cartão muda de página, linha ou coluna, só de tamanho.${vazios}`;
  }

  const quem =
    deslocados === 1
      ? '1 cartão muda de lugar e vai para o fim da prancha dele.'
      : `${deslocados} cartões mudam de lugar e vão para o fim da prancha deles.`;
  return `${tamanho} ${quem} Os outros ficam onde estão. A criança vai precisar reaprender os que mudaram, e voltar à grade de antes não desfaz a mudança.`;
}

/**
 * A página pedida, ou a última que existe. Ocultar cartões ou mudar a grade
 * pode acabar com a página aberta, e a criança não pode cair numa tela vazia.
 */
export function limitarPagina(pagina: number, total: number): number {
  return Math.max(0, Math.min(pagina, total - 1));
}

export interface LugarDoCartao {
  /** Como o adulto conta: a primeira página é a 1. */
  readonly pagina: number;
  readonly total: number;
}

/** Em que página o cartão está. `null` quando a criança não o vê. */
export function lugarDoCartao(
  cartoes: readonly Cartao[],
  cartaoId: string,
  capacidade: number,
): LugarDoCartao | null {
  const paginas = paginasDaPrancha(cartoes, capacidade);
  const indice = paginas.findIndex((pagina) => pagina.some((cartao) => cartao?.id === cartaoId));
  return indice === -1 ? null : { pagina: indice + 1, total: paginas.length };
}
