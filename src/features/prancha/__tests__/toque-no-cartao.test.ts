/**
 * Todo cartão fala sempre (PRD v7, RF05), e fala antes de gravar (§5).
 *
 * O store, a regra de plano e o serviço de fala são os de verdade. Só o que é
 * nativo — voz, áudio, vibração e SQLite — vira dublê, e cada dublê anota a sua
 * vez em `ordem`.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CATALOGO } from '@/domain/catalogo';
import type { Cartao, Prancha } from '@/domain/tipos';
import { hoje, somarDias } from '@/lib/datas';
import { useApp } from '@/stores/app.store';
import { useFrase } from '@/stores/frase.store';
import { criarToqueNoCartao } from '../useToqueNoCartao';

const dubles = vi.hoisted(() => {
  const ordem: string[] = [];
  return {
    ordem,
    speak: vi.fn((texto: string) => void ordem.push(`fala:${texto}`)),
    tocarAudio: vi.fn(() => void ordem.push('audio')),
    criarReprodutor: vi.fn(),
    registrarToque: vi.fn(
      (_perfilId: string, conceito: string) => void ordem.push(`grava:${conceito}`),
    ),
    lerPlano: vi.fn(),
    listarPranchas: vi.fn(),
  };
});

vi.mock('expo-speech', () => ({ speak: dubles.speak, stop: vi.fn() }));
vi.mock('expo-audio', () => ({
  createAudioPlayer: dubles.criarReprodutor.mockImplementation(() => ({
    replace: vi.fn(),
    seekTo: vi.fn(),
    play: dubles.tocarAudio,
  })),
  setAudioModeAsync: vi.fn(),
}));
vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(async () => undefined),
  ImpactFeedbackStyle: { Light: 'light' },
}));

vi.mock('@/data/seed', () => ({ prepararPrimeiraAbertura: () => 'perfil-1' }));
vi.mock('@/data/repositorios/ajustes.repo', async () => {
  const { AJUSTES_PADRAO } = await import('@/data/mapeadores');
  return { lerAjustes: () => AJUSTES_PADRAO };
});
vi.mock('@/data/repositorios/perfil.repo', () => ({
  buscarPerfil: () => null,
  listarPerfis: () => [],
}));
vi.mock('@/data/repositorios/plano.repo', () => ({ lerPlano: dubles.lerPlano }));
vi.mock('@/data/repositorios/prancha.repo', () => ({ listarPranchas: dubles.listarPranchas }));
// Sem nenhuma leitura de uso no dublê: se o toque voltar a consultar o
// histórico para decidir se fala, estes testes quebram.
vi.mock('@/data/repositorios/uso.repo', () => ({ registrarToque: dubles.registrarToque }));

const pranchas: Prancha[] = CATALOGO.map((prancha, ordem) => ({
  id: prancha.id,
  nome: prancha.nome,
  categoria: prancha.categoria,
  ordem,
  cartoes: prancha.cartoes.map((cartao, posicao) => ({
    id: `cartao-${cartao.conceito}`,
    conceito: cartao.conceito,
    rotulo: cartao.rotulo,
    categoria: prancha.categoria,
    arte: { tipo: 'ilustracao', conceito: cartao.conceito },
    voz: { tipo: 'sintetizada' },
    ordem: posicao,
    oculto: false,
    basico: cartao.basico ?? false,
    personalizado: false,
  })),
}));
const todos = pranchas.flatMap((prancha) => prancha.cartoes);

function cartaoDe(conceito: string): Cartao {
  const cartao = todos.find((item) => item.conceito === conceito);
  if (!cartao) throw new Error(`Conceito fora do catálogo: ${conceito}`);
  return cartao;
}

/** Abre o app num aparelho sem assinatura, instalado há `dias` dias. */
function abrirAppInstaladoHa(dias: number, pagamentoFalhouHa: number | null = null): void {
  dubles.lerPlano.mockReturnValue({
    instaladoEm: somarDias(hoje(), -dias),
    assinaturaAtiva: false,
    renovaEm: null,
    pagamentoFalhouEm: pagamentoFalhouHa === null ? null : somarDias(hoje(), -pagamentoFalhouHa),
  });
  useApp.getState().iniciar();
}

beforeEach(() => {
  vi.clearAllMocks();
  dubles.ordem.length = 0;
  dubles.listarPranchas.mockReturnValue(pranchas);
  useFrase.setState({ cartoes: [], limite: 4 });
});

describe('aparelho com mais de 30 dias, sem assinatura', () => {
  beforeEach(() => {
    abrirAppInstaladoHa(31);
    expect(useApp.getState().plano.tipo).toBe('gratuito');
  });

  it('fala um cartão nunca usado no primeiro toque', () => {
    criarToqueNoCartao()(cartaoDe('passear'));

    expect(dubles.speak).toHaveBeenCalledTimes(1);
    expect(dubles.speak).toHaveBeenCalledWith('QUERO PASSEAR', expect.anything());
    expect(useFrase.getState().cartoes.map((cartao) => cartao.conceito)).toEqual(['passear']);
  });

  it('fala todos os cartões do catálogo', () => {
    const tocar = criarToqueNoCartao();
    todos.forEach((cartao) => tocar(cartao));

    expect(todos).toHaveLength(24);
    expect(dubles.speak.mock.calls.map(([texto]) => texto)).toEqual(
      todos.map((cartao) => cartao.rotulo),
    );
  });

  it('fala com a gravação da família', () => {
    criarToqueNoCartao()({
      ...cartaoDe('passear'),
      personalizado: true,
      voz: { tipo: 'gravada', uri: 'file:///passear.m4a' },
    });

    expect(dubles.criarReprodutor).toHaveBeenCalledWith('file:///passear.m4a');
    expect(dubles.ordem).toEqual(['audio', 'grava:passear']);
  });
});

it('fala também depois de vencida a tolerância de um pagamento que falhou', () => {
  abrirAppInstaladoHa(90, 20);
  expect(useApp.getState().plano.tipo).toBe('gratuito');

  criarToqueNoCartao()(cartaoDe('ola'));

  expect(dubles.speak).toHaveBeenCalledTimes(1);
});

it('fala antes de contabilizar o uso', () => {
  abrirAppInstaladoHa(31);
  criarToqueNoCartao()(cartaoDe('mais'));

  expect(dubles.ordem).toEqual(['fala:MAIS', 'grava:mais']);
  expect(dubles.registrarToque).toHaveBeenCalledWith('perfil-1', 'mais');
});

it('ignora a repetição no mesmo cartão, mas não o toque em outro', () => {
  abrirAppInstaladoHa(31);
  const relogio = vi.spyOn(Date, 'now');
  const tocar = criarToqueNoCartao();

  try {
    relogio.mockReturnValue(10_000);
    tocar(cartaoDe('eu'));
    relogio.mockReturnValue(10_299);
    tocar(cartaoDe('eu'));
    tocar(cartaoDe('quero'));
    relogio.mockReturnValue(10_600);
    tocar(cartaoDe('quero'));
  } finally {
    relogio.mockRestore();
  }

  expect(dubles.speak.mock.calls.map(([texto]) => texto)).toEqual(['EU', 'QUERO', 'QUERO']);
});
