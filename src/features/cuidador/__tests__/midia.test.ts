/**
 * A foto que chega ao cartão é quadrada, pequena e comprimida, e nenhum arquivo
 * temporário sobra no aparelho (issue #18). O seletor, o editor de imagem e o
 * disco são de mentira.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { File, existe, restaurarArquivos } from '@/data/__tests__/arquivos-em-memoria';
import { deixarFotoNova, receberFotoNova } from '@/features/cuidador/foto-nova';
import { escolherFoto, guardarAudio } from '@/features/cuidador/midia';

const DA_CAMERA = 'file:///cache/ImagePicker/original.jpg';
const REDUZIDA = 'file:///cache/ImageManipulator/reduzida.jpg';

const falso = vi.hoisted(() => ({
  permitida: true,
  cancelada: false,
  uri: '',
  tamanho: { width: 4000, height: 3000 },
  passos: [] as unknown[],
  pediuCamera: vi.fn(),
  salvar: vi.fn(),
  opcoes: vi.fn(),
}));

vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-file-system', () => import('@/data/__tests__/arquivos-em-memoria'));
vi.mock('expo-image-picker', () => {
  const abrir = async (opcoes: unknown) => {
    falso.opcoes(opcoes);
    return falso.cancelada
      ? { canceled: true, assets: null }
      : { canceled: false, assets: [{ uri: falso.uri }] };
  };
  return {
    requestCameraPermissionsAsync: async () => {
      falso.pediuCamera();
      return { granted: falso.permitida };
    },
    launchCameraAsync: abrir,
    launchImageLibraryAsync: abrir,
  };
});
vi.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg' },
  ImageManipulator: {
    manipulate: () => ({
      resize: (tamanho: unknown) => falso.passos.push({ reduzir: tamanho }),
      crop: (corte: unknown) => falso.passos.push({ recortar: corte }),
      renderAsync: async () => ({ ...falso.tamanho, saveAsync: falso.salvar, release: () => {} }),
      release: () => {},
    }),
  },
}));

beforeEach(() => {
  restaurarArquivos();
  vi.clearAllMocks();
  Object.assign(falso, {
    permitida: true,
    cancelada: false,
    uri: DA_CAMERA,
    tamanho: { width: 4000, height: 3000 },
    passos: [],
  });
  falso.salvar.mockResolvedValue({ uri: REDUZIDA });
});

it('reduz, recorta o meio, comprime e guarda na pasta do app', async () => {
  const foto = await escolherFoto('camera');

  expect(falso.passos).toEqual([
    { reduzir: { width: 1365, height: 1024 } },
    { recortar: { originX: 170, originY: 0, width: 1024, height: 1024 } },
  ]);
  expect(falso.salvar).toHaveBeenCalledWith({ format: 'jpeg', compress: 0.8 });
  expect(foto).toEqual({
    tipo: 'pronta',
    uri: expect.stringMatching(/^file:\/\/\/app-1\/Documents\/cartoes\/fotos\/[\w-]+\.jpg$/),
  });
  expect(foto.tipo === 'pronta' && existe(foto.uri)).toBe(true);
  expect([DA_CAMERA, REDUZIDA].map(existe)).toEqual([false, false]);
});

it('não abre a tela de recorte do sistema, que custaria um toque', async () => {
  await escolherFoto('camera');
  expect(falso.opcoes.mock.calls[0]![0]).not.toHaveProperty('allowsEditing');
});

it('foto pequena e quadrada só é comprimida', async () => {
  falso.tamanho = { width: 600, height: 600 };
  await escolherFoto('galeria');
  expect(falso.passos).toEqual([]);
});

it('a galeria não pede permissão nenhuma', async () => {
  falso.permitida = false;
  expect(await escolherFoto('galeria')).toMatchObject({ tipo: 'pronta' });
  expect(falso.pediuCamera).not.toHaveBeenCalled();
});

it('separa cancelar de câmera negada, e nenhum dos dois cria arquivo', async () => {
  falso.cancelada = true;
  expect(await escolherFoto('camera')).toEqual({ tipo: 'cancelada' });

  falso.permitida = false;
  falso.opcoes.mockClear();
  expect(await escolherFoto('camera')).toEqual({ tipo: 'sem-permissao' });
  expect(falso.opcoes).not.toHaveBeenCalled();
  expect(falso.salvar).not.toHaveBeenCalled();
});

it('se a foto não puder ser gravada, o temporário some e o erro chega à tela', async () => {
  falso.salvar.mockRejectedValue(new Error('sem espaço'));
  await expect(escolherFoto('camera')).rejects.toThrow('sem espaço');
  expect(existe(DA_CAMERA)).toBe(false);
});

it('nunca apaga o que não é arquivo temporário do app', async () => {
  falso.uri = 'content://media/external/images/7';
  await escolherFoto('galeria');
  expect(existe(falso.uri)).toBe(true);
});

describe('a voz gravada', () => {
  const DO_GRAVADOR = 'file:///cache/Audio/recording-1.m4a';

  it('fica na pasta do app, e o original sai do cache', () => {
    const guardado = guardarAudio(DO_GRAVADOR);
    expect(guardado).toMatch(/^file:\/\/\/app-1\/Documents\/cartoes\/\w+\/[\w-]+\.m4a$/);
    expect([guardado, DO_GRAVADOR].map(existe)).toEqual([true, false]);
  });

  it('sai do cache também quando não dá para guardar', () => {
    const copiar = vi.spyOn(File.prototype, 'copy').mockImplementation(() => {
      throw new Error('sem espaço');
    });
    expect(() => guardarAudio(DO_GRAVADOR)).toThrow('sem espaço');
    expect(existe(DO_GRAVADOR)).toBe(false);
    copiar.mockRestore();
  });
});

it('a foto do hub é entregue à tela do cartão uma vez só', () => {
  deixarFotoNova(DA_CAMERA);
  expect(receberFotoNova()).toBe(DA_CAMERA);
  expect(receberFotoNova()).toBeNull();
});
