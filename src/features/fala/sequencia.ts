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

/**
 * Conta o que aconteceu com um item: a fonte que tocou, ou `null` se ele ficou
 * mudo. Nunca chega antes de o som ser pedido. É um aviso por item, a não ser que
 * a fonte falhe depois de começar: aí a próxima tentativa também conta.
 */
export type ContarResultado<Fonte> = (item: number, tocou: Fonte | null) => void;

export interface Sequencia<Fonte> {
  /**
   * Cala o que estiver tocando e começa do primeiro item, sem espera. Cada item
   * é a lista das fontes que servem para ele, da preferida para a última.
   */
  readonly tocar: (
    itens: readonly (readonly Fonte[])[],
    tocarFonte: TocarFonte<Fonte>,
    contar?: ContarResultado<Fonte>,
  ) => void;
  readonly parar: () => void;
}

/**
 * O respiro entre duas palavras. Sem ele, "EU" e "QUERO" grudam; com muito mais,
 * a frase vira uma lista de palavras soltas.
 */
export const PAUSA_ENTRE_PALAVRAS_MS = 120;

/**
 * Um item interrompido antes disso ainda podia falar, e não conta como mudo. Com
 * um segundo sem som, quem tocou já percebeu o silêncio. Sem esta regra, a criança
 * que insiste, ou o adulto que abre o cadeado logo depois, apagaria a falha.
 */
export const SILENCIO_PERCEBIDO_MS = 1000;

export function criarSequencia<Fonte>(calar: () => void): Sequencia<Fonte> {
  /**
   * Muda a cada fonte que começa, termina ou é interrompida. O sinal que chega
   * com um número antigo é de um som que já não vale, e é ignorado.
   */
  let vez = 0;
  /** Um relógio só: ou espera sinal da fonte atual, ou conta a pausa. */
  let relogio: ReturnType<typeof setTimeout> | undefined;
  /** O item da vez, enquanto nenhuma fonte dele deu sinal. */
  let calado: { readonly desde: number; readonly contarMudo: () => void } | null = null;

  function cancelar(): void {
    vez += 1;
    clearTimeout(relogio);
  }

  function contarInterrompido(interrompido: typeof calado): void {
    if (interrompido && Date.now() - interrompido.desde >= SILENCIO_PERCEBIDO_MS) {
      interrompido.contarMudo();
    }
  }

  function tocar(
    itens: readonly (readonly Fonte[])[],
    tocarFonte: TocarFonte<Fonte>,
    contar: ContarResultado<Fonte> = () => undefined,
  ): void {
    const interrompido = calado;
    calado = null;

    const tentar = (item: number, preferencia: number): void => {
      cancelar();
      const fontes = itens[item];
      if (!fontes) return;

      if (preferencia === 0) {
        calado = { desde: Date.now(), contarMudo: () => contar(item, null) };
      }

      // Nada tocou neste cartão: segue para o próximo, sem somar mais silêncio.
      if (preferencia >= fontes.length) {
        calado = null;
        contar(item, null);
        tentar(item + 1, 0);
        return;
      }

      // Também entre um item e outro: o que passou do tempo pode ainda soar.
      calar();

      const minhaVez = vez;
      const fonte = fontes[preferencia]!;
      let comecou = false;

      const marcarComeco = (): void => {
        if (comecou) return;
        comecou = true;
        calado = null;
        contar(item, fonte);
      };

      const seguir = (falhou: boolean): void => {
        cancelar();
        if (falhou) tentar(item, preferencia + 1);
        else if (item + 1 < itens.length) {
          relogio = setTimeout(() => tentar(item + 1, 0), PAUSA_ENTRE_PALAVRAS_MS);
        }
      };

      const limite = tocarFonte(fonte, (sinal) => {
        if (minhaVez !== vez) return;
        if (sinal === 'falha') {
          seguir(true);
          return;
        }
        // Um som curto pode acabar sem nunca ter avisado que começou.
        marcarComeco();
        if (sinal === 'fim') seguir(false);
        else esperarSinal();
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
    // Só depois de pedir o som novo: contar o anterior não pode atrasar o toque.
    contarInterrompido(interrompido);
  }

  return {
    tocar,
    parar: () => {
      const interrompido = calado;
      calado = null;
      cancelar();
      calar();
      contarInterrompido(interrompido);
    },
  };
}
