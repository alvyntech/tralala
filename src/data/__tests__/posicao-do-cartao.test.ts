/**
 * O caminho da issue #12: a criança aprende onde fica cada palavra, então
 * ocultar, apagar, criar ou mover um cartão não pode mexer nos outros. Banco
 * SQLite de verdade, em memória.
 */

import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { db, esvaziarBanco } from '@/data/__tests__/banco-em-memoria';
import { cartoes } from '@/data/db/schema';
import {
  apagarCartao,
  criarCartao,
  editarCartao,
  listarPranchas,
  trocarDeLugar,
} from '@/data/repositorios/prancha.repo';
import { useApp } from '@/stores/app.store';

vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-secure-store', () => ({}));
vi.mock('expo-file-system', () => import('@/data/__tests__/arquivos-em-memoria'));

const prancha = () => listarPranchas(useApp.getState().perfilId)[0]!;
/** id → lugar, para comparar a prancha inteira de uma vez. */
const lugares = () =>
  Object.fromEntries(prancha().cartoes.map((cartao) => [cartao.id, cartao.posicao]));

function criar(rotulo: string): string {
  const { id, categoria } = prancha();
  return criarCartao({
    pranchaId: id,
    conceito: rotulo.toLowerCase(),
    rotulo,
    categoria,
    arte: { tipo: 'ilustracao', conceito: '' },
  });
}

beforeEach(() => {
  esvaziarBanco();
  useApp.getState().iniciar();
});

it('a prancha nova ocupa os lugares de 0 a 5', () => {
  expect(prancha().cartoes.map((cartao) => cartao.posicao)).toEqual([0, 1, 2, 3, 4, 5]);
});

it('ocultar e reexibir não muda o lugar de ninguém', () => {
  const antes = lugares();
  const { id } = prancha().cartoes[1]!;

  editarCartao(id, { oculto: true });
  expect(lugares()).toEqual(antes);

  editarCartao(id, { oculto: false });
  expect(lugares()).toEqual(antes);
});

it('cartão novo vai para depois do último, mesmo com ele oculto', () => {
  const antes = lugares();
  editarCartao(prancha().cartoes[2]!.id, { oculto: true });
  editarCartao(prancha().cartoes[5]!.id, { oculto: true });

  const novo = criar('BOLA');

  expect(lugares()).toEqual({ ...antes, [novo]: 6 });
});

it('apagar um cartão da família deixa o lugar vazio', () => {
  const antes = lugares();
  const bola = criar('BOLA');
  const pipa = criar('PIPA');

  apagarCartao(bola);

  expect(lugares()).toEqual({ ...antes, [pipa]: 7 });
});

describe('trocarDeLugar', () => {
  it('muda só os dois cartões', () => {
    const antes = lugares();
    const [, um, outro] = prancha().cartoes;

    trocarDeLugar(prancha().id, um!.id, outro!.id);

    expect(lugares()).toEqual({ ...antes, [um!.id]: 2, [outro!.id]: 1 });
  });

  it('passa por cima de um buraco sem fechá-lo', () => {
    const antes = lugares();
    const bola = criar('BOLA');
    const pipa = criar('PIPA');
    apagarCartao(bola);
    const sexto = prancha().cartoes[5]!.id;

    trocarDeLugar(prancha().id, pipa, sexto);

    expect(lugares()).toEqual({ ...antes, [pipa]: 5, [sexto]: 7 });
  });

  it('não faz nada com cartão de outra prancha', () => {
    const [primeira, segunda] = listarPranchas(useApp.getState().perfilId);
    trocarDeLugar(primeira!.id, primeira!.cartoes[0]!.id, segunda!.cartoes[3]!.id);
    expect(listarPranchas(useApp.getState().perfilId).slice(0, 2)).toEqual([primeira, segunda]);
  });
});

it('dois cartões no mesmo lugar: os dois aparecem, e o conserto não muda depois', () => {
  const antes = lugares();
  const repetido = prancha().cartoes[4]!.id;
  db.update(cartoes).set({ posicao: 1 }).where(eq(cartoes.id, repetido)).run();

  const consertado = { ...antes, [repetido]: 6 };
  expect(lugares()).toEqual(consertado);

  const novo = criar('BOLA');
  expect(lugares()).toEqual({ ...consertado, [novo]: 7 });
});
