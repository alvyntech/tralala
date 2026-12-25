/**
 * O serviço de fala com os dois motores de som trocados por dublês que guardam o
 * que está tocando agora. O que importa aqui é o que se ouve, não a ordem das
 * chamadas: em nenhum momento podem soar duas vozes.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CartaoFalado } from '@/domain/voz';

const som = vi.hoisted(() => ({
  sistema: null as string | null,
  reprodutor: null as string | null,
  ritmo: 0,
  recusados: [] as string[],
  reprodutoresCriados: 0,
  opcoesDoReprodutor: undefined as unknown,
  vozes: vi.fn(),
}));

vi.mock('expo-speech', () => ({
  speak: (texto: string) => void (som.sistema = texto),
  stop: () => void (som.sistema = null),
  getAvailableVoicesAsync: som.vozes,
}));
vi.mock('expo-audio', () => ({
  setAudioModeAsync: async () => undefined,
  setIsAudioActiveAsync: async () => undefined,
  createAudioPlayer: (inicial: string, opcoes: unknown) => {
    som.reprodutoresCriados += 1;
    som.opcoesDoReprodutor = opcoes;
    let fonte = inicial;
    return {
      // Como o nativo: trocar a fonte de um player tocando já toca a nova.
      replace: (nova: string) => {
        fonte = nova;
        if (som.reprodutor) som.reprodutor = nova;
      },
      setPlaybackRate: (ritmo: number) => void (som.ritmo = ritmo),
      play: () => {
        if (som.recusados.includes(fonte)) throw new Error('arquivo ilegível');
        som.reprodutor = fonte;
      },
      pause: () => void (som.reprodutor = null),
    };
  },
}));
vi.mock('expo-asset', () => ({
  Asset: { fromModule: (modulo: string) => ({ localUri: modulo.split('/').pop() }) },
}));

const opcoes = { velocidade: 0.95, tom: 1 };
const embarcado: CartaoFalado = {
  conceito: 'agua',
  rotulo: 'QUERO ÁGUA',
  personalizado: false,
  voz: { tipo: 'sintetizada' },
};
const gravado: CartaoFalado = { ...embarcado, voz: { tipo: 'gravada', uri: 'mae.m4a' } };
const doSistema: CartaoFalado = { ...embarcado, rotulo: 'QUERO SUCO' };

/** Tudo o que se ouve neste instante. */
const ouvindo = () => [som.sistema, som.reprodutor].filter(Boolean);

let fala: typeof import('../servico-de-fala');

beforeEach(async () => {
  Object.assign(som, {
    sistema: null,
    reprodutor: null,
    ritmo: 0,
    recusados: [],
    reprodutoresCriados: 0,
  });
  som.vozes.mockResolvedValue([]);
  // O reprodutor é do módulo: cada teste começa com o app recém-aberto.
  vi.resetModules();
  fala = await import('../servico-de-fala');
});

describe('um toque novo interrompe o anterior', () => {
  const casos = [
    { nome: 'áudio embarcado', cartao: embarcado, soa: 'agua.mp3' },
    { nome: 'gravação', cartao: gravado, soa: 'mae.m4a' },
    { nome: 'voz do sistema', cartao: doSistema, soa: 'QUERO SUCO' },
  ];
  const pares = casos.flatMap((antes) =>
    casos.map((depois) => ({ de: antes.nome, para: depois.nome, antes, depois })),
  );

  it.each(pares)('$de → $para', ({ antes, depois }) => {
    fala.falarCartao(antes.cartao, opcoes);
    expect(ouvindo()).toEqual([antes.soa]);

    fala.falarCartao(depois.cartao, opcoes);
    expect(ouvindo()).toEqual([depois.soa]);
  });

  it('a frase inteira também cala o cartão que estava tocando', () => {
    fala.falarCartao(gravado, opcoes);
    fala.falar('EU QUERO ÁGUA', opcoes);

    expect(ouvindo()).toEqual(['EU QUERO ÁGUA']);
  });
});

describe('quando uma fonte falha na hora, a próxima fala', () => {
  it('áudio embarcado → voz do sistema', () => {
    som.recusados = ['agua.mp3'];
    fala.falarCartao(embarcado, opcoes);

    expect(ouvindo()).toEqual(['QUERO ÁGUA']);
  });

  it('gravação → áudio embarcado', () => {
    som.recusados = ['mae.m4a'];
    fala.falarCartao(gravado, opcoes);

    expect(ouvindo()).toEqual(['agua.mp3']);
  });

  it('gravação de cartão com rótulo mudado → voz do sistema', () => {
    som.recusados = ['mae.m4a'];
    fala.falarCartao({ ...doSistema, voz: gravado.voz }, opcoes);

    expect(ouvindo()).toEqual(['QUERO SUCO']);
  });
});

it('a velocidade muda o áudio embarcado, mas nunca a gravação da família', () => {
  fala.falarCartao(embarcado, { velocidade: 0.95, tom: 1 });
  expect(som.ritmo).toBe(1);

  fala.falarCartao(embarcado, { velocidade: 0.5, tom: 1 });
  expect(som.ritmo).toBeLessThan(1);

  fala.falarCartao(gravado, { velocidade: 0.5, tom: 1 });
  expect(som.ritmo).toBe(1);
});

describe('prepararFala', () => {
  it('deixa um só reprodutor pronto, em silêncio, e o toque reusa', async () => {
    await fala.prepararFala();
    expect(som.reprodutoresCriados).toBe(1);
    expect(ouvindo()).toEqual([]);

    fala.falarCartao(embarcado, opcoes);
    fala.falarCartao(gravado, opcoes);
    expect(som.reprodutoresCriados).toBe(1);
  });

  it('não espera pela voz do sistema, que pode nunca responder', async () => {
    som.vozes.mockReturnValue(new Promise(() => undefined));
    void fala.prepararFala();

    await vi.waitFor(() => expect(som.reprodutoresCriados).toBe(1));
  });

  // Sem isto, no iOS, pausar o player fecha a sessão de áudio e corta a voz do
  // sistema que acabou de começar.
  it('mantém a sessão de áudio aberta', () => {
    fala.falarCartao(embarcado, opcoes);

    expect(som.opcoesDoReprodutor).toEqual({ keepAudioSessionActive: true });
  });
});
