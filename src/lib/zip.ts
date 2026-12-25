/**
 * O ZIP da cópia, em bytes. Sem arquivo e sem Expo, para testar em Node.
 *
 * Só o necessário: nada é comprimido, porque foto e áudio já vêm comprimidos, e o
 * arquivo pode ser escrito e lido em pedaços. A leitura aceita apenas o que esta
 * escrita produz. É o que garante que nenhum arquivo cresça ao ser aberto.
 */

const LOCAL = 0x04034b50;
const CENTRAL = 0x02014b50;
const FIM = 0x06054b50;

const TAMANHO_LOCAL = 30;
const TAMANHO_CENTRAL = 46;
export const TAMANHO_DO_FIM = 22;

/** O máximo que o formato conta, sem a extensão de 64 bits. */
export const MAXIMO_DE_ENTRADAS = 0xffff;
/** Abaixo dos 2 GB que o leitor de arquivos do Android alcança. */
export const MAXIMO_DE_BYTES = 2_000_000_000;

/** 1º de janeiro de 1980, o zero do ZIP. A data da cópia fica no manifesto. */
const DATA_NULA = 0x0021;

export interface EntradaDoZip {
  readonly nome: string;
  readonly tamanho: number;
  /** CRC-32 do conteúdo. */
  readonly soma: number;
  /** Onde o cabeçalho dela começa no arquivo. */
  readonly inicio: number;
}

const TABELA = Uint32Array.from({ length: 256 }, (_, n) => {
  let valor = n;
  for (let bit = 0; bit < 8; bit += 1) {
    valor = valor & 1 ? (valor >>> 1) ^ 0xedb88320 : valor >>> 1;
  }
  return valor;
});

/** CRC-32 em pedaços: passe a soma do pedaço anterior para continuar. */
export function somar(bytes: Uint8Array, anterior = 0): number {
  let soma = ~anterior;
  for (let i = 0; i < bytes.length; i += 1) {
    soma = TABELA[(soma ^ bytes[i]!) & 0xff]! ^ (soma >>> 8);
  }
  return ~soma >>> 0;
}

export function tamanhoDoCabecalho(nome: string): number {
  return TAMANHO_LOCAL + nome.length;
}

/** O que vem antes do conteúdo de cada entrada. O nome precisa ser ASCII. */
export function cabecalhoLocal({ nome, tamanho, soma }: Omit<EntradaDoZip, 'inicio'>): Uint8Array {
  const bytes = new Uint8Array(tamanhoDoCabecalho(nome));
  const vista = new DataView(bytes.buffer);
  vista.setUint32(0, LOCAL, true);
  vista.setUint16(4, 10, true);
  vista.setUint16(12, DATA_NULA, true);
  vista.setUint32(14, soma, true);
  vista.setUint32(18, tamanho, true);
  vista.setUint32(22, tamanho, true);
  vista.setUint16(26, nome.length, true);
  escreverNome(bytes, TAMANHO_LOCAL, nome);
  return bytes;
}

/** O índice que fecha o arquivo. `inicio` é onde ele vai ser gravado. */
export function diretorioCentral(entradas: readonly EntradaDoZip[], inicio: number): Uint8Array {
  const tamanho = entradas.reduce((soma, { nome }) => soma + TAMANHO_CENTRAL + nome.length, 0);
  const bytes = new Uint8Array(tamanho + TAMANHO_DO_FIM);
  const vista = new DataView(bytes.buffer);

  let aqui = 0;
  for (const entrada of entradas) {
    vista.setUint32(aqui, CENTRAL, true);
    vista.setUint16(aqui + 4, 10, true);
    vista.setUint16(aqui + 6, 10, true);
    vista.setUint16(aqui + 14, DATA_NULA, true);
    vista.setUint32(aqui + 16, entrada.soma, true);
    vista.setUint32(aqui + 20, entrada.tamanho, true);
    vista.setUint32(aqui + 24, entrada.tamanho, true);
    vista.setUint16(aqui + 28, entrada.nome.length, true);
    vista.setUint32(aqui + 42, entrada.inicio, true);
    escreverNome(bytes, aqui + TAMANHO_CENTRAL, entrada.nome);
    aqui += TAMANHO_CENTRAL + entrada.nome.length;
  }

  vista.setUint32(aqui, FIM, true);
  vista.setUint16(aqui + 8, entradas.length, true);
  vista.setUint16(aqui + 10, entradas.length, true);
  vista.setUint32(aqui + 12, tamanho, true);
  vista.setUint32(aqui + 16, inicio, true);
  return bytes;
}

