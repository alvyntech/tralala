/**
 * Todo cartão fala sempre (PRD v7, RF05), e fala antes de gravar (§5).
 *
 * O store e o serviço de fala são os de verdade. Só o que é nativo — voz,
 * áudio, vibração e SQLite — vira dublê, e cada dublê anota a sua vez em `ordem`.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CATALOGO } from '@/domain/catalogo';
import type { Cartao, Prancha } from '@/domain/tipos';
import { useApp } from '@/stores/app.store';
import { useFrase } from '@/stores/frase.store';
import { criarToqueNoCartao } from '../useToqueNoCartao';

const dubles = vi.hoisted(() => {
  const ordem: string[] = [];
  return {
    ordem,
    speak: vi.fn((texto: string) => void ordem.push(`fala:${texto}`)),
    /** O arquivo que está no reprodutor. */
    fonte: '',
    tocarAudio: vi.fn(),
    registrarToque: vi.fn(
      (_perfilId: string, conceito: string) => void ordem.push(`grava:${conceito}`),
    ),
    listarPranchas: vi.fn(),
  };
});

vi.mock('expo-speech', () => ({ speak: dubles.speak, stop: vi.fn() }));
vi.mock('expo-audio', () => ({
  createAudioPlayer: (uri: string) => {
    dubles.fonte = uri;
    return {
      replace: (nova: string) => void (dubles.fonte = nova),
      setPlaybackRate: vi.fn(),
      pause: vi.fn(),
      play: dubles.tocarAudio,
    };
  },
}));
// O arquivo de verdade vira só o nome: `audio:fome.mp3`.
vi.mock('expo-asset', () => ({
  Asset: { fromModule: (modulo: string) => ({ localUri: modulo.split('/').pop() }) },
}));
vi.mock('expo-file-system', () => ({}));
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
    posicao,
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

beforeEach(() => {
  vi.clearAllMocks();
  dubles.ordem.length = 0;
  dubles.tocarAudio.mockImplementation(() => void dubles.ordem.push(`audio:${dubles.fonte}`));
  dubles.listarPranchas.mockReturnValue(pranchas);
  useFrase.setState({ cartoes: [], limite: 4 });
  useApp.getState().iniciar();
});

describe('todo cartão fala', () => {
  it('fala um cartão nunca usado no primeiro toque', () => {
    criarToqueNoCartao()(cartaoDe('passear'));

    expect(dubles.ordem).toEqual(['audio:passear.mp3', 'grava:passear']);
    expect(useFrase.getState().cartoes.map((cartao) => cartao.conceito)).toEqual(['passear']);
  });

  it('fala os 24 cartões do catálogo sem precisar da voz do aparelho', () => {
    const tocar = criarToqueNoCartao();
    todos.forEach((cartao) => tocar(cartao));

    expect(todos).toHaveLength(24);
    expect(dubles.ordem.filter((passo) => passo.startsWith('audio:'))).toEqual(
      todos.map((cartao) => `audio:${cartao.conceito}.mp3`),
    );
    expect(dubles.speak).not.toHaveBeenCalled();
  });

  it('fala com a gravação da família', () => {
    criarToqueNoCartao()({
      ...cartaoDe('passear'),
      voz: { tipo: 'gravada', uri: 'file:///passear.m4a' },
    });

    expect(dubles.ordem).toEqual(['audio:file:///passear.m4a', 'grava:passear']);
  });

  it('fala o texto novo com a voz do aparelho quando o adulto muda o rótulo', () => {
    criarToqueNoCartao()({ ...cartaoDe('passear'), rotulo: 'QUERO IR À PRAÇA' });

    expect(dubles.ordem).toEqual(['fala:QUERO IR À PRAÇA', 'grava:passear']);
  });
});

it('fala antes de contabilizar o uso', () => {
  criarToqueNoCartao()(cartaoDe('mais'));

  expect(dubles.ordem).toEqual(['audio:mais.mp3', 'grava:mais']);
  expect(dubles.registrarToque).toHaveBeenCalledWith('perfil-1', 'mais');
});

it('ignora a repetição no mesmo cartão, mas não o toque em outro', () => {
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

  expect(dubles.ordem.filter((passo) => passo.startsWith('audio:'))).toEqual([
    'audio:eu.mp3',
    'audio:quero.mp3',
    'audio:quero.mp3',
  ]);
});
