/**
 * O registro sem tom de avaliação (issue #28): as telas recebem palavras e dias, na
 * ordem das pranchas, e o CSV continua com todas as contagens. Banco SQLite de
 * verdade, em memória.
 */

import { eq } from 'drizzle-orm';
import { beforeEach, expect, it, vi } from 'vitest';

import { db, esvaziarBanco } from '@/data/__tests__/banco-em-memoria';
import { cartoes } from '@/data/db/schema';
import { anotarPalavraQueFaltou } from '@/data/repositorios/faltou.repo';
import { trocarDeLugar } from '@/data/repositorios/prancha.repo';
import {
  apagarRegistro,
  palavrasNoRegistro,
  registrarFraseMontada,
  registrarToque,
  usoPorCartao,
} from '@/data/repositorios/uso.repo';
import { montarCsvDoPerfil } from '@/features/cuidador/exportar';
import { useApp } from '@/stores/app.store';

vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-secure-store', () => ({}));
vi.mock('expo-sharing', () => ({}));
vi.mock('expo-file-system', () => import('@/data/__tests__/arquivos-em-memoria'));

const perfilId = () => useApp.getState().perfilId;

function tocar(conceito: string, data: string, vezes = 1): void {
  for (let i = 0; i < vezes; i += 1) registrarToque(perfilId(), conceito, data);
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 7, 11, 12) });
  esvaziarBanco();
  useApp.getState().iniciar();
  // PAUSA é a mais tocada e fica na última prancha; o cartão "antigo" foi apagado.
  tocar('antigo', '2026-08-11', 9);
  tocar('pausa', '2026-08-11', 5);
  tocar('feliz', '2026-08-10');
  tocar('agua', '2026-08-01', 2);
  tocar('agua', '2026-08-11');
  return () => vi.useRealTimers();
});

it('as telas recebem palavras e dias na ordem das pranchas, sem contagem', () => {
  expect(palavrasNoRegistro(perfilId())).toEqual([
    { conceito: 'agua', rotulo: 'QUERO ÁGUA', dias: ['2026-08-11', '2026-08-01'] },
    { conceito: 'feliz', rotulo: 'ESTOU FELIZ', dias: ['2026-08-10'] },
    { conceito: 'pausa', rotulo: 'PAUSA', dias: ['2026-08-11'] },
    { conceito: 'antigo', rotulo: 'antigo', dias: ['2026-08-11'] },
  ]);
});

it('o resumo diz a palavra que a criança ouviu, e não a que o adulto trocou', () => {
  const resumo = () =>
    montarCsvDoPerfil(perfilId(), 'Bento').split('\n').find((l) => l.startsWith('resumo_hoje'));
  const daAgua = eq(cartoes.conceito, 'agua');
  expect(resumo()).toContain('pediu água');

  db.update(cartoes).set({ rotulo: 'QUERO SUCO' }).where(daAgua).run();
  expect(resumo()).toContain('usou o cartão QUERO SUCO');
  expect(resumo()).not.toContain('água');

  // Sem o cartão, resta o que o catálogo sabe da palavra.
  db.delete(cartoes).where(daAgua).run();
  expect(resumo()).toContain('pediu água');
});

it('a ordem é a da prancha, e acompanha o cartão que o adulto mudou de lugar', () => {
  const conceitos = () => palavrasNoRegistro(perfilId()).map(({ conceito }) => conceito);
  // FOME vem antes de ÁGUA na prancha, e depois dela na ordem alfabética.
  tocar('fome', '2026-08-11');
  expect(conceitos()).toEqual(['fome', 'agua', 'feliz', 'pausa', 'antigo']);

  const prancha = useApp.getState().pranchas[0]!;
  const idDe = (conceito: string) =>
    prancha.cartoes.find((cartao) => cartao.conceito === conceito)!.id;
  trocarDeLugar(prancha.id, idDe('fome'), idDe('agua'));
  expect(conceitos()).toEqual(['agua', 'fome', 'feliz', 'pausa', 'antigo']);
});

it('cartão oculto continua no registro, no lugar dele', () => {
  db.update(cartoes).set({ oculto: true }).where(eq(cartoes.conceito, 'agua')).run();
  expect(palavrasNoRegistro(perfilId())[0]).toMatchObject({ conceito: 'agua' });
});

it('o CSV guarda todas as colunas e contagens, sem ranking e com resumo neutro', () => {
  registrarFraseMontada(perfilId(), '2026-08-11');
  registrarFraseMontada(perfilId(), '2026-08-11');
  anotarPalavraQueFaltou(perfilId(), 'chupeta');

  expect(montarCsvDoPerfil(perfilId(), 'Bento')).toBe(
    [
      '# Tralala - registro de uso',
      '# crianca;Bento',
      '# gerado_em;2026-08-11',
      '',
      'conceito;rotulo;data;toques',
      'agua;QUERO ÁGUA;2026-08-01;2',
      'agua;QUERO ÁGUA;2026-08-11;1',
      'antigo;;2026-08-11;9',
      'feliz;ESTOU FELIZ;2026-08-10;1',
      'pausa;PAUSA;2026-08-11;5',
      '',
      'conceito;rotulo;toques_total;dias_distintos',
      'agua;QUERO ÁGUA;3;2',
      'feliz;ESTOU FELIZ;1;1',
      'pausa;PAUSA;5;1',
      'antigo;antigo;9;1',
      '',
      'data;frases_montadas',
      '2026-08-11;2',
      '',
      'palavra_que_faltou;data',
      'chupeta;2026-08-11',
      '',
      'resumo_hoje;Bento, hoje: pediu água, pediu PAUSA e usou o cartão antigo.',
      'resumo_7_dias;Bento, nos últimos 7 dias: pediu água, disse que estava feliz, pediu PAUSA e usou o cartão antigo.',
    ].join('\n'),
  );
});

it('apagar o registro zera as telas e o CSV', () => {
  apagarRegistro(perfilId());
  expect(palavrasNoRegistro(perfilId())).toEqual([]);
  expect(usoPorCartao(perfilId())).toEqual([]);
});
