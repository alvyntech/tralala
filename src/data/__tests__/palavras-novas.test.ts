/**
 * O caminho da issue #22: quem já usa o app recebe NÃO, PAUSA e GOSTEI uma única
 * vez, e nenhum cartão que a criança conhece muda. Banco SQLite de verdade, em
 * memória.
 */

import { asc, eq, inArray, like, sql } from 'drizzle-orm';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { db, esvaziarBanco } from '@/data/__tests__/banco-em-memoria';
import { cartoes, estadoDoApp } from '@/data/db/schema';
import { apagarPerfil } from '@/data/repositorios/perfil.repo';
import {
  apagarCartao,
  apagarPrancha,
  criarCartao,
  editarCartao,
  listarPranchas,
} from '@/data/repositorios/prancha.repo';
import { criarPerfilComCatalogo } from '@/data/seed';
import { PALAVRAS_NOVAS } from '@/domain/catalogo';
import { paginasDaPrancha, resolverGrade } from '@/domain/grade';
import { useApp } from '@/stores/app.store';

vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-secure-store', () => ({}));
vi.mock('expo-file-system', () => import('@/data/__tests__/arquivos-em-memoria'));

const CELULAR = resolverGrade('auto', 390).capacidade;
const perfilId = () => useApp.getState().perfilId;
const falar = (perfil = perfilId()) =>
  listarPranchas(perfil).find(({ categoria }) => categoria === 'nucleo')!;
const lugares = (perfil = perfilId()) =>
  falar(perfil).cartoes.map(({ conceito, posicao }) => [conceito, posicao]);
const linhas = () => db.select().from(cartoes).orderBy(asc(cartoes.id)).all();
const marcas = () =>
  db.select().from(estadoDoApp).where(like(estadoDoApp.chave, 'palavras_novas%')).all();
const reabrir = () => useApp.getState().iniciar();

/** Deixa o banco como a versão de 24 cartões o deixava. */
function voltarAVersaoAnterior(): void {
  db.delete(cartoes).where(inArray(cartoes.conceito, [...PALAVRAS_NOVAS])).run();
  db.delete(estadoDoApp).where(like(estadoDoApp.chave, 'palavras_novas%')).run();
}

function criarDaFamilia(conceito: string, pranchaId = falar().id): string {
  return criarCartao({
    pranchaId,
    conceito,
    rotulo: conceito.toUpperCase(),
    categoria: 'nucleo',
    arte: { tipo: 'ilustracao', conceito },
  });
}

const ANTES = [
  ['eu', 0],
  ['quero', 1],
  ['nao-quero', 2],
  ['mais', 3],
  ['acabou', 4],
  ['ola', 5],
];

beforeEach(() => {
  db.run(sql`DROP TRIGGER IF EXISTS falha`);
  esvaziarBanco();
  reabrir();
});

it('perfil novo nasce com as três no fim, sem aviso, e não recebe de novo', () => {
  const esperado = [...ANTES, ['nao', 6], ['pausa', 7], ['gostei', 8]];
  expect(lugares()).toEqual(esperado);
  expect(useApp.getState().palavrasNovas).toEqual([]);

  const antes = linhas();
  reabrir();
  expect(linhas()).toEqual(antes);
});

