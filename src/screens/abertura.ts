/**
 * A abertura: as medidas da tela e quando a cortina sai da frente da prancha.
 *
 * Fica fora dos componentes para ser testável sem simulador.
 */

/** O azul da marca. O mesmo do ícone e da abertura nativa, para a troca não piscar. */
export const FUNDO_DA_ABERTURA = '#1C2A4A';

/**
 * As medidas da marca, em dp. A abertura nativa é uma imagem de tamanho fixo no
 * centro da tela. Para o desenho não pular quando a cortina assume, estas medidas
 * precisam ser as mesmas em todo aparelho: são as que cabem numa tela de 360 dp,
 * e só diminuem em tela mais estreita que essa.
 *
 * Mudou uma delas ou o desenho das peças? `npm test -- -u abertura-nativa` e
 * depois `npm run icones`.
 */
export const LARGURA_DAS_PECAS = 316;
export const LARGURA_DO_WORDMARK = 187;

/** Entre as peças e o wordmark. O desenho das peças já tem folga própria embaixo. */
export const ESPACO_ENTRE_AS_MARCAS = 16;

/**
 * O máximo que a criança espera pela animação. Com os 140 ms da saída, cabe no
 * "prancha utilizável em menos de 2 s" do PRD v7 §5. Confirmado pela autora (#9).
 */
export const ESPERA_MAXIMA_MS = 1200;

export interface SituacaoDaAbertura {
  /** O banco abriu e a prancha está montada atrás da cortina. */
  readonly pronto: boolean;
  /** Já se passaram os `ESPERA_MAXIMA_MS`. */
  readonly esperaAcabou: boolean;
  /** Alguém tocou na cortina, mesmo que antes de o banco abrir. */
  readonly houveToque: boolean;
  readonly movimentoReduzido: boolean;
}

/**
 * Sem o banco nada sai: a criança veria uma tela vazia. Com ele, basta um motivo
 * para não esperar mais. Sem movimento não há animação para ver.
 */
export function cortinaDeveSair(situacao: SituacaoDaAbertura): boolean {
  const { pronto, esperaAcabou, houveToque, movimentoReduzido } = situacao;
  return pronto && (esperaAcabou || houveToque || movimentoReduzido);
}
