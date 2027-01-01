/**
 * O serviço de fala com os dois motores de som trocados por dublês que guardam o
 * que está tocando agora. O que importa aqui é o que se ouve, não a ordem das
 * chamadas: em nenhum momento podem soar duas vozes.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { CartaoFalado } from '@/domain/voz';
import { PAUSA_ENTRE_PALAVRAS_MS } from '../sequencia';

interface AvisosDoSistema {
  onStart: () => void;
  onDone: () => void;
  onStopped: () => void;
  onError: () => void;
}

const som = vi.hoisted(() => ({
  sistema: null as string | null,
  reprodutor: null as string | null,
  ritmo: 0,
  recusados: [] as string[],
  reprodutoresCriados: 0,
  opcoesDoReprodutor: undefined as unknown,
  vozes: vi.fn(),
  avisosDoSistema: undefined as unknown,
  /** Onde o reprodutor está no áudio, em segundos. */
  posicao: 0,
  avisarDoReprodutor: (_situacao: object): void => undefined,
}));

vi.mock('expo-speech', () => ({
  speak: (texto: string, avisos: unknown) => {
    som.sistema = texto;
    som.avisosDoSistema = avisos;
  },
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
      get currentTime() {
        return som.posicao;
      },
      addListener: (_evento: string, ouvinte: typeof som.avisarDoReprodutor) => {
        som.avisarDoReprodutor = ouvinte;
      },
      // Como o nativo: trocar a fonte de um player tocando já toca a nova.
      replace: (nova: string) => {
        fonte = nova;
        som.posicao = 0;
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
const doSistema: CartaoFalado = { ...embarcado, id: 'suco', rotulo: 'QUERO SUCO' };

/** Tudo o que se ouve neste instante. */
const ouvindo = () => [som.sistema, som.reprodutor].filter(Boolean);

const avisosDoSistema = () => som.avisosDoSistema as AvisosDoSistema;
const audioTocando = () => som.avisarDoReprodutor({ playing: true, didJustFinish: false });
const avisoDeFim = { playing: false, didJustFinish: true, currentTime: 1 };

/** O que está soando chega ao fim, e a pausa passa. */
function terminarPalavra(): void {
  if (som.sistema) {
    som.sistema = null;
    avisosDoSistema().onDone();
  } else {
    som.reprodutor = null;
    som.posicao = 1;
    som.avisarDoReprodutor(avisoDeFim);
  }
  vi.advanceTimersByTime(PAUSA_ENTRE_PALAVRAS_MS);
}

let fala: typeof import('../servico-de-fala');
let useSom: typeof import('@/stores/som.store').useSom;
const mudo = () => useSom.getState().cartaoMudo?.rotulo ?? null;

beforeEach(async () => {
  vi.useFakeTimers();
  Object.assign(som, {
    sistema: null,
    reprodutor: null,
    ritmo: 0,
    recusados: [],
    reprodutoresCriados: 0,
    posicao: 0,
  });
  som.vozes.mockResolvedValue([]);
  // O reprodutor é do módulo: cada teste começa com o app recém-aberto.
  vi.resetModules();
  fala = await import('../servico-de-fala');
  ({ useSom } = await import('@/stores/som.store'));
});
afterEach(() => vi.useRealTimers());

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
    fala.falarFrase([doSistema, embarcado], opcoes);

    expect(ouvindo()).toEqual(['QUERO SUCO']);
  });

  it('ouvir a gravação no modo cuidador cala a frase, e ela não volta', () => {
    fala.falarFrase([embarcado, doSistema], opcoes);
    fala.reproduzirGravacao('mae.m4a');
    expect(ouvindo()).toEqual(['mae.m4a']);

    terminarPalavra();
    expect(ouvindo()).toEqual([]);
  });
});

describe('a frase inteira', () => {
  it('mistura as três vozes, cada cartão com a que tem sozinho', () => {
    const cartoes = [embarcado, gravado, doSistema, embarcado];
    const sozinhos = cartoes.map((cartao) => {
      fala.falarCartao(cartao, opcoes);
      return ouvindo();
    });

    fala.falarFrase(cartoes, opcoes);
    const naFrase = cartoes.map(() => {
      const agora = ouvindo();
      terminarPalavra();
      return agora;
    });

    expect(naFrase).toEqual([['agua.mp3'], ['mae.m4a'], ['QUERO SUCO'], ['agua.mp3']]);
    expect(naFrase).toEqual(sozinhos);
    expect(ouvindo()).toEqual([]);
  });

  it('para no toque em um cartão, e o fim da palavra tocada não a retoma', () => {
    fala.falarFrase([embarcado, gravado], opcoes);
    fala.falarCartao(doSistema, opcoes);
    expect(ouvindo()).toEqual(['QUERO SUCO']);

    terminarPalavra();
    expect(ouvindo()).toEqual([]);
  });

  it('pararFala cala a palavra e cancela o resto', () => {
    fala.falarFrase([embarcado, gravado], opcoes);
    fala.pararFala();
    vi.advanceTimersByTime(60_000);

    expect(ouvindo()).toEqual([]);
  });

  // O aviso do reprodutor não diz de qual arquivo é.
  it('o fim atrasado do áudio anterior não pula a primeira palavra', () => {
    fala.falarCartao(gravado, opcoes);
    fala.falarFrase([embarcado, doSistema], opcoes);
    som.avisarDoReprodutor(avisoDeFim);
    vi.advanceTimersByTime(PAUSA_ENTRE_PALAVRAS_MS);
    expect(ouvindo()).toEqual(['agua.mp3']);

    terminarPalavra();
    expect(ouvindo()).toEqual(['QUERO SUCO']);
  });

  it('o "parou" da voz interrompida não pula a primeira palavra', () => {
    fala.falarCartao(doSistema, opcoes);
    const antigos = avisosDoSistema();
    fala.falarFrase([doSistema, embarcado], opcoes);
    antigos.onStopped();
    vi.advanceTimersByTime(PAUSA_ENTRE_PALAVRAS_MS);

    expect(ouvindo()).toEqual(['QUERO SUCO']);
  });

  it('segue quando a voz do sistema dá erro', () => {
    fala.falarFrase([doSistema, embarcado], opcoes);
    avisosDoSistema().onError();

    expect(ouvindo()).toEqual(['agua.mp3']);
  });

  it('segue num aparelho em que a voz do sistema nunca responde', () => {
    fala.falarFrase([doSistema, embarcado], opcoes);
    // Passa da espera da voz do sistema, mas não da do áudio seguinte.
    vi.advanceTimersByTime(7000);

    expect(ouvindo()).toEqual(['agua.mp3']);
  });

  it('segue quando o áudio começa e nunca avisa o fim', () => {
    fala.falarFrase([gravado, doSistema], opcoes);
    audioTocando();
    vi.advanceTimersByTime(2000 + PAUSA_ENTRE_PALAVRAS_MS);

    expect(ouvindo()).toEqual(['QUERO SUCO']);
  });
});

