/**
 * A foto que o hub tirou, à espera da tela do cartão.
 *
 * Não vai no endereço da tela: outro app poderia abrir esse endereço com o caminho
 * de um arquivo qualquer do Tralalá, e a tela apaga a foto que não foi salva.
 */

let aguardando: string | null = null;

export function deixarFotoNova(uri: string): void {
  aguardando = uri;
}

/** Entrega uma vez só. A partir daqui, quem recebeu cuida do arquivo. */
export function receberFotoNova(): string | null {
  const uri = aguardando;
  aguardando = null;
  return uri;
}
