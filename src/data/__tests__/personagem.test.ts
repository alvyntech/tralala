/**
 * O personagem de cada perfil (ADR 0003): quem já usava o app não vê nada mudar, a
 * troca não toca em mais nada, e o gênero da criança não fica guardado.
 */

import { DatabaseSync } from 'node:sqlite';

import { sql } from 'drizzle-orm';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { db, esvaziarBanco } from '@/data/__tests__/banco-em-memoria';
import { ajustes, estadoDoApp } from '@/data/db/schema';
import * as ajustesRepo from '@/data/repositorios/ajustes.repo';
import { faltaPerguntar } from '@/data/repositorios/personagem.repo';
import { editarCartao, listarPranchas } from '@/data/repositorios/prancha.repo';
import { criarPerfilComCatalogo } from '@/data/seed';
import { PERSONAGENS, paraPersonagem, personagemInicial } from '@/domain/personagem';
import { useApp } from '@/stores/app.store';
import { migrarAte } from './migrar-ate';

vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-secure-store', () => ({}));
vi.mock('expo-file-system', () => import('@/data/__tests__/arquivos-em-memoria'));

it('a migration deixa o desenho original em quem já usava o app', async () => {
  const sqlite = new DatabaseSync(':memory:');
  await migrarAte(sqlite, 3);
  sqlite.exec(`
    INSERT INTO perfis (id) VALUES ('a'), ('b');
    INSERT INTO ajustes (perfil_id) VALUES ('a');
    INSERT INTO ajustes VALUES ('b', '3x4', 70, 110, 6, 1, 0, 1, 'maior');`);
  const linhas = () =>
    sqlite
      .prepare('SELECT * FROM ajustes ORDER BY perfil_id')
      .all()
      .map((linha) => ({ ...linha }));
  const antes = linhas();

  await migrarAte(sqlite, 4);

  expect(linhas()).toEqual(antes.map((linha) => ({ ...linha, personagem: 'original' })));
});

it('o gênero sugere o personagem, e sem resposta fica o original', () => {
  expect(personagemInicial('menino')).toBe('teo');
  expect(personagemInicial('menina')).toBe('lia');
  expect(personagemInicial(null)).toBe('original');
});

it('personagem que este app não conhece vira o original', () => {
  expect(PERSONAGENS.map(paraPersonagem)).toEqual(PERSONAGENS);
  expect([undefined, '', 'bia', 'constructor'].map(paraPersonagem)).toEqual(
    Array(4).fill('original'),
  );
});

describe('no app', () => {
  const estado = () => useApp.getState();

  beforeEach(() => {
    esvaziarBanco();
    estado().iniciar();
  });

  it('o primeiro perfil nasce com o original e deixa a pergunta para o adulto', () => {
    expect(estado().ajustes.personagem).toBe('original');
    expect(estado().faltaPersonagem).toBe(true);
  });

  it('a pergunta continua ao reabrir, até o adulto dispensar', () => {
    estado().iniciar();
    expect(estado().faltaPersonagem).toBe(true);

    estado().dispensarPersonagem();
    estado().iniciar();
    expect(estado()).toMatchObject({
      faltaPersonagem: false,
      ajustes: { personagem: 'original' },
    });
  });

  it('confirmar um personagem responde a pergunta e vale ao reabrir', () => {
    estado().escolherPersonagem('teo');
    estado().iniciar();
    expect(estado()).toMatchObject({ faltaPersonagem: false, ajustes: { personagem: 'teo' } });
  });

  it('quem já usava o app não recebe a pergunta', () => {
    db.delete(estadoDoApp).where(sql`chave LIKE 'perguntar_personagem:%'`).run();
    estado().iniciar();
    expect(estado().faltaPersonagem).toBe(false);
  });

  it('o perfil novo começa com o personagem da resposta, sem perguntar de novo', () => {
    const perfis = (['menino', 'menina', null] as const).map((genero) =>
      criarPerfilComCatalogo('Nina', personagemInicial(genero)),
    );
    expect(perfis.map((id) => ajustesRepo.lerAjustes(id).personagem)).toEqual([
      'teo',
      'lia',
      'original',
    ]);
    expect(perfis.some(faltaPerguntar)).toBe(false);
  });

  it('cada perfil guarda a própria escolha', () => {
    const primeiro = estado().perfilId;
    const segundo = criarPerfilComCatalogo('Nina', 'lia');
    estado().escolherPersonagem('dani');
    estado().trocarPerfil(segundo);

    expect(estado().ajustes.personagem).toBe('lia');
    expect(ajustesRepo.lerAjustes(primeiro).personagem).toBe('dani');
  });

  it('a troca não muda fotos, vozes, rótulos nem posições', () => {
    const { perfilId, pranchas } = estado();
    editarCartao(pranchas[0]!.cartoes[0]!.id, {
      rotulo: 'PAPÁ',
      arte: { tipo: 'foto', uri: 'file:///papa.jpg' },
      voz: { tipo: 'gravada', uri: 'file:///papa.m4a' },
    });
    const antes = listarPranchas(perfilId);
    const ajustesAntes = ajustesRepo.lerAjustes(perfilId);

    estado().escolherPersonagem('lia');

    expect(listarPranchas(perfilId)).toEqual(antes);
    expect(ajustesRepo.lerAjustes(perfilId)).toEqual({ ...ajustesAntes, personagem: 'lia' });
  });

  it('apagar o perfil leva a pergunta junto', () => {
    const primeiro = estado().perfilId;
    estado().trocarPerfil(criarPerfilComCatalogo('Nina'));
    estado().apagarPerfil(primeiro);
    expect(faltaPerguntar(primeiro)).toBe(false);
  });

  it('o banco não tem o gênero em lugar nenhum', () => {
    estado().trocarPerfil(criarPerfilComCatalogo('Nina', personagemInicial('menina')));
    const guardado = JSON.stringify([
      db.select().from(ajustes).all(),
      db.select().from(estadoDoApp).all(),
      estado().perfis,
    ]);
    expect(guardado).not.toMatch(/menin|g[eê]nero/i);
  });
});
