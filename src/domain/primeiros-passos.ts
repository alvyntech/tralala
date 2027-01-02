/**
 * O guia Primeiros passos, que só o adulto vê (PRD v7, RF01).
 *
 * As instruções saem da prancha que a família tem agora. Cartão pode estar oculto, ter
 * outro texto ou ficar em outra página, conforme a grade: mandar procurar onde ele não
 * está ensinaria errado logo no primeiro dia.
 */

import { CATALOGO, DEFINICAO_POR_CONCEITO, temRotuloOriginal } from './catalogo';
import { lugarDoCartao } from './grade';
import { juntar } from './texto';
import type { Cartao, Conceito, Prancha } from './tipos';

export interface PassoDoGuia {
  readonly titulo: string;
  readonly texto: string;
  /** O que aparece na tela e o que o botão de ouvir fala, na ordem. */
  readonly exemplo: readonly Cartao[];
}

export interface PranchaDaFamilia {
  readonly pranchas: readonly Prancha[];
  /** Lugares por página, na grade em vigor. */
  readonly capacidade: number;
  /** Quantos cartões cabem na frase. */
  readonly tamanhoDaFrase: number;
  readonly vozAoTocar: boolean;
}

/** As palavras de recusa e de parar, na ordem da prancha. */
const RECUSAS: readonly Conceito[] = ['nao-quero', 'nao', 'pausa'];

/** O cartão como vem de fábrica, para quando a família não tem mais o dela à vista. */
function cartaoOriginal(conceito: Conceito): Cartao {
  const categoria =
    CATALOGO.find(({ cartoes }) => cartoes.some((cartao) => cartao.conceito === conceito))
      ?.categoria ?? 'nucleo';
  return {
    id: `guia-${conceito}`,
    conceito,
    rotulo: DEFINICAO_POR_CONCEITO.get(conceito)?.rotulo ?? '',
    categoria,
    arte: { tipo: 'ilustracao', conceito },
    voz: { tipo: 'sintetizada' },
    posicao: 0,
    oculto: false,
    basico: false,
    personalizado: false,
  };
}

interface Achado {
  readonly cartao: Cartao;
  readonly prancha: Prancha;
}

/** O cartão que a criança vê e que ainda diz a palavra original. */
function achar(pranchas: readonly Prancha[], conceito: Conceito): Achado | null {
  for (const prancha of pranchas) {
    const cartao = prancha.cartoes.find(
      (candidato) =>
        candidato.conceito === conceito &&
        !candidato.oculto &&
        temRotuloOriginal(conceito, candidato.rotulo),
    );
    if (cartao) return { cartao, prancha };
  }
  return null;
}

/** "Em Falar, NÃO QUERO fica na página 1; NÃO e PAUSA ficam na página 2." */
function ondeEstao(achados: readonly Achado[], capacidade: number): string {
  const grupos = new Map<string, { prancha: string; pagina: number | null; nomes: string[] }>();
  for (const { cartao, prancha } of achados) {
    const lugar = lugarDoCartao(prancha.cartoes, cartao.id, capacidade);
    // Com uma página só, a tela não mostra número nenhum.
    const pagina = lugar && lugar.total > 1 ? lugar.pagina : null;
    const chave = `${prancha.id}/${pagina}`;
    const grupo = grupos.get(chave) ?? { prancha: prancha.nome, pagina, nomes: [] };
    grupo.nomes.push(cartao.rotulo);
    grupos.set(chave, grupo);
  }

  const frases = new Map<string, string[]>();
  for (const { prancha, pagina, nomes } of grupos.values()) {
    const verbo = nomes.length > 1 ? 'ficam' : 'fica';
    const trecho =
      pagina === null
        ? `${verbo} ${juntar(nomes)}`
        : `${juntar(nomes)} ${verbo} na página ${pagina}`;
    frases.set(prancha, [...(frases.get(prancha) ?? []), trecho]);
  }
  return [...frases].map(([prancha, trechos]) => `Em ${prancha}, ${trechos.join('; ')}.`).join(' ');
}

export function primeirosPassos({
  pranchas,
  capacidade,
  tamanhoDaFrase,
  vozAoTocar,
}: PranchaDaFamilia): readonly PassoDoGuia[] {
  const visiveis = pranchas.flatMap(({ cartoes }) => cartoes.filter(({ oculto }) => !oculto));
  const primeiro = achar(pranchas, 'agua')?.cartao ?? visiveis[0] ?? cartaoOriginal('agua');

  const recusas = RECUSAS.flatMap((conceito) => achar(pranchas, conceito) ?? []);
  const recusaDeExemplo =
    recusas.find(({ cartao }) => cartao.conceito === 'pausa') ?? recusas[0];

  const eu = achar(pranchas, 'eu')?.cartao ?? visiveis.find(({ id }) => id !== primeiro.id);

  return [
    {
      titulo: vozAoTocar ? 'Um toque já fala' : 'Um toque põe a palavra na frase',
      texto: `${
        vozAoTocar
          ? `Mostre o cartão ${primeiro.rotulo} e toque nele.`
          : `Mostre o cartão ${primeiro.rotulo}, toque nele e depois em Ouvir. Nos ajustes, a voz ao tocar está desligada.`
      } Espere a resposta da criança. Ela pode se comunicar sem repetir a palavra.`,
      exemplo: [primeiro],
    },
    {
      titulo: 'Também dá para recusar',
      texto: `${
        recusas.length > 0
          ? ondeEstao(recusas, capacidade)
          : 'Os cartões de recusa não estão à vista na prancha. Você pode mostrar NÃO QUERO, NÃO e PAUSA em Pranchas e cartões.'
      } Se a criança recusar, respeite a escolha e pare.`,
      exemplo: [recusaDeExemplo?.cartao ?? cartaoOriginal('pausa')],
    },
    {
      titulo: 'Uma frase de cada vez',
      texto: `Cabem até ${tamanhoDaFrase} cartões na frase. Ouvir fala todos na ordem. A tecla de apagar tira o último, e a lixeira limpa tudo. ${
        vozAoTocar
          ? 'Com a frase cheia, o próximo cartão ainda fala, mas não entra nela.'
          : 'Com a frase cheia, um botão fala só o cartão que não coube.'
      }`,
      exemplo: eu ? [eu, primeiro] : [primeiro],
    },
  ];
}
