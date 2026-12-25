/**
 * Quando a cortina de abertura sai da frente da prancha.
 *
 * Fica fora do componente para a regra ser testável sem simulador.
 */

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
