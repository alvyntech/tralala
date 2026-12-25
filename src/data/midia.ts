/**
 * A ponte entre o caminho relativo que o banco guarda e o arquivo no aparelho.
 *
 * É o único lugar que faz essa troca. Do lado de fora da camada de dados só
 * circula uri absoluta, que é o que a imagem e o reprodutor de áudio entendem.
 */

import { Directory, File, Paths } from 'expo-file-system';

import { ehCaminhoDeMidia, paraUriAbsoluta } from '@/domain/midia';

/** Troca o que está no banco pela uri de agora, sem conferir se o arquivo existe. */
export function uriDaMidia(guardado: string): string {
  return ehCaminhoDeMidia(guardado) ? paraUriAbsoluta(guardado, Paths.document.uri) : guardado;
}

/**
 * A uri da mídia, ou `null` se o arquivo sumiu. Vai ao disco: só roda ao carregar
 * as pranchas, nunca entre o dedo e a voz.
 */
export function uriSeExistir(guardado: string): string | null {
  try {
    const uri = uriDaMidia(guardado);
    return new File(uri).exists ? uri : null;
  } catch {
    // Endereço que o sistema nem reconhece vale o mesmo que arquivo ausente.
    return null;
  }
}

/** A pasta dentro dos documentos do app, criada se ainda não existir. */
export function garantirPasta(caminho: string): Directory {
  const pasta = new Directory(Paths.document, caminho);
  if (!pasta.exists) pasta.create({ intermediates: true, idempotent: true });
  return pasta;
}

/** Apaga um arquivo de mídia do cartão. Silencioso se já não existir. */
export function apagarMidia(uri: string): void {
  try {
    const arquivo = new File(uri);
    if (arquivo.exists) arquivo.delete();
  } catch {
    // Arquivo já removido pelo sistema: nada a fazer.
  }
}