it('uma gravação que não abre, sem avisar nada, dá lugar à próxima voz', () => {
  fala.falarCartao(gravado, opcoes);
  vi.advanceTimersByTime(2000);

  expect(ouvindo()).toEqual(['agua.mp3']);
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

describe('cartão mudo', () => {
  /** Tempo de sobra para qualquer fonte desistir. */
  const DESISTIR_MS = 20_000;

  it('a voz do sistema que nunca responde deixa o cartão mudo', () => {
    fala.falarCartao(doSistema, opcoes);
    expect(mudo()).toBeNull();

    vi.advanceTimersByTime(DESISTIR_MS);
    expect(mudo()).toBe('QUERO SUCO');
  });

  it('abrir o cadeado antes de o app desistir não apaga a falha', () => {
    fala.falarCartao(doSistema, opcoes);
    vi.advanceTimersByTime(2000);
    fala.pararFala();

    expect(mudo()).toBe('QUERO SUCO');
  });

  it('na frase, a palavra seguinte não esconde a que ficou muda', () => {
    fala.falarFrase([doSistema, embarcado], opcoes);
    avisosDoSistema().onError();
    audioTocando();

    expect(ouvindo()).toEqual(['agua.mp3']);
    expect(mudo()).toBe('QUERO SUCO');
  });

  it('some quando a voz do sistema volta', () => {
    fala.falarCartao(doSistema, opcoes);
    vi.advanceTimersByTime(DESISTIR_MS);
    fala.falarCartao({ ...doSistema, conceito: 'tia', rotulo: 'TIA' }, opcoes);
    expect(mudo()).toBe('QUERO SUCO');

    avisosDoSistema().onStart();
    expect(mudo()).toBeNull();
  });

  it('não acusa o cartão que falou por outra fonte', () => {
    som.recusados = ['mae.m4a'];
    fala.falarCartao(gravado, opcoes);
    audioTocando();
    vi.advanceTimersByTime(DESISTIR_MS);

    expect(mudo()).toBeNull();
  });
});

describe('qual voz do aparelho fala', () => {
  const rede = { language: 'pt-BR', identifier: 'pt-br-x-afs-network' };
  const local = { language: 'pt-BR', identifier: 'pt-br-x-afs-local' };
  const dePortugal = { language: 'pt-PT', identifier: 'pt-pt-x-jfb-local' };
  const ingles = { language: 'en-US', identifier: 'en-us-x-tpf-local' };

  it.each([
    ['a local, mesmo depois da de rede na lista', [ingles, rede, local], local],
    ['a do Brasil antes da de Portugal', [dePortugal, local], local],
    ['a de Portugal, se a do Brasil depende da internet', [rede, dePortugal], dePortugal],
    ['a de rede, na falta de outra', [ingles, rede], rede],
  ])('%s', async (_, vozes, esperada) => {
    som.vozes.mockResolvedValue(vozes);
    await fala.prepararFala();
    fala.falarCartao(doSistema, opcoes);

    expect(som.avisosDoSistema).toMatchObject({ voice: esperada.identifier });
    expect(useSom.getState().semVozEmPortugues).toBe(false);
  });
});

describe('voz em português que falta', () => {
  const semVoz = () => useSom.getState().semVozEmPortugues;

  it('avisa quando o aparelho responde sem ela', async () => {
    som.vozes.mockResolvedValue([{ language: 'en-US', identifier: 'en' }]);
    await fala.prepararFala();

    expect(semVoz()).toBe(true);
  });

  it('avisa quando o aparelho nunca responde, e corrige se a lista chegar', async () => {
    let responder = (_vozes: object[]): void => undefined;
    som.vozes.mockReturnValue(new Promise((resolver) => (responder = resolver)));
    const preparo = fala.prepararFala();

    await vi.advanceTimersByTimeAsync(4999);
    expect(semVoz()).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(semVoz()).toBe(true);

    responder([{ language: 'pt-BR', identifier: 'pt' }]);
    await preparo;
    expect(semVoz()).toBe(false);
  });

  it('com a voz instalada, não avisa nem depois do limite', async () => {
    som.vozes.mockResolvedValue([{ language: 'pt-BR', identifier: 'pt' }]);
    await fala.prepararFala();
    await vi.advanceTimersByTimeAsync(60_000);

    expect(semVoz()).toBe(false);
  });
});