describe('quem já usava o app', () => {
  beforeEach(voltarAVersaoAnterior);

  it('recebe as três na página 2 e nenhum cartão antigo muda', () => {
    const antigas = linhas();

    reabrir();

    expect(lugares()).toEqual([...ANTES, ['nao', 6], ['pausa', 7], ['gostei', 8]]);
    expect(linhas().filter(({ id }) => antigas.some((antiga) => antiga.id === id))).toEqual(
      antigas,
    );
    expect(linhas()).toHaveLength(antigas.length + 3);
    const [, segunda] = paginasDaPrancha(falar().cartoes, CELULAR);
    expect(segunda?.map((cartao) => cartao?.rotulo ?? null)).toEqual([
      'NÃO',
      'PAUSA',
      'GOSTEI',
      null,
      null,
      null,
    ]);
    expect(useApp.getState().palavrasNovas).toEqual([...PALAVRAS_NOVAS]);
  });

  it('entram depois do último cartão, mesmo oculto e com buraco antes dele', () => {
    const bola = criarDaFamilia('bola');
    const dado = criarDaFamilia('dado');
    editarCartao(dado, { oculto: true });
    apagarCartao(bola);

    reabrir();

    expect(lugares()).toEqual([
      ...ANTES,
      ['dado', 7],
      ['nao', 8],
      ['pausa', 9],
      ['gostei', 10],
    ]);
  });

  it('só uma vez: o que o adulto fez depois fica como ele deixou', () => {
    reabrir();
    // Só o banco consegue apagar um cartão do catálogo. Serve para provar que quem
    // segura a repetição é a marca, e não a palavra já estar lá.
    db.delete(cartoes).where(eq(cartoes.conceito, 'pausa')).run();
    const antes = linhas();

    reabrir();

    expect(linhas()).toEqual(antes);
  });

  it('não duplica nem altera a palavra que a família já criou, em qualquer prancha', () => {
    const daFamilia = criarDaFamilia('pausa', listarPranchas(perfilId())[0]!.id);
    const antes = linhas().find(({ id }) => id === daFamilia);

    reabrir();

    expect(linhas().find(({ id }) => id === daFamilia)).toEqual(antes);
    expect(lugares()).toEqual([...ANTES, ['nao', 6], ['gostei', 7]]);
    expect(useApp.getState().palavrasNovas).toEqual(['nao', 'gostei']);
  });

  it('o cartão da família sem foto continua com a inicial, sem o desenho novo', () => {
    criarDaFamilia('pausa');
    expect(falar().cartoes.at(-1)?.arte).toEqual({ tipo: 'ilustracao', conceito: '' });
  });

  it('com as três já criadas pela família, não há entrega nem aviso', () => {
    PALAVRAS_NOVAS.forEach((conceito) => criarDaFamilia(conceito));
    const antes = linhas();

    reabrir();

    expect(linhas()).toEqual(antes);
    expect(useApp.getState().palavrasNovas).toEqual([]);
  });

  it('sem a prancha Falar, não cria prancha nem marca a entrega', () => {
    apagarPrancha(falar().id);
    const antes = linhas();

    reabrir();

    expect(linhas()).toEqual(antes);
    expect(listarPranchas(perfilId())).toHaveLength(3);
    expect(marcas()).toEqual([]);
  });

  it('todos os perfis recebem, cada um com o seu aviso', () => {
    const primeiro = perfilId();
    const irmao = criarPerfilComCatalogo('Irmão');
    voltarAVersaoAnterior();

    reabrir();

    expect(lugares(primeiro)).toHaveLength(9);
    expect(lugares(irmao)).toEqual(lugares(primeiro));

    useApp.getState().dispensarPalavrasNovas();
    expect(useApp.getState().palavrasNovas).toEqual([]);
    useApp.getState().trocarPerfil(irmao);
    expect(useApp.getState().palavrasNovas).toEqual([...PALAVRAS_NOVAS]);
    useApp.getState().trocarPerfil(primeiro);
    expect(useApp.getState().palavrasNovas).toEqual([]);
  });

  it('o aviso dispensado não volta, e as palavras não se repetem', () => {
    reabrir();
    useApp.getState().dispensarPalavrasNovas();
    reabrir();

    expect(useApp.getState().palavrasNovas).toEqual([]);
    expect(lugares()).toHaveLength(9);
  });

  it('se uma falha, nenhuma entra, o app abre e a próxima abertura tenta de novo', () => {
    db.run(
      sql`CREATE TRIGGER falha BEFORE INSERT ON cartoes WHEN NEW.conceito = 'gostei' BEGIN SELECT RAISE(ABORT, 'disco cheio'); END`,
    );
    reabrir();
    expect(lugares()).toEqual(ANTES);
    expect(marcas()).toEqual([]);

    db.run(sql`DROP TRIGGER falha`);
    reabrir();
    expect(lugares()).toHaveLength(9);
  });
});

it('apagar um perfil leva a marca dele e deixa a do outro', () => {
  const irmao = criarPerfilComCatalogo('Irmão');
  expect(marcas()).toHaveLength(2);

  apagarPerfil(irmao);

  expect(marcas().map(({ chave }) => chave.endsWith(perfilId()))).toEqual([true]);
});
