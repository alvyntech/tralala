/**
 * O `expo-file-system` de mentira, para testar mídia sem aparelho:
 *
 *   vi.mock('expo-file-system', () => import('@/data/__tests__/arquivos-em-memoria'));
 *
 * Todo arquivo existe até alguém apagar ou o teste sumir com ele.
 */

const ausentes = new Set<string>();

/** O teste muda a `uri` para imitar o iPhone trocando a pasta do app de lugar. */
export const Paths = { document: { uri: 'file:///app-1/Documents/' } };

export class File {
  constructor(readonly uri: string) {}

  get exists(): boolean {
    return !ausentes.has(this.uri);
  }

  delete(): void {
    ausentes.add(this.uri);
  }
}

export const sumirCom = (uri: string): void => void ausentes.add(uri);
export const existe = (uri: string): boolean => !ausentes.has(uri);

export function restaurarArquivos(): void {
  ausentes.clear();
  Paths.document.uri = 'file:///app-1/Documents/';
}
