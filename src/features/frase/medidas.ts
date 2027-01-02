/**
 * Como os cartões da frase se arrumam para caberem todos de uma vez.
 *
 * Arrastar para ver o resto da frase é gesto, e o modo criança só tem toque
 * simples (PRD v7 §5). Por isso quem cede é o tamanho do cartão: em uma linha
 * enquanto ele fica grande, em duas quando a linha única o deixaria estreito.
 *
 * A conta usa o limite da frase, e não quantos cartões já entraram: assim um
 * cartão novo não encolhe nem empurra os que a criança já escolheu.
 *
 * A palavra entra onde se lê. Abaixo de `MENOR_LETRA`, fica só o desenho, que é o que a
 * criança reconhece.
 */

import { borda, espaco, toque } from '@/design-system/tokens';
import { letraQueCabe, type LetraDoRotulo } from '@/domain/rotulo';

/** Entre um cartão e outro da frase. */
export const ESPACO_NA_FRASE = 4;
/** Entre os botões e a frase, e da borda da faixa até eles. */
export const ESPACO_DOS_BOTOES = 6;
export const RESPIRO_DA_FAIXA = 5;

/** A faixa inteira, com a borda. É a mesma vazia e cheia, e entra em `prancha/medidas.ts`. */
export const ALTURA_DA_FAIXA = 74;
/** O que sobra dentro da borda. */
export const ALTURA_DA_FRASE = ALTURA_DA_FAIXA - 2 * borda.controle;

const LARGURA_MAXIMA = 168;
const ALTURA_EM_UMA_LINHA = 64;
/** Com esta altura, duas linhas e o espaço entre elas cabem na faixa. */
const ALTURA_EM_DUAS_LINHAS = 32;

/** Ao lado do desenho: BANHEIRO, a palavra mais comprida do catálogo, na menor letra. */
const PALAVRA_AO_LADO = 69;
/** Embaixo, a palavra tira altura do desenho, mas só até aqui. */
const DESENHO_COM_PALAVRA = 30;
/** Com menos que isto, a palavra ao lado deixaria o desenho com menos de 40 dp. */
const LARGURA_AO_LADO = 120;
/** Entre o desenho e a palavra ao lado, e da palavra até a borda. */
const ESPACO_DA_PALAVRA = 3;

const LETRA_AO_LADO = 18;
const LETRA_EMBAIXO = 14;

export interface CartaoDaFrase {
  readonly colunas: number;
  readonly largura: number;
  readonly altura: number;
  /**
   * Do alto da faixa à primeira fila. Fixo pelo limite: centralizar o que já
   * entrou faria a primeira fila subir quando a segunda começasse.
   */
  readonly topo: number;
  /** Lado do quadrado do desenho sem a palavra, já descontada a borda. */
  readonly desenho: number;
  readonly palavra: 'ao-lado' | 'embaixo' | 'nenhuma';
}

function cartaoEm(linhas: 1 | 2, limite: number, larguraLivre: number): CartaoDaFrase {
  const colunas = Math.ceil(limite / linhas);
  const cabe = Math.floor((larguraLivre - ESPACO_NA_FRASE * (colunas - 1)) / colunas);
  const largura = Math.max(0, Math.min(LARGURA_MAXIMA, cabe));
  const altura = linhas === 1 ? ALTURA_EM_UMA_LINHA : ALTURA_EM_DUAS_LINHAS;
  const desenho = Math.max(0, Math.min(largura, altura) - 2 * borda.controle);
  const topo = (ALTURA_DA_FRASE - linhas * altura - (linhas - 1) * ESPACO_NA_FRASE) / 2;
  const palavra =
    linhas === 2 ? 'nenhuma' : largura >= LARGURA_AO_LADO ? 'ao-lado' : 'embaixo';
  return { colunas, largura, altura, topo, desenho, palavra };
}

/** A arrumação que deixa o desenho maior. */
export function cartaoDaFrase(limite: number, larguraLivre: number): CartaoDaFrase {
  const umaLinha = cartaoEm(1, limite, larguraLivre);
  const duasLinhas = cartaoEm(2, limite, larguraLivre);
  return duasLinhas.desenho > umaLinha.desenho ? duasLinhas : umaLinha;
}

export interface ConteudoDoCartao {
  readonly desenho: number;
  /** `null` quando a palavra não cabe em tamanho legível. */
  readonly palavra: {
    readonly letra: LetraDoRotulo;
    readonly largura: number;
    readonly linhas: number;
  } | null;
}

/**
 * O desenho e a palavra dentro de um cartão da frase. `escala` é a letra ampliada do
 * sistema: a palavra cresce até onde cabe, e o cartão fica do mesmo tamanho.
 */
export function conteudoDoCartao(
  cartao: CartaoDaFrase,
  rotulo: string,
  escala = 1,
): ConteudoDoCartao {
  const soDesenho = { desenho: cartao.desenho, palavra: null };
  const dentro = {
    largura: cartao.largura - 2 * borda.controle,
    altura: cartao.altura - 2 * borda.controle,
  };
  const ampliar = Math.max(1, escala);

  if (cartao.palavra === 'ao-lado') {
    const desenho = Math.min(
      cartao.desenho,
      dentro.largura - 2 * ESPACO_DA_PALAVRA - PALAVRA_AO_LADO,
    );
    const largura = dentro.largura - desenho - 2 * ESPACO_DA_PALAVRA;
    const linhas = 3;
    const letra = letraQueCabe(
      rotulo,
      LETRA_AO_LADO * ampliar,
      { largura, altura: dentro.altura },
      linhas,
    );
    return letra ? { desenho, palavra: { letra, largura, linhas } } : soDesenho;
  }

  if (cartao.palavra === 'embaixo') {
    for (const linhas of [1, 2]) {
      const altura = dentro.altura - Math.min(cartao.desenho, DESENHO_COM_PALAVRA);
      const letra = letraQueCabe(
        rotulo,
        LETRA_EMBAIXO * ampliar,
        { largura: dentro.largura, altura },
        linhas,
      );
      if (letra) {
        const livre = dentro.altura - linhas * letra.entrelinha;
        return {
          desenho: Math.min(cartao.desenho, livre),
          palavra: { letra, largura: dentro.largura, linhas },
        };
      }
    }
  }

  return soDesenho;
}

/** O que os três botões, a borda e os espaços deixam para a frase. */
export function larguraParaAFrase(larguraDaFaixa: number, larguraDoOuvir: number): number {
  return (
    larguraDaFaixa -
    2 * (borda.controle + RESPIRO_DA_FAIXA) -
    2 * toque.minimo -
    larguraDoOuvir -
    3 * ESPACO_DOS_BOTOES
  );
}

/** Com menos que isto, o desenho da frase não se reconhece. */
const MENOR_DESENHO = 20;

/**
 * Se sobra lugar para o botão que fala só o cartão que não coube. A vaga é fixa enquanto a
 * voz ao tocar está desligada: aparecer de repente mudaria o tamanho dos cartões da frase.
 */
export function cabeAVagaDoAvulso(limite: number, larguraDaFaixa: number): boolean {
  const livre = larguraParaAFrase(larguraDaFaixa, toque.confortavel);
  return (
    cartaoDaFrase(limite, livre - toque.minimo - ESPACO_DOS_BOTOES).desenho >= MENOR_DESENHO
  );
}

/** Da borda da tela até a faixa. */
export const MARGEM_DA_FAIXA = espaco.sm;
