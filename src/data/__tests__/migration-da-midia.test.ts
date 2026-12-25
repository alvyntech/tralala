/**
 * Quem já usa o app tem o endereço completo gravado. A migration recorta o começo,
 * que no iPhone muda, e não toca em mais nada.
 */

import { DatabaseSync } from 'node:sqlite';

import { expect, it } from 'vitest';

import { paraCaminhoRelativo } from '@/domain/midia';
import { migrarAte } from './migrar-ate';

const IOS = 'file:///var/mobile/Containers/Data/Application/0F3A/Documents';
const ANDROID = 'file:///data/user/0/com.alvyntech.tralala/files';

const CARTOES = [
  ['ios', `${IOS}/cartoes/fotos/a.jpg`, `${IOS}/cartoes/audios/a.m4a`],
  ['android', `${ANDROID}/cartoes/fotos/b.jpg`, `${ANDROID}/cartoes/audios/b.m4a`],
  ['codificado', 'file:///x/%2540ana%252Ft/cartoes/fotos/c%20d.jpg', null],
  ['relativo', 'cartoes/fotos/e.jpg', 'cartoes/audios/e.m4a'],
  ['desconhecido', 'file:///outro/f.jpg', 'content://media/7'],
  ['catalogo', null, null],
] as const;

it('recorta os endereços gravados e preserva o resto da linha', async () => {
  const sqlite = new DatabaseSync(':memory:');
  await migrarAte(sqlite, 1);

  sqlite.exec(`
    INSERT INTO perfis (id, avatar) VALUES
      ('foto', '${IOS}/cartoes/fotos/p.jpg'), ('conceito', 'agua'), ('nenhum', NULL);
    INSERT INTO pranchas (id, perfil_id, nome, categoria) VALUES ('p', 'foto', 'P', 'nucleo');
  `);
  const inserir = sqlite.prepare(
    `INSERT INTO cartoes
       (id, prancha_id, conceito, rotulo, categoria, posicao, oculto, arte_tipo, arte_uri, voz_tipo, voz_uri)
     VALUES (?, 'p', ?, 'X', 'nucleo', ?, 1, ?, ?, ?, ?)`,
  );
  CARTOES.forEach(([id, foto, voz], lugar) =>
    inserir.run(
      id,
      id,
      lugar,
      foto ? 'foto' : 'ilustracao',
      foto,
      voz ? 'gravada' : 'sintetizada',
      voz,
    ),
  );

  const linhas = () =>
    sqlite
      .prepare('SELECT * FROM cartoes ORDER BY posicao')
      .all()
      .map((linha) => ({ ...linha }));
  const antes = linhas();

  await migrarAte(sqlite, 2);

  // O corte em SQL e o do domínio têm de dar o mesmo resultado.
  const cortar = (valor: unknown) => (valor === null ? null : paraCaminhoRelativo(String(valor)));
  const depois = linhas();
  expect(depois).toEqual(
    antes.map((linha) => ({
      ...linha,
      arte_uri: cortar(linha.arte_uri),
      voz_uri: cortar(linha.voz_uri),
    })),
  );
  expect(depois.map((linha) => [linha.arte_uri, linha.voz_uri])).toEqual([
    ['cartoes/fotos/a.jpg', 'cartoes/audios/a.m4a'],
    ['cartoes/fotos/b.jpg', 'cartoes/audios/b.m4a'],
    ['cartoes/fotos/c%20d.jpg', null],
    ['cartoes/fotos/e.jpg', 'cartoes/audios/e.m4a'],
    ['file:///outro/f.jpg', 'content://media/7'],
    [null, null],
  ]);
  expect(
    sqlite
      .prepare('SELECT avatar FROM perfis ORDER BY id')
      .all()
      .map(({ avatar }) => avatar),
  ).toEqual(['agua', 'cartoes/fotos/p.jpg', null]);
});
