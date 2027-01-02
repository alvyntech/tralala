/**
 * No máximo um PDF fica no aparelho: é o que a página de privacidade promete, e ele pode
 * ter fotos da família. O sistema de arquivos e a impressão são trocados por dublês.
 */

import { beforeEach, expect, it, vi } from 'vitest';

import type { Folha } from '@/domain/folha';
import { gerarPdf } from '../pdf';

const aparelho = vi.hoisted(() => ({
  arquivos: new Map<string, string>(),
  html: '',
  falhar: false,
}));

vi.mock('expo-file-system', () => {
  class File {
    readonly uri: string;
    constructor(...partes: string[]) {
      this.uri = partes.join('/');
    }
    get name() {
      return this.uri.split('/').pop()!;
    }
    get exists() {
      return aparelho.arquivos.has(this.uri);
    }
    async base64() {
      const conteudo = aparelho.arquivos.get(this.uri);
      if (conteudo === undefined) throw new Error('arquivo ausente');
      return conteudo;
    }
    delete() {
      aparelho.arquivos.delete(this.uri);
    }
    move(destino: File) {
      if (destino.exists) throw new Error('já existe');
      aparelho.arquivos.set(destino.uri, aparelho.arquivos.get(this.uri)!);
      aparelho.arquivos.delete(this.uri);
    }
  }
  class Directory {
    constructor(readonly uri: string) {}
    list() {
      return [...aparelho.arquivos.keys()]
        .filter((uri) => uri.startsWith(`${this.uri}/`))
        .map((uri) => new File(uri));
    }
  }
  return { File, Directory, Paths: { cache: 'cache', document: { uri: 'documentos' } } };
});
vi.mock('expo-asset', () => ({
  Asset: { fromModule: () => ({ downloadAsync: async () => ({ localUri: 'letra.ttf' }) }) },
}));
vi.mock('expo-print', () => ({
  printToFileAsync: async ({ html }: { html: string }) => {
    if (aparelho.falhar) throw new Error('sem espaço');
    aparelho.html = html;
    aparelho.arquivos.set('cache/Print/novo.pdf', 'novo');
    return { uri: 'cache/Print/novo.pdf' };
  },
}));
vi.mock('expo-sharing', () => ({}));
vi.mock('react-native', () => ({ View: 'div' }));
vi.mock('expo-image', () => ({ Image: 'img' }));
vi.mock('react-native-svg', () => ({
  default: 'svg',
  Circle: 'circle',
  ClipPath: 'clipPath',
  Defs: 'defs',
  Ellipse: 'ellipse',
  FeColorMatrix: 'feColorMatrix',
  Filter: 'filter',
  G: 'g',
  Image: 'image',
  Path: 'path',
  Rect: 'rect',
  Text: 'text',
}));

const APARENCIA = {
  personagem: 'original',
  tamanhoDoTexto: 'normal',
  altoContraste: false,
  visualDiscreto: false,
  pretoEBranco: false,
} as const;

const folha = (titulo: string): Folha => ({
  titulo,
  numero: 1,
  total: 1,
  largura: 595,
  altura: 840,
  lugares: [
    {
      cartao: {
        id: 'agua',
        conceito: 'agua',
        rotulo: 'QUERO ÁGUA',
        categoria: 'necessidades',
        arte: { tipo: 'foto', uri: 'documentos/agua.jpg' },
        voz: { tipo: 'sintetizada' },
        posicao: 0,
        oculto: false,
        basico: false,
        personalizado: false,
      },
      x: 30,
      y: 62,
      largura: 260,
      altura: 220,
    },
  ],
});

const pdfs = () => [...aparelho.arquivos.keys()].filter((uri) => uri.endsWith('.pdf'));

beforeEach(() => {
  aparelho.falhar = false;
  aparelho.arquivos.clear();
  aparelho.arquivos.set('letra.ttf', 'LETRA');
  aparelho.arquivos.set('documentos/agua.jpg', 'FOTO');
});

it('só o último PDF fica no aparelho, e o resto do cache não é tocado', async () => {
  aparelho.arquivos.set('cache/tralala-uso-2027-01-01.csv', 'csv');
  await gerarPdf([folha('Preciso')], APARENCIA);
  expect(pdfs()).toEqual(['cache/tralala-prancha-preciso.pdf']);
  await gerarPdf([folha('Falar')], APARENCIA);
  expect(await gerarPdf([folha('Falar')], APARENCIA)).toBe('cache/tralala-prancha-falar.pdf');
  expect(pdfs()).toEqual(['cache/tralala-prancha-falar.pdf']);
  expect(aparelho.arquivos.has('cache/tralala-uso-2027-01-01.csv')).toBe(true);
});

it('a foto e a letra vão dentro do documento, e a foto original fica', async () => {
  await gerarPdf([folha('Preciso')], APARENCIA);
  expect(aparelho.html).toContain('data:image/jpeg;base64,FOTO');
  expect(aparelho.html).toContain('base64,LETRA');
  expect(aparelho.arquivos.has('documentos/agua.jpg')).toBe(true);
});

it('com a foto perdida, a folha sai com o desenho', async () => {
  aparelho.arquivos.delete('documentos/agua.jpg');
  await gerarPdf([folha('Preciso')], APARENCIA);
  expect(aparelho.html).not.toContain('<image');
});

it('a falha chega a quem pediu, sem deixar arquivo', async () => {
  aparelho.falhar = true;
  await expect(gerarPdf([folha('Preciso')], APARENCIA)).rejects.toThrow('sem espaço');
  expect(pdfs()).toEqual([]);
});