/** Se os primeiros bytes são de um ZIP. */
export function pareceZip(comeco: Uint8Array): boolean {
  return comeco.length >= 4 && vistaDe(comeco).getUint32(0, true) === LOCAL;
}

/** Onde está o índice, pelos últimos `TAMANHO_DO_FIM` bytes. `null` se falta o fim. */
export function lerFim(
  fim: Uint8Array,
  tamanhoDoArquivo: number,
): { readonly inicio: number; readonly tamanho: number } | null {
  if (fim.length !== TAMANHO_DO_FIM) return null;
  const vista = vistaDe(fim);
  if (vista.getUint32(0, true) !== FIM) return null;
  const tamanho = vista.getUint32(12, true);
  const inicio = vista.getUint32(16, true);
  return inicio + tamanho + TAMANHO_DO_FIM === tamanhoDoArquivo ? { inicio, tamanho } : null;
}

/** Os nomes e lugares das entradas. `null` se o índice não faz sentido. */
export function lerDiretorio(indice: Uint8Array): EntradaDoZip[] | null {
  const vista = vistaDe(indice);
  const entradas: EntradaDoZip[] = [];
  let aqui = 0;
  while (aqui < indice.length) {
    if (aqui + TAMANHO_CENTRAL > indice.length) return null;
    if (vista.getUint32(aqui, true) !== CENTRAL) return null;
    const doNome = vista.getUint16(aqui + 28, true);
    const proxima =
      aqui +
      TAMANHO_CENTRAL +
      doNome +
      vista.getUint16(aqui + 30, true) +
      vista.getUint16(aqui + 32, true);
    if (proxima > indice.length) return null;
    entradas.push({
      nome: String.fromCharCode(
        ...indice.subarray(aqui + TAMANHO_CENTRAL, aqui + TAMANHO_CENTRAL + doNome),
      ),
      tamanho: vista.getUint32(aqui + 24, true),
      soma: vista.getUint32(aqui + 16, true),
      inicio: vista.getUint32(aqui + 42, true),
    });
    aqui = proxima;
  }
  return entradas;
}

/**
 * Se o índice é, byte a byte, o que `diretorioCentral` escreveria, com uma entrada
 * colada na outra. Barra compressão, entrada escondida e lugares sobrepostos.
 */
export function indiceEhNosso(
  entradas: readonly EntradaDoZip[],
  indice: Uint8Array,
  inicioDoIndice: number,
): boolean {
  let esperado = 0;
  for (const { nome, tamanho, inicio } of entradas) {
    if (inicio !== esperado) return false;
    esperado += tamanhoDoCabecalho(nome) + tamanho;
  }
  const nosso = diretorioCentral(entradas, inicioDoIndice);
  return (
    esperado === inicioDoIndice &&
    mesmosBytes(nosso.subarray(0, nosso.length - TAMANHO_DO_FIM), indice)
  );
}

export function mesmosBytes(um: Uint8Array, outro: Uint8Array): boolean {
  return um.length === outro.length && um.every((byte, i) => byte === outro[i]);
}

function vistaDe(bytes: Uint8Array): DataView {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

function escreverNome(bytes: Uint8Array, inicio: number, nome: string): void {
  for (let i = 0; i < nome.length; i += 1) bytes[inicio + i] = nome.charCodeAt(i);
}
