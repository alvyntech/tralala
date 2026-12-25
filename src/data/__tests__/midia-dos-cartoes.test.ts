/**
 * A foto da avó e a voz da mãe não somem quando o app muda de pasta, e um arquivo
 * ausente nunca deixa o cartão mudo (issue #8). Banco SQLite de verdade, em
 * memória; só o disco é de mentira.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  existe,
  Paths,
  restaurarArquivos,
  sumirCom,
} from '@/data/__tests__/arquivos-em-memoria';
import { db, esvaziarBanco } from '@/data/__tests__/banco-em-memoria';
import { cartoes } from '@/data/db/schema';
import { apagarPerfil, buscarPerfil, definirAvatar } from '@/data/repositorios/perfil.repo';
import { buscarCartao, editarCartao } from '@/data/repositorios/prancha.repo';
import { criarPerfilComCatalogo } from '@/data/seed';
import { criarRascunhoDeMidia, edicaoDoCartao } from '@/features/cuidador/rascunho-de-midia';
import { useApp } from '@/stores/app.store';

vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-secure-store', () => ({}));
vi.mock('expo-file-system', () => import('@/data/__tests__/arquivos-em-memoria'));

const FOTO = 'file:///app-1/Documents/cartoes/fotos/avo.jpg';
const VOZ = 'file:///app-1/Documents/cartoes/audios/avo.m4a';
const FOTO_NOVA = 'file:///app-1/Documents/cartoes/fotos/nova.jpg';
const VOZ_NOVA = 'file:///app-1/Documents/cartoes/audios/nova.m4a';

const foto = (uri: string) => ({ tipo: 'foto', uri }) as const;
const gravada = (uri: string) => ({ tipo: 'gravada', uri }) as const;

let id = '';
const cartao = () => buscarCartao(id)!;
const noBanco = () =>
  db
    .select()
    .from(cartoes)
    .all()
    .filter((linha) => linha.id === id)
    .map(({ arteTipo, arteUri, vozTipo, vozUri }) => ({ arteTipo, arteUri, vozTipo, vozUri }))[0];
const GUARDADO = {
  arteTipo: 'foto',
  arteUri: 'cartoes/fotos/avo.jpg',
  vozTipo: 'gravada',
  vozUri: 'cartoes/audios/avo.m4a',
};

beforeEach(() => {
  restaurarArquivos();
  esvaziarBanco();
  useApp.getState().iniciar();
  id = useApp.getState().pranchas[0]!.cartoes[0]!.id;
  editarCartao(id, { arte: foto(FOTO), voz: gravada(VOZ) });
});

it('guarda só o caminho relativo e lê o endereço completo', () => {
  expect(noBanco()).toEqual(GUARDADO);
  expect(cartao()).toMatchObject({ arte: foto(FOTO), voz: gravada(VOZ) });
});

it('acha a foto e a gravação depois que a pasta do app muda de lugar', () => {
  Paths.document.uri = 'file:///app-2/Documents/';
  useApp.getState().iniciar();

  expect(useApp.getState().pranchas[0]!.cartoes[0]).toMatchObject({
    arte: foto('file:///app-2/Documents/cartoes/fotos/avo.jpg'),
    voz: gravada('file:///app-2/Documents/cartoes/audios/avo.m4a'),
  });
});

it('o avatar com foto também é relativo, e o de conceito fica como está', () => {
  const { perfilId } = useApp.getState();
  definirAvatar(perfilId, FOTO);
  Paths.document.uri = 'file:///app-2/Documents/';
  expect(buscarPerfil(perfilId)?.avatar).toBe('file:///app-2/Documents/cartoes/fotos/avo.jpg');

  definirAvatar(perfilId, 'agua');
  expect(buscarPerfil(perfilId)?.avatar).toBe('agua');
});

describe('arquivo ausente', () => {
  beforeEach(() => {
    sumirCom(FOTO);
    sumirCom(VOZ);
  });

  it('mostra o desenho e fala com a voz do aparelho, sem apagar a referência', () => {
    const { conceito, arte, voz } = cartao();

    expect(arte).toEqual({ tipo: 'ilustracao', conceito });
    expect(voz).toEqual({ tipo: 'sintetizada' });
    expect(noBanco()).toEqual(GUARDADO);
  });

  it('corrigir o rótulo não apaga a referência, e o arquivo que volta reaparece', () => {
    const salvo = cartao();
    editarCartao(id, edicaoDoCartao(salvo, { ...salvo, rotulo: 'VOVÓ' }));

    expect(noBanco()).toEqual(GUARDADO);
    restaurarArquivos();
    expect(cartao()).toMatchObject({ rotulo: 'VOVÓ', arte: foto(FOTO), voz: gravada(VOZ) });
  });

  it('o adulto pode trocar só a foto', () => {
    const salvo = cartao();
    editarCartao(id, edicaoDoCartao(salvo, { ...salvo, arte: foto(FOTO_NOVA) }));

    expect(noBanco()).toEqual({ ...GUARDADO, arteUri: 'cartoes/fotos/nova.jpg' });
  });
});

it('remover a foto e a voz que existem grava a remoção', () => {
  const salvo = cartao();
  editarCartao(
    id,
    edicaoDoCartao(salvo, {
      ...salvo,
      arte: { tipo: 'ilustracao', conceito: salvo.conceito },
      voz: { tipo: 'sintetizada' },
    }),
  );

  expect(noBanco()).toEqual({
    arteTipo: 'ilustracao',
    arteUri: null,
    vozTipo: 'sintetizada',
    vozUri: null,
  });
});

describe('rascunho da edição', () => {
  it('sair sem salvar conserva o que o cartão usa e apaga o que era novo', () => {
    const rascunho = criarRascunhoDeMidia();
    rascunho.acrescentar(FOTO_NOVA);
    rascunho.acrescentar(VOZ_NOVA);
    rascunho.fechar();

    expect([FOTO, VOZ, FOTO_NOVA, VOZ_NOVA].map(existe)).toEqual([true, true, false, false]);
  });

  it('salvar apaga a foto trocada e a tentativa descartada, e fechar não mexe em mais nada', () => {
    const tentativa = 'file:///app-1/Documents/cartoes/fotos/tremida.jpg';
    const antes = cartao();
    const rascunho = criarRascunhoDeMidia();
    rascunho.acrescentar(tentativa);
    rascunho.acrescentar(FOTO_NOVA);
    expect(existe(FOTO)).toBe(true);

    rascunho.aoSalvar(antes, { arte: foto(FOTO_NOVA), voz: antes.voz });
    rascunho.fechar();

    expect([FOTO, tentativa, FOTO_NOVA, VOZ].map(existe)).toEqual([false, false, true, true]);
  });

  it('a gravação que fica pronta depois da saída não sobra no aparelho', () => {
    const rascunho = criarRascunhoDeMidia();
    rascunho.fechar();

    expect(rascunho.acrescentar(VOZ_NOVA)).toBe(false);
    expect(existe(VOZ_NOVA)).toBe(false);
  });
});

it('apagar um perfil apaga os arquivos dele, e só os dele', () => {
  const { perfilId } = useApp.getState();
  const outro = criarPerfilComCatalogo('Lia');
  useApp.getState().trocarPerfil(outro);
  const [um, dois] = useApp.getState().pranchas[0]!.cartoes;
  const deFora = 'file:///outro/lugar.m4a';
  editarCartao(um!.id, { arte: foto(FOTO_NOVA), voz: gravada(VOZ_NOVA) });
  editarCartao(dois!.id, { voz: gravada(deFora) });

  apagarPerfil(outro);

  expect([FOTO_NOVA, VOZ_NOVA].map(existe)).toEqual([false, false]);
  expect([FOTO, VOZ, deFora].map(existe)).toEqual([true, true, true]);
  expect(buscarPerfil(perfilId)).not.toBeNull();
});
