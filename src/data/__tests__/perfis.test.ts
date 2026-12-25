/**
 * Gravar a própria voz e ter mais de um perfil é de qualquer família (PRD v7,
 * RF05). Aqui o store, os repositórios e o seed rodam contra um SQLite de
 * verdade, em memória.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { db, esvaziarBanco } from '@/data/__tests__/banco-em-memoria';
import { plano } from '@/data/db/schema';
import { apagarPerfil, perfilAtivoId } from '@/data/repositorios/perfil.repo';
import { editarCartao, listarPranchas } from '@/data/repositorios/prancha.repo';
import { usoPorCartao } from '@/data/repositorios/uso.repo';
import { criarPerfilComCatalogo } from '@/data/seed';
import { CATALOGO } from '@/domain/catalogo';
import { useApp } from '@/stores/app.store';
import { useSom } from '@/stores/som.store';

vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-secure-store', () => ({}));
vi.mock('expo-file-system', () => import('@/data/__tests__/arquivos-em-memoria'));

const cartoesDe = (perfilId: string) =>
  listarPranchas(perfilId).flatMap((prancha) => prancha.cartoes);
const conceitosDoCatalogo = CATALOGO.flatMap((prancha) =>
  prancha.cartoes.map((cartao) => cartao.conceito),
);

/** O que a tela de perfil faz ao criar: semeia e passa a usar o perfil novo. */
function criarSegundoPerfil(): { primeiro: string; segundo: string } {
  const primeiro = useApp.getState().perfilId;
  const segundo = criarPerfilComCatalogo('Lia');
  useApp.getState().trocarPerfil(segundo);
  return { primeiro, segundo };
}

beforeEach(() => {
  esvaziarBanco();
  useApp.getState().iniciar();
});

describe('segundo perfil', () => {
  it('nasce com o catálogo inteiro, na ordem, e passa a ser o perfil em uso', () => {
    const { primeiro, segundo } = criarSegundoPerfil();

    const { perfil, perfis, pranchas } = useApp.getState();
    expect(perfil).toMatchObject({ id: segundo, nome: 'Lia' });
    expect(perfis.map((item) => item.id).sort()).toEqual([primeiro, segundo].sort());
    expect(
      pranchas.flatMap((prancha) => prancha.cartoes.map((cartao) => cartao.conceito)),
    ).toEqual(conceitosDoCatalogo);
  });

  it('continua em uso quando o app reabre', () => {
    const { segundo } = criarSegundoPerfil();

    useApp.getState().iniciar();

    expect(useApp.getState().perfilId).toBe(segundo);
    expect(useApp.getState().perfis).toHaveLength(2);
  });

  it('não mistura o uso com o do primeiro', () => {
    const { primeiro, segundo } = criarSegundoPerfil();

    useApp.getState().contabilizarToque('agua');

    expect(usoPorCartao(segundo)).toMatchObject([{ conceito: 'agua', toques: 1 }]);
    expect(usoPorCartao(primeiro)).toEqual([]);
  });

  it('apagado, leva só o que é dele', () => {
    const { primeiro, segundo } = criarSegundoPerfil();
    useApp.getState().contabilizarToque('agua');

    apagarPerfil(segundo);

    expect(cartoesDe(segundo)).toEqual([]);
    expect(usoPorCartao(segundo)).toEqual([]);
    expect(cartoesDe(primeiro)).toHaveLength(conceitosDoCatalogo.length);
  });
});

describe('apagar pela tela, com três crianças', () => {
  const criarTres = () => {
    const bento = useApp.getState().perfilId;
    const caio = criarPerfilComCatalogo('Caio');
    const davi = criarPerfilComCatalogo('Davi');
    useApp.getState().trocarPerfil(davi);
    return { bento, caio, davi };
  };

  it('quem está em uso continua, com os próprios toques', () => {
    const { bento, caio, davi } = criarTres();
    useApp.getState().apagarPerfil(caio);
    useApp.getState().contabilizarToque('agua');

    expect([useApp.getState().perfilId, perfilAtivoId()]).toEqual([davi, davi]);
    expect(useApp.getState().perfis.map(({ id }) => id).sort()).toEqual([bento, davi].sort());
    expect(usoPorCartao(davi)).toHaveLength(1);
    expect(usoPorCartao(bento)).toEqual([]);
  });

  it('o que está em uso dá lugar a outro que existe', () => {
    const { davi } = criarTres();
    useApp.getState().apagarPerfil(davi);

    const { perfilId, perfil, perfis } = useApp.getState();
    expect(perfis).toHaveLength(2);
    expect(perfis.map(({ id }) => id)).toContain(perfilId);
    expect([perfil?.id, perfilAtivoId()]).toEqual([perfilId, perfilId]);
  });
});

describe('o aviso de cartão mudo', () => {
  const cartaoDe = (conceito: string) =>
    cartoesDe(useApp.getState().perfilId).find((cartao) => cartao.conceito === conceito)!;
  const mudo = () => useSom.getState().cartaoMudo?.conceito ?? null;
  beforeEach(() => useSom.setState({ cartaoMudo: null }));

  it('não passa para o perfil de outra criança', () => {
    useSom.getState().contarFala(cartaoDe('agua'), null);
    criarSegundoPerfil();
    expect(mudo()).toBeNull();
  });

  it('continua quando o perfil apagado é o de outra criança', () => {
    const { primeiro } = criarSegundoPerfil();
    useSom.getState().contarFala(cartaoDe('agua'), null);
    useApp.getState().apagarPerfil(primeiro);
    expect(mudo()).toBe('agua');
  });

  it('some com o cartão apagado, e só com ele', () => {
    useSom.getState().contarFala(cartaoDe('agua'), null);
    useSom.getState().esquecerCartao(cartaoDe('fome'));
    expect(mudo()).toBe('agua');
    useSom.getState().esquecerCartao(cartaoDe('agua'));
    expect(mudo()).toBeNull();
  });
});

it('todo cartão do catálogo guarda a gravação da família', () => {
  const { perfilId } = useApp.getState();
  cartoesDe(perfilId).forEach((cartao) =>
    editarCartao(cartao.id, { voz: { tipo: 'gravada', uri: `file:///${cartao.conceito}.m4a` } }),
  );

  expect(cartoesDe(perfilId).map((cartao) => cartao.voz)).toEqual(
    conceitosDoCatalogo.map((conceito) => ({ tipo: 'gravada', uri: `file:///${conceito}.m4a` })),
  );
});

it('preserva a linha de plano de quem já tinha o app, sem mexer nela', () => {
  const antiga = {
    id: 1,
    instaladoEm: '2026-01-10',
    assinaturaAtiva: true,
    renovaEm: '2026-02-09',
    pagamentoFalhouEm: null,
    sincronizadoEm: '2026-01-10',
  };
  db.insert(plano).values(antiga).run();

  useApp.getState().iniciar();
  criarSegundoPerfil();

  expect(db.select().from(plano).all()).toEqual([antiga]);
});

it('não cria linha de plano em instalação nova', () => {
  expect(db.select().from(plano).all()).toEqual([]);
});
