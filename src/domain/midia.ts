/**
 * Onde moram as fotos e as gravações dos cartões.
 *
 * O banco guarda só o caminho a partir da pasta de documentos do app. No iPhone o
 * começo do endereço pode mudar quando o app atualiza ou é restaurado, e com ele
 * gravado a foto da avó e a voz da mãe sumiriam do cartão.
 */

export const PASTA_DE_FOTOS = 'cartoes/fotos';
export const PASTA_DE_AUDIOS = 'cartoes/audios';

export const PASTAS_DE_MIDIA = [PASTA_DE_FOTOS, PASTA_DE_AUDIOS];

/** Se o valor é um caminho relativo de mídia do app, do jeito que o banco guarda. */
export function ehCaminhoDeMidia(valor: string): boolean {
  return PASTAS_DE_MIDIA.some((pasta) => valor.startsWith(`${pasta}/`));
}

/**
 * Tira do endereço o que vem antes da pasta de mídia. O que já é relativo, ou não
 * é mídia do app, volta igual. A migration 0002 faz o mesmo corte em SQL.
 */
export function paraCaminhoRelativo(valor: string): string {
  for (const pasta of PASTAS_DE_MIDIA) {
    const inicio = valor.indexOf(`/${pasta}/`);
    if (inicio >= 0) return valor.slice(inicio + 1);
  }
  return valor;
}

/**
 * O contrário: põe a pasta de documentos de agora na frente do caminho guardado.
 *
 * Junta texto, em vez de usar `new File(pasta, caminho)`: o Expo codificaria de
 * novo um `%20` que já veio codificado, e o arquivo não seria encontrado.
 */
export function paraUriAbsoluta(valor: string, pastaDeDocumentos: string): string {
  if (!ehCaminhoDeMidia(valor)) return valor;
  return `${pastaDeDocumentos.replace(/\/+$/, '')}/${valor}`;
}
