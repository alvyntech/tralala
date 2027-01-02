/**
 * O tamanho da letra do rótulo (PRD v7, RF01 e RF06).
 *
 * O PRD pede 22 px ou mais, mas no cartão estreito uma palavra como BANHEIRO seria
 * partida no meio. Aqui a letra fica o maior possível sem cortar palavra: quem cede
 * é ela, nunca o tamanho do cartão nem o lugar dele.
 *
 * A largura das letras é estimada, porque a prancha não pode esperar a medida do
 * sistema para aparecer. A estimativa é folgada, para errar para o lado menor.
 */

import type { TamanhoDoTexto } from './tipos';

export const TAMANHOS_DO_TEXTO: readonly TamanhoDoTexto[] = ['normal', 'grande', 'maior'];

export const LINHAS_DO_ROTULO = 2;

/** Altura da linha em relação à letra. */
const ENTRELINHA = 1.1;

/** Abaixo disto ninguém lê. A palavra que não couber assim fica a cargo do sistema. */
export const MENOR_LETRA = 12;

/** Quanto o acento da maiúscula passa do alto da linha, em relação à letra. */
const ACENTO = 0.1;

/**
 * Largura em relação ao tamanho da letra: Nunito 900, caixa alta, com uns 2% de folga.
 * O teste compara com o arquivo da fonte.
 */
const LARGURAS: readonly (readonly [letras: string, largura: number])[] = [
  [' ', 0.3],
  ["I.,!:;'", 0.33],
  ['J', 0.41],
  ['-?', 0.5],
  ['EFLZ0123456789', 0.64],
  ['STY', 0.67],
  ['CPX', 0.715],
  ['BKR', 0.73],
  ['AGNUV', 0.78],
  ['DHOQ', 0.825],
  ['M', 0.905],
];
/** W, emoji e o que não está na lista. */
const LARGURA_DE_OUTRA = 1.155;

const LARGURA_DA_LETRA = new Map(
  LARGURAS.flatMap(([letras, largura]) => [...letras].map((letra) => [letra, largura] as const)),
);

/** Marcas de acento que sobram depois do `normalize('NFD')`: não ocupam largura. */
const ACENTOS = /[\u0300-\u036f]/g;

const semAcento = (texto: string) => texto.toUpperCase().normalize('NFD').replace(ACENTOS, '');

/** `texto` já em maiúsculas e sem acento. */
export function larguraDe(texto: string): number {
  return [...texto].reduce(
    (soma, letra) => soma + (LARGURA_DA_LETRA.get(letra) ?? LARGURA_DE_OUTRA),
    0,
  );
}

export interface EspacoDoRotulo {
  readonly largura: number;
  readonly altura: number;
}

export interface LetraDoRotulo {
  readonly tamanho: number;
  readonly entrelinha: number;
  /** Folga que o texto precisa acima da primeira linha para o acento não ser cortado. */
  readonly acento: number;
}

const entrelinhaDe = (tamanho: number) => Math.ceil(tamanho * ENTRELINHA);

function cabe(
  palavras: readonly number[],
  tamanho: number,
  espaco: EspacoDoRotulo,
  maximoDeLinhas: number,
): boolean {
  const livre = espaco.largura / tamanho;
  let linhas = 1;
  let usada = 0;
  for (const palavra of palavras) {
    if (palavra > livre) return false;
    const junto = usada === 0 ? palavra : usada + larguraDe(' ') + palavra;
    if (junto <= livre) {
      usada = junto;
    } else {
      linhas += 1;
      usada = palavra;
    }
  }
  return linhas <= maximoDeLinhas && linhas * entrelinhaDe(tamanho) <= espaco.altura;
}

const medidasDaLetra = (tamanho: number): LetraDoRotulo => ({
  tamanho,
  entrelinha: entrelinhaDe(tamanho),
  acento: Math.ceil(tamanho * ACENTO),
});

/** A maior letra, até `desejado`, com que o rótulo cabe inteiro. `null` se nem a menor cabe. */
export function letraQueCabe(
  rotulo: string,
  desejado: number,
  espaco: EspacoDoRotulo,
  linhas: number,
): LetraDoRotulo | null {
  const palavras = semAcento(rotulo).split(/\s+/).filter(Boolean).map(larguraDe);

  for (
    let tamanho = Math.max(MENOR_LETRA, Math.floor(desejado));
    tamanho >= MENOR_LETRA;
    tamanho -= 1
  ) {
    if (cabe(palavras, tamanho, espaco, linhas)) return medidasDaLetra(tamanho);
  }
  return null;
}

/** A letra do cartão: em até duas linhas, e nunca sem palavra. */
export function letraDoRotulo(
  rotulo: string,
  desejado: number,
  espaco: EspacoDoRotulo,
): LetraDoRotulo {
  return (
    letraQueCabe(rotulo, desejado, espaco, LINHAS_DO_ROTULO) ?? medidasDaLetra(MENOR_LETRA)
  );
}

export interface RotuloEmLinhas {
  readonly linhas: readonly string[];
  readonly letra: LetraDoRotulo;
}

/**
 * O rótulo já dividido, para a folha impressa, onde ninguém quebra a linha por nós. O
 * que não couber nem na menor letra diminui mais: no papel, palavra cortada não volta.
 */
export function rotuloEmLinhas(
  rotulo: string,
  desejado: number,
  espaco: EspacoDoRotulo,
): RotuloEmLinhas {
  const letra = letraDoRotulo(rotulo, desejado, espaco);
  const livre = espaco.largura / letra.tamanho;
  const linhas: string[] = [];
  for (const palavra of rotulo.split(/\s+/).filter(Boolean)) {
    const junto = linhas.length > 0 ? `${linhas.at(-1)} ${palavra}` : palavra;
    const cabeNaLinha = linhas.length > 0 && larguraDe(semAcento(junto)) <= livre;
    if (cabeNaLinha || linhas.length === LINHAS_DO_ROTULO) linhas[linhas.length - 1] = junto;
    else linhas.push(palavra);
  }
  const maior = Math.max(0, ...linhas.map((linha) => larguraDe(semAcento(linha))));
  return {
    linhas,
    letra: maior > livre ? medidasDaLetra(espaco.largura / maior) : letra,
  };
}
