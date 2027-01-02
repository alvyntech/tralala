/**
 * O PDF da prancha (PRD v7, RF07).
 *
 * Como nas outras exportações, o arquivo só existe quando o adulto pede, e só sai do
 * aparelho pela folha de compartilhamento. Ele pode ter fotos da família: o anterior é
 * apagado antes de cada novo.
 */

import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import * as Sharing from 'expo-sharing';

import { apagarMidia } from '@/data/midia';
import { ehArquivoPdf, nomeDoArquivoPdf, type Folha } from '@/domain/folha';
import type { Cartao } from '@/domain/tipos';
import { montarDocumento } from './documento';
import type { AparenciaDaFolha } from './FolhaDesenhada';

/** Só os pesos que a folha usa. A página da web não enxerga a letra embutida no Android. */
const LETRAS: Readonly<Record<number, number>> = {
  700: require('../../../assets/fontes/Nunito-Bold.ttf'),
  900: require('../../../assets/fontes/Nunito-Black.ttf'),
};

async function lerLetra(modulo: number): Promise<string> {
  const arquivo = await Asset.fromModule(modulo).downloadAsync();
  return new File(arquivo.localUri ?? arquivo.uri).base64();
}

/** A página da web não abre arquivo do app no iOS: a foto vai dentro dela. */
async function lerFoto(uri: string): Promise<string | null> {
  try {
    return `data:image/jpeg;base64,${await new File(uri).base64()}`;
  } catch {
    // Foto que sumiu: a folha mostra o desenho, como a prancha.
    return null;
  }
}

async function lerFotos(cartoes: readonly Cartao[]): Promise<Map<string, string | null>> {
  const fotos = new Map<string, string | null>();
  // Uma por vez: juntas, tomariam a memória de um celular simples.
  for (const { id, arte } of cartoes) {
    if (arte.tipo === 'foto') fotos.set(id, await lerFoto(arte.uri));
  }
  return fotos;
}

function apagarPdfsAnteriores(): void {
  new Directory(Paths.cache)
    .list()
    .filter((item) => item instanceof File && ehArquivoPdf(item.name))
    .forEach(({ uri }) => apagarMidia(uri));
}

/** Gera o arquivo e devolve a uri dele. */
export async function gerarPdf(
  folhas: readonly Folha[],
  aparencia: AparenciaDaFolha,
): Promise<string> {
  const cartoes = folhas.flatMap(({ lugares }) => lugares.map(({ cartao }) => cartao));
  const fotos = await lerFotos(cartoes);
  const letras = Object.fromEntries(
    await Promise.all(
      Object.entries(LETRAS).map(async ([peso, modulo]) => [peso, await lerLetra(modulo)] as const),
    ),
  );
  const html = montarDocumento({
    folhas,
    aparencia,
    fotoDe: ({ id }) => fotos.get(id) ?? null,
    letras,
  });

  const { largura, altura, titulo } = folhas[0]!;
  const deitada = largura > altura;
  const { uri } = await printToFileAsync({
    html,
    width: deitada ? 842 : 595,
    height: deitada ? 595 : 842,
    margins: { top: 0, right: 0, bottom: 0, left: 0 },
  });

  apagarPdfsAnteriores();
  const destino = new File(Paths.cache, nomeDoArquivoPdf(titulo));
  new File(uri).move(destino);
  return destino.uri;
}

/** `false` quando o aparelho não tem para onde mandar. */
export async function compartilharPdf(uri: string): Promise<boolean> {
  if (!(await Sharing.isAvailableAsync())) return false;
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Prancha para imprimir',
    UTI: 'com.adobe.pdf',
  });
  return true;
}
