/**
 * Fotos e áudios dos cartões personalizados — RF07 e RF09.
 *
 * Privacidade (§8, LGPD art. 14): tudo é copiado para a pasta de documentos do
 * app e fica lá. O arquivo temporário da câmera ou da galeria pode ser
 * apagado pelo sistema a qualquer momento; sem a cópia, o cartão da criança
 * ficaria sem imagem sozinho. Nada aqui sobe para lugar nenhum.
 */

import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';

import { novoId } from '@/lib/id';

const PASTA_DE_FOTOS = 'cartoes/fotos';
const PASTA_DE_AUDIOS = 'cartoes/audios';

function garantirPasta(caminho: string): Directory {
  const pasta = new Directory(Paths.document, caminho);
  if (!pasta.exists) pasta.create({ intermediates: true, idempotent: true });
  return pasta;
}

/** Copia um arquivo temporário para dentro do app e devolve a uri definitiva. */
function guardar(uriTemporaria: string, pasta: string, extensaoPadrao: string): string {
  const destinoDaPasta = garantirPasta(pasta);
  const extensao = uriTemporaria.split('.').pop()?.split('?')[0] ?? extensaoPadrao;
  const destino = new File(destinoDaPasta, `${novoId()}.${extensao}`);

  new File(uriTemporaria).copy(destino);
  return destino.uri;
}

export type OrigemDaFoto = 'camera' | 'galeria';

/**
 * Abre a câmera ou a galeria e devolve a uri da foto já guardada no app.
 * `null` quando o cuidador cancelou ou negou a permissão.
 */
export async function escolherFoto(origem: OrigemDaFoto): Promise<string | null> {
  const permissao =
    origem === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permissao.granted) return null;

  const opcoes: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    // Quadrado: o cartão desenha a foto dentro de um círculo, e recorte
    // retangular corta o assunto pela metade.
    aspect: [1, 1],
    quality: 0.85,
  };

  const resultado =
    origem === 'camera'
      ? await ImagePicker.launchCameraAsync(opcoes)
      : await ImagePicker.launchImageLibraryAsync(opcoes);

  const primeira = resultado.assets?.[0];
  if (resultado.canceled || !primeira) return null;

  return guardar(primeira.uri, PASTA_DE_FOTOS, 'jpg');
}

/** Guarda o áudio recém-gravado dentro do app. */
export function guardarAudio(uriTemporaria: string): string {
  return guardar(uriTemporaria, PASTA_DE_AUDIOS, 'm4a');
}

/** Apaga um arquivo de mídia do cartão. Silencioso se já não existir. */
export function apagarMidia(uri: string | null | undefined): void {
  if (!uri) return;
  try {
    const arquivo = new File(uri);
    if (arquivo.exists) arquivo.delete();
  } catch {
    // Arquivo já removido pelo sistema: nada a fazer.
  }
}
