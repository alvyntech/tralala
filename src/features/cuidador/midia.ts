/**
 * Fotos e áudios dos cartões personalizados — RF07 e RF09.
 *
 * Privacidade (§8, LGPD art. 14): tudo é copiado para a pasta de documentos do
 * app e fica lá. O arquivo temporário da câmera ou da galeria pode ser
 * apagado pelo sistema a qualquer momento; sem a cópia, o cartão da criança
 * ficaria sem imagem sozinho. Nada aqui sobe para lugar nenhum.
 */

import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { apagarMidia } from '@/data/midia';
import { enquadrarFoto } from '@/domain/foto';
import { PASTA_DE_AUDIOS, PASTA_DE_FOTOS } from '@/domain/midia';
import { novoId } from '@/lib/id';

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

export type ResultadoDaFoto =
  | { readonly tipo: 'pronta'; readonly uri: string }
  | { readonly tipo: 'cancelada' }
  | { readonly tipo: 'sem-permissao' };

/** Boa o bastante para o rosto da avó num cartão, com uma fração do peso. */
const QUALIDADE = 0.8;

/**
 * Deixa a foto quadrada, pequena e comprimida, e devolve um arquivo temporário.
 *
 * Gravar de novo também tira da foto o lugar em que ela foi feita, que a câmera
 * anota escondido no arquivo.
 */
async function prepararFoto(uri: string): Promise<string> {
  const edicao = ImageManipulator.manipulate(uri);
  try {
    // As medidas vêm da imagem aberta, já em pé: as do seletor podem faltar.
    const original = await edicao.renderAsync();
    const { reduzir, recortar } = enquadrarFoto(original.width, original.height);
    original.release();

    if (reduzir) edicao.resize(reduzir);
    if (recortar) edicao.crop(recortar);

    const pronta = await edicao.renderAsync();
    try {
      return (await pronta.saveAsync({ format: SaveFormat.JPEG, compress: QUALIDADE })).uri;
    } finally {
      pronta.release();
    }
  } finally {
    // A foto aberta ocupa dezenas de megabytes de memória. Não espera o coletor.
    edicao.release();
  }
}

/**
 * Abre a câmera ou a galeria e devolve a uri da foto já guardada no app.
 *
 * Lança erro quando a foto não pôde ser lida ou guardada. Nesse caso nada sobra
 * no aparelho.
 */
export async function escolherFoto(origem: OrigemDaFoto): Promise<ResultadoDaFoto> {
  // A galeria não pede permissão: quem abre é o sistema, e o app só recebe a foto
  // escolhida.
  if (origem === 'camera') {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) return { tipo: 'sem-permissao' };
  }

  // Sem a tela de recorte do sistema, que custa um toque a mais. E sem comprimir
  // aqui: a foto seria comprimida duas vezes.
  const opcoes: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };

  const resultado =
    origem === 'camera'
      ? await ImagePicker.launchCameraAsync(opcoes)
      : await ImagePicker.launchImageLibraryAsync(opcoes);

  const escolhida = resultado.assets?.[0]?.uri;
  if (resultado.canceled || !escolhida) return { tipo: 'cancelada' };

  // O seletor entrega uma cópia no cache, nunca o arquivo da galeria.
  const temporarios = [escolhida];
  try {
    const preparada = await prepararFoto(escolhida);
    temporarios.push(preparada);
    return { tipo: 'pronta', uri: guardar(preparada, PASTA_DE_FOTOS, 'jpg') };
  } finally {
    temporarios.filter((uri) => uri.startsWith('file:')).forEach(apagarMidia);
  }
}

/** Guarda o áudio recém-gravado dentro do app. */
export function guardarAudio(uriTemporaria: string): string {
  return guardar(uriTemporaria, PASTA_DE_AUDIOS, 'm4a');
}
