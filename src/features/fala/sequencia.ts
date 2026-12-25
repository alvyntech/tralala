/**
 * Toca uma fila de falas, uma depois da outra.
 *
 * Um cartão sozinho é uma fila de um. É o mesmo caminho da frase, para a palavra
 * soar igual nos dois (PRD v7, RF02).
 *
 * Aqui não há som nenhum, só a ordem: quem sabe tocar é o serviço de fala, que
 * entrega as funções. Por isso dá para testar sem aparelho.
 */

/** O que quem toca avisa enquanto o som sai. Sempre depois de a chamada voltar. */
export type Sinal =
  /** O som está saindo. Pode repetir, e cada aviso renova a espera. */
  | 'tocando'
  | 'fim'
  | 'falha';

/**
 * Começa a tocar uma fonte. Devolve quantos ms esperar por um sinal antes de
 * desistir dela, ou `null` se ela falhou na hora.
 */
export type TocarFonte<Fonte> = (
  fonte: Fonte,
  avisar: (sinal: Sinal) => void,
) => number | null;

export interface Sequencia<Fonte> {
  /**
   * Cala o que estiver tocando e começa do primeiro item, sem espera. Cada item
   * é a lista das fontes que servem para ele, da preferida para a última.
   */
  readonly tocar: (
    itens: readonly (readonly Fonte[])[],
    tocarFonte: TocarFonte<Fonte>,
  ) => void;
  readonly parar: () => void;
}

/**
 * O respiro entre duas palavras. Sem ele, "EU" e "QUERO" grudam; com muito mais,
 * a frase vira uma lista de palavras soltas.
 */
export const PAUSA_ENTRE_PALAVRAS_MS = 120;

export function criarSequencia<Fonte>(calar: () => void): Sequencia<Fonte> {
  /**
   * Muda a cada fonte que começa, termina ou é interrompida. O sinal que chega
   * com um número antigo é de um som que já não vale, e é ignorado.
   */
  let vez = 0;
  /** Um relógio só: ou espera sinal da fonte atual, ou conta a pausa. */
  let relogio: ReturnType<typeof setTimeout> | undefined;

  function cancelar(): void {
    vez += 1;
    clearTimeout(relogio);
  }

  function tocar(
    itens: readonly (readonly Fonte[])[],
    tocarFonte: TocarFonte<Fonte>,
  ): void {
    const tentar = (item: number, preferencia: number): void => {
      cancelar();
      const fontes = itens[item];
      if (!fontes) return;

      // Nada tocou neste cartão: segue para o próximo, sem somar mais silêncio.
      if (preferencia >= fontes.length) {
        tentar(item + 1, 0);
        return;
      }

      // Também entre um item e outro: o que passou do tempo pode ainda soar.
      calar();

      const minhaVez = vez;
      let comecou = false;

      const seguir = (falhou: boolean): void => {
        cancelar();
        if (falhou) tentar(item, preferencia + 1);
        else if (item + 1 < itens.length) {
          relogio = setTimeout(() => tentar(item + 1, 0), PAUSA_ENTRE_PALAVRAS_MS);
        }
      };

      const limite = tocarFonte(fontes[preferencia]!, (sinal) => {
        if (minhaVez !== vez) return;
        if (sinal !== 'tocando') {
          seguir(sinal === 'falha');
          return;
        }
        comecou = true;
        esperarSinal();
      });

      // Sem sinal, a frase não pode travar. Se o som nem começou, a fonte falhou
      // e a próxima fala no lugar; se começou, repetir a palavra seria pior.
      function esperarSinal(): void {
        clearTimeout(relogio);
        relogio = setTimeout(() => seguir(!comecou), limite ?? 0);
      }

      if (limite === null) seguir(true);
      else esperarSinal();
    };

    tentar(0, 0);
  }

  return {
    tocar,
    parar: () => {
      cancelar();
      calar();
    },
  };
}
