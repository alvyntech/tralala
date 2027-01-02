/**
 * Todo cartão fala sempre (PRD v7, RF05), e fala antes de gravar (§5).
 *
 * O store e o serviço de fala são os de verdade. Só o que é nativo — voz,
 * áudio, vibração e SQLite — vira dublê, e cada dublê anota a sua vez em `ordem`.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CATALOGO } from '@/domain/catalogo';
import type { Cartao, Prancha } from '@/domain/tipos';
import { PAUSA_ENTRE_PALAVRAS_MS } from '@/features/fala/sequencia';
import { useApp } from '@/stores/app.store';
import { useFrase } from '@/stores/frase.store';
import {
  criarToqueNoCartao,
  falarFraseInteira,
  limparFrase,
  ouvirForaDaFrase,
} from '../useToqueNoCartao';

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
    registrarFraseMontada: vi.fn(() => void ordem.push('grava:frase')),
    avisarDoReprodutor: (_situacao: object): void => undefined,
    pausar: vi.fn(),
    vibrar: vi.fn(async () => undefined),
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
      pause: dubles.pausar,
      currentTime: 1,
      addListener: (_evento: string, ouvinte: typeof dubles.avisarDoReprodutor) => {
        dubles.avisarDoReprodutor = ouvinte;
      },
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
  impactAsync: dubles.vibrar,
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
vi.mock('@/data/repositorios/palavras-novas.repo', () => ({ palavrasParaContar: () => [] }));
vi.mock('@/data/repositorios/personagem.repo', () => ({ faltaPerguntar: () => false }));
vi.mock('@/data/repositorios/prancha.repo', () => ({ listarPranchas: dubles.listarPranchas }));
// Sem nenhuma leitura de uso no dublê: se o toque voltar a consultar o
// histórico para decidir se fala, estes testes quebram.
vi.mock('@/data/repositorios/uso.repo', () => ({
  registrarToque: dubles.registrarToque,
  registrarFraseMontada: dubles.registrarFraseMontada,
}));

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
  vi.useFakeTimers();
  vi.clearAllMocks();
  dubles.ordem.length = 0;
  dubles.tocarAudio.mockImplementation(() => void dubles.ordem.push(`audio:${dubles.fonte}`));
  dubles.listarPranchas.mockReturnValue(pranchas);
  useFrase.setState({ cartoes: [], limite: 4, avisosDeCheia: 0, foraDaFrase: null });
  useApp.getState().iniciar();
});
afterEach(() => vi.useRealTimers());

describe('todo cartão fala', () => {
  it('fala um cartão nunca usado no primeiro toque', () => {
    criarToqueNoCartao()(cartaoDe('passear'));

    expect(dubles.ordem).toEqual(['audio:passear.mp3', 'grava:passear']);
    expect(useFrase.getState().cartoes.map((cartao) => cartao.conceito)).toEqual(['passear']);
  });

  it('fala os 27 cartões do catálogo sem precisar da voz do aparelho', () => {
    const tocar = criarToqueNoCartao();
    todos.forEach((cartao) => tocar(cartao));

    expect(todos).toHaveLength(27);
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

describe('com a voz ao tocar desligada', () => {
  beforeEach(() => {
    const { ajustes } = useApp.getState();
    useApp.setState({ ajustes: { ...ajustes, vozAoTocar: false } });
  });

  it('o toque não fala, mas vibra, conta o uso e entra na frase', () => {
    criarToqueNoCartao()(cartaoDe('agua'));

    expect(dubles.ordem).toEqual(['grava:agua']);
    expect(dubles.speak).not.toHaveBeenCalled();
    expect(dubles.vibrar).toHaveBeenCalledTimes(1);
    expect(useFrase.getState().cartoes.map(({ conceito }) => conceito)).toEqual(['agua']);
    expect(useFrase.getState().avisosDeCheia).toBe(0);
  });

  it('a frase continua falando', () => {
    criarToqueNoCartao()(cartaoDe('agua'));
    falarFraseInteira();

    expect(dubles.ordem).toEqual(['grava:agua', 'audio:agua.mp3']);
  });

  it('com a frase cheia, avisa sem som e ainda conta o uso', () => {
    useFrase.setState({ cartoes: ['eu', 'quero', 'mais', 'agua'].map(cartaoDe) });
    criarToqueNoCartao()(cartaoDe('dor'));

    expect(dubles.ordem).toEqual(['grava:dor']);
    expect(useFrase.getState()).toMatchObject({ avisosDeCheia: 1 });
    expect(useFrase.getState().cartoes).toHaveLength(4);
  });

  describe('o cartão que não coube na frase cheia', () => {
    const cheia = ['eu', 'quero', 'mais', 'agua'];
    const fora = () => useFrase.getState().foraDaFrase?.conceito ?? null;

    beforeEach(() => {
      useFrase.setState({ cartoes: cheia.map(cartaoDe) });
      criarToqueNoCartao()(cartaoDe('dor'));
      dubles.ordem.length = 0;
    });

    it('fala com mais um toque, sem mudar a frase nem contar de novo', () => {
      ouvirForaDaFrase();
      ouvirForaDaFrase();

      expect(dubles.ordem).toEqual(['audio:dor.mp3', 'audio:dor.mp3']);
      expect(useFrase.getState().cartoes.map(({ conceito }) => conceito)).toEqual(cheia);
      expect(fora()).toBe('dor');
    });

    it('fala com a gravação da família', () => {
      criarToqueNoCartao()({
        ...cartaoDe('passear'),
        voz: { tipo: 'gravada', uri: 'file:///passear.m4a' },
      });
      ouvirForaDaFrase();
      expect(dubles.ordem).toContain('audio:file:///passear.m4a');
    });

    it('o último toque vale', () => {
      criarToqueNoCartao()(cartaoDe('fome'));
      expect(fora()).toBe('fome');
    });

    it('ouvir a frase inteira não retira o botão', () => {
      falarFraseInteira();
      expect(fora()).toBe('dor');
    });

    it.each([
      ['apagar o último', () => useFrase.getState().apagarUltimo()],
      ['limpar', limparFrase],
      ['mudar o tamanho da frase', () => useFrase.getState().definirLimite(6)],
    ])('sai ao %s', (_, mudar) => {
      mudar();
      expect(fora()).toBeNull();
      dubles.ordem.length = 0;
      ouvirForaDaFrase();
      expect(dubles.ordem).toEqual([]);
    });
  });
});

it('com voz e a frase cheia, a fala já responde: não há aviso', () => {
  useFrase.setState({ cartoes: ['eu', 'quero', 'mais', 'agua'].map(cartaoDe) });
  criarToqueNoCartao()(cartaoDe('dor'));

  expect(dubles.ordem).toEqual(['audio:dor.mp3', 'grava:dor']);
  expect(useFrase.getState()).toMatchObject({ avisosDeCheia: 0, foraDaFrase: null });
  expect(useFrase.getState().cartoes).toHaveLength(4);
});

describe('quando gravar o uso falha', () => {
  const semEspaco = () => {
    throw new Error('SQLITE_FULL');
  };
  beforeEach(() => {
    const { ajustes } = useApp.getState();
    useApp.setState({ ajustes: { ...ajustes, vozAoTocar: false } });
  });

  it('o cartão entra na frase, que é por onde a criança fala', () => {
    dubles.registrarToque.mockImplementationOnce(semEspaco);
    expect(() => criarToqueNoCartao()(cartaoDe('agua'))).not.toThrow();
    expect(useFrase.getState().cartoes.map(({ conceito }) => conceito)).toEqual(['agua']);
    expect(dubles.vibrar).toHaveBeenCalledTimes(1);
  });

  it('com a frase cheia, o aviso aparece', () => {
    dubles.registrarToque.mockImplementationOnce(semEspaco);
    useFrase.setState({ cartoes: ['eu', 'quero', 'mais', 'agua'].map(cartaoDe) });
    expect(() => criarToqueNoCartao()(cartaoDe('dor'))).not.toThrow();
    expect(useFrase.getState().avisosDeCheia).toBe(1);
  });

  it('a frase inteira fala, e o erro não escapa', () => {
    dubles.registrarFraseMontada.mockImplementationOnce(semEspaco);
    useFrase.setState({ cartoes: ['eu', 'quero'].map(cartaoDe) });
    expect(falarFraseInteira).not.toThrow();
    expect(dubles.ordem).toEqual(['audio:eu.mp3']);
  });
});

it('grava o uso por último, com o cartão já na frase', () => {
  let naFrase = 0;
  dubles.registrarToque.mockImplementationOnce(
    () => void (naFrase = useFrase.getState().cartoes.length),
  );
  criarToqueNoCartao()(cartaoDe('agua'));
  expect(naFrase).toBe(1);
});

describe('a frase inteira', () => {
  const montar = (...conceitos: string[]) =>
    useFrase.setState({ cartoes: conceitos.map(cartaoDe) });
  const terminarPalavra = () => {
    dubles.avisarDoReprodutor({ playing: false, didJustFinish: true, currentTime: 1 });
    vi.advanceTimersByTime(PAUSA_ENTRE_PALAVRAS_MS);
  };

  it('começa a falar antes de contabilizar e segue na ordem dos cartões', () => {
    montar('eu', 'quero', 'agua');
    falarFraseInteira();
    expect(dubles.ordem).toEqual(['audio:eu.mp3', 'grava:frase']);

    terminarPalavra();
    terminarPalavra();
    expect(dubles.ordem.slice(2)).toEqual(['audio:quero.mp3', 'audio:agua.mp3']);
  });

  it('com um cartão só, fala e não conta como frase', () => {
    montar('agua');
    falarFraseInteira();
    terminarPalavra();

    expect(dubles.ordem).toEqual(['audio:agua.mp3']);
  });

  it('para no toque em um cartão, mesmo com a tira cheia', () => {
    montar('eu', 'quero', 'mais', 'agua');
    falarFraseInteira();
    criarToqueNoCartao()(cartaoDe('dor'));
    terminarPalavra();

    expect(dubles.ordem.filter((passo) => passo.startsWith('audio:'))).toEqual([
      'audio:eu.mp3',
      'audio:dor.mp3',
    ]);
    expect(useFrase.getState().cartoes).toHaveLength(4);
  });

  it('limpar a frase cala a voz e não deixa a próxima palavra sair', () => {
    montar('eu', 'quero');
    falarFraseInteira();
    dubles.pausar.mockClear();
    limparFrase();
    expect(dubles.pausar).toHaveBeenCalledTimes(1);

    terminarPalavra();
    expect(dubles.ordem).toEqual(['audio:eu.mp3', 'grava:frase']);
    expect(useFrase.getState().cartoes).toEqual([]);
  });

  it('continua escrita quando nada toca', () => {
    dubles.tocarAudio.mockImplementation(() => {
      throw new Error('arquivo ilegível');
    });
    dubles.speak.mockImplementation(() => {
      throw new Error('sem voz');
    });
    montar('eu', 'quero');

    expect(falarFraseInteira).not.toThrow();
    expect(useFrase.getState().cartoes).toHaveLength(2);
    dubles.speak.mockImplementation((texto) => void dubles.ordem.push(`fala:${texto}`));
  });
});
