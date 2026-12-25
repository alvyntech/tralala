/**
 * O `expo-file-system` de mentira com conteúdo de verdade, para testar a cópia
 * completa sem aparelho:
 *
 *   vi.mock('expo-file-system', () => import('@/data/__tests__/disco-em-memoria'));
 *   vi.mock('expo-file-system/legacy', () => import('@/data/__tests__/disco-em-memoria'));
 *
 * Diferente de `arquivos-em-memoria`, aqui um arquivo só existe depois de criado.
 */

const arquivos = new Map<string, Uint8Array>();
const pastas = new Set<string>();

/** As pastas do app e o espaço livre. O teste muda para imitar outro aparelho. */
export const Paths = {
  document: { uri: '' },
  cache: { uri: '' },
  availableDiskSpace: 0 as number | null,
};

/** O teste troca para o disco falhar no meio de uma escrita. */
export const falhas = { aoEscrever: (_uri: string): void => undefined };

/** Quantos arquivos estão abertos agora. Tem de voltar a zero. */
export const abertos = { quantos: 0 };

type Pedaco = string | { readonly uri: string };
const juntar = (pedacos: readonly Pedaco[]): string =>
  pedacos
    .map((pedaco) => (typeof pedaco === 'string' ? pedaco : pedaco.uri).replace(/\/+$/, ''))
    .join('/');

export class Directory {
  readonly uri: string;

  constructor(...pedacos: Pedaco[]) {
    this.uri = `${juntar(pedacos)}/`;
  }

  get exists(): boolean {
    return pastas.has(this.uri);
  }

  create(): void {
    pastas.add(this.uri);
  }

  delete(): void {
    if (!this.exists) throw new Error(`Não existe: ${this.uri}`);
    [...arquivos.keys()].filter((uri) => uri.startsWith(this.uri)).forEach((uri) => arquivos.delete(uri));
    pastas.delete(this.uri);
  }

  list(): (File | Directory)[] {
    return [...arquivos.keys()]
      .filter((uri) => uri.startsWith(this.uri))
      .map((uri) => new File(uri));
  }
}

export class File {
  readonly uri: string;

  constructor(...pedacos: Pedaco[]) {
    this.uri = juntar(pedacos);
  }

  static pickFileAsync: () => Promise<File> = () => Promise.reject(new Error('sem seletor'));

  get exists(): boolean {
    return arquivos.has(this.uri);
  }

  get name(): string {
    return this.uri.slice(this.uri.lastIndexOf('/') + 1);
  }

  get size(): number {
    return arquivos.get(this.uri)?.length ?? 0;
  }

  create(): void {
    if (this.exists) throw new Error(`Já existe: ${this.uri}`);
    const pasta = this.uri.slice(0, this.uri.lastIndexOf('/') + 1);
    if (!pastas.has(pasta)) throw new Error(`Sem a pasta: ${pasta}`);
    arquivos.set(this.uri, new Uint8Array());
  }

  delete(): void {
    if (!arquivos.delete(this.uri)) throw new Error(`Não existe: ${this.uri}`);
  }

  write(conteudo: string): void {
    arquivos.set(this.uri, new TextEncoder().encode(conteudo));
  }

  open() {
    const { uri } = this;
    // Como no Android: abrir direto o arquivo de outro app não funciona.
    if (!uri.startsWith('file:') || !this.exists) throw new Error(`Não abre: ${uri}`);
    abertos.quantos += 1;
    return {
      offset: 0,
      readBytes(quantos: number): Uint8Array {
        const lidos = arquivos.get(uri)!.slice(this.offset, this.offset + quantos);
        this.offset += lidos.length;
        return lidos;
      },
      writeBytes(bytes: Uint8Array): void {
        falhas.aoEscrever(uri);
        const antes = arquivos.get(uri)!;
        const depois = new Uint8Array(Math.max(antes.length, this.offset + bytes.length));
        depois.set(antes);
        depois.set(bytes, this.offset);
        arquivos.set(uri, depois);
        this.offset += bytes.length;
      },
      close: () => void (abertos.quantos -= 1),
    };
  }
}

export async function copyAsync({ from, to }: { from: string; to: string }): Promise<void> {
  const conteudo = arquivos.get(from);
  if (!conteudo) throw new Error(`Não existe: ${from}`);
  arquivos.set(to, conteudo.slice());
}

export function porArquivo(uri: string, conteudo: Uint8Array | string): string {
  pastas.add(uri.slice(0, uri.lastIndexOf('/') + 1));
  arquivos.set(uri, typeof conteudo === 'string' ? new TextEncoder().encode(conteudo) : conteudo);
  return uri;
}

export const conteudoDe = (uri: string): Uint8Array | undefined => arquivos.get(uri);
export const tirarArquivo = (uri: string): void => void arquivos.delete(uri);
/** Tudo o que há no disco, para provar que nada mudou. */
export const fotoDoDisco = () => new Map([...arquivos].sort(([a], [b]) => a.localeCompare(b)));

/** Um aparelho recém-comprado, com o app instalado na pasta dada. */
export function trocarDeAparelho(documentos: string, cache: string): void {
  arquivos.clear();
  pastas.clear();
  abertos.quantos = 0;
  falhas.aoEscrever = () => undefined;
  Paths.document.uri = documentos;
  Paths.cache.uri = cache;
  Paths.availableDiskSpace = 1_000_000_000;
}
