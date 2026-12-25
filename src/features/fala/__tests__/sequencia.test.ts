/**
 * A ordem da frase, sem som nenhum: quem toca aqui é um dublê que guarda cada
 * chamada e deixa o teste dar os avisos na hora que quiser.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  criarSequencia,
  PAUSA_ENTRE_PALAVRAS_MS,
  SILENCIO_PERCEBIDO_MS,
  type Sequencia,
  type Sinal,
} from '../sequencia';

const ESPERA_MS = 2000;

let tocadas: { fonte: string; avisar: (sinal: Sinal) => void }[];
let calar: ReturnType<typeof vi.fn<() => void>>;
let sequencia: Sequencia<string>;
let recusadas: string[];
/** O que a sequência contou: `item:fonte`, ou `item:mudo`. */
let contados: string[];

const tocarFonte = (fonte: string, avisar: (sinal: Sinal) => void) => {
  tocadas.push({ fonte, avisar });
  return recusadas.includes(fonte) ? null : ESPERA_MS;
};
const tocar = (...itens: string[][]) =>
  sequencia.tocar(itens, tocarFonte, (item, tocou) => {
    contados.push(`${item}:${tocou ?? 'mudo'}`);
  });
const ordem = () => tocadas.map(({ fonte }) => fonte);
const avisar = (sinal: Sinal, qual = tocadas.length - 1) => tocadas[qual]!.avisar(sinal);
const passar = (ms: number) => vi.advanceTimersByTime(ms);

beforeEach(() => {
  vi.useFakeTimers();
  tocadas = [];
  recusadas = [];
  contados = [];
  calar = vi.fn<() => void>();
  sequencia = criarSequencia<string>(calar);
});
afterEach(() => vi.useRealTimers());

describe('ordem', () => {
  it('começa a primeira na hora e só avança no fim de cada uma, depois da pausa', () => {
    tocar(['eu'], ['quero'], ['agua']);
    expect(ordem()).toEqual(['eu']);

    avisar('tocando');
    passar(ESPERA_MS - 1);
    expect(ordem()).toEqual(['eu']);

    avisar('fim');
    passar(PAUSA_ENTRE_PALAVRAS_MS - 1);
    expect(ordem()).toEqual(['eu']);
    passar(1);
    expect(ordem()).toEqual(['eu', 'quero']);

    avisar('fim');
    passar(PAUSA_ENTRE_PALAVRAS_MS);
    expect(ordem()).toEqual(['eu', 'quero', 'agua']);
  });

  it('com um item só, termina sem deixar relógio ligado', () => {
    tocar(['eu']);
    avisar('fim');

    expect(vi.getTimerCount()).toBe(0);
    expect(ordem()).toEqual(['eu']);
  });

  it('um aviso de fim repetido não pula palavra', () => {
    tocar(['eu'], ['quero'], ['agua']);
    avisar('fim', 0);
    avisar('fim', 0);
    passar(PAUSA_ENTRE_PALAVRAS_MS);
    avisar('fim', 0);
    passar(PAUSA_ENTRE_PALAVRAS_MS);

    expect(ordem()).toEqual(['eu', 'quero']);
  });
});

describe('interrupção', () => {
  it('no meio de uma palavra, cala e não continua', () => {
    tocar(['eu'], ['quero']);
    avisar('tocando');
    calar.mockClear();
    sequencia.parar();
    expect(calar).toHaveBeenCalledTimes(1);

    avisar('fim');
    passar(60_000);
    expect(ordem()).toEqual(['eu']);
  });

  it('durante a pausa, a próxima palavra não sai', () => {
    tocar(['eu'], ['quero']);
    avisar('fim');
    passar(PAUSA_ENTRE_PALAVRAS_MS / 2);
    sequencia.parar();

    passar(60_000);
    expect(ordem()).toEqual(['eu']);
  });

  it('tocar de novo recomeça do início', () => {
    tocar(['eu'], ['quero']);
    avisar('fim');
    passar(PAUSA_ENTRE_PALAVRAS_MS);
    tocar(['eu'], ['quero']);

    expect(ordem()).toEqual(['eu', 'quero', 'eu']);
  });

  it.each(['fim', 'falha', 'tocando'] as const)(
    'o aviso atrasado "%s" da fila antiga não mexe na nova',
    (sinal) => {
      tocar(['antiga', 'reserva'], ['outra']);
      tocar(['eu'], ['quero']);
      avisar(sinal, 0);
      passar(PAUSA_ENTRE_PALAVRAS_MS);
      expect(ordem()).toEqual(['antiga', 'eu']);

      avisar('fim', 1);
      passar(PAUSA_ENTRE_PALAVRAS_MS);
      expect(ordem()).toEqual(['antiga', 'eu', 'quero']);
    },
  );
});

describe('falha', () => {
  it('na hora: a próxima fonte do mesmo item toca sem espera', () => {
    recusadas = ['gravada'];
    tocar(['gravada', 'embarcada'], ['quero']);

    expect(ordem()).toEqual(['gravada', 'embarcada']);
  });

  it('depois de aceitar: a próxima fonte também assume', () => {
    tocar(['gravada', 'embarcada'], ['quero']);
    avisar('falha');

    expect(ordem()).toEqual(['gravada', 'embarcada']);
  });

  it('se nenhuma fonte toca, pula para o item seguinte', () => {
    recusadas = ['gravada', 'sistema'];
    tocar(['gravada', 'sistema'], ['quero']);

    expect(ordem()).toEqual(['gravada', 'sistema', 'quero']);
  });

  it('se nada toca, termina quieto', () => {
    recusadas = ['eu', 'quero'];
    tocar(['eu'], ['quero']);

    expect(ordem()).toEqual(['eu', 'quero']);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('quem nunca avisa o fim não trava a frase', () => {
  it('sem ter começado, vale como falha: tenta a próxima fonte', () => {
    tocar(['gravada', 'sistema'], ['quero']);
    calar.mockClear();
    passar(ESPERA_MS);

    expect(ordem()).toEqual(['gravada', 'sistema']);
    expect(calar).toHaveBeenCalledTimes(1);
  });

  it('já tocando, segue para a palavra seguinte sem repetir a atual', () => {
    tocar(['gravada', 'sistema'], ['quero']);
    avisar('tocando');
    passar(ESPERA_MS + PAUSA_ENTRE_PALAVRAS_MS);

    expect(ordem()).toEqual(['gravada', 'quero']);
  });

  it('um áudio longo toca até o fim enquanto der sinal', () => {
    tocar(['gravada'], ['quero']);
    for (let i = 0; i < 40; i += 1) {
      avisar('tocando');
      passar(500);
    }

    expect(ordem()).toEqual(['gravada']);
  });
});

describe('conta quem falou e quem ficou mudo', () => {
  it('uma vez por item, com a fonte que tocou de verdade', () => {
    recusadas = ['gravada'];
    tocar(['gravada', 'embarcada'], ['quero']);
    expect(contados).toEqual([]);

    avisar('tocando');
    avisar('tocando');
    avisar('fim');
    passar(PAUSA_ENTRE_PALAVRAS_MS);
    // Curto demais para avisar que começou.
    avisar('fim');

    expect(contados).toEqual(['0:embarcada', '1:quero']);
  });

  it('o item sem nenhuma fonte fica mudo, e a frase segue', () => {
    recusadas = ['gravada', 'sistema'];
    tocar(['gravada', 'sistema'], ['quero']);
    avisar('tocando');

    expect(contados).toEqual(['0:mudo', '1:quero']);
  });

  it('quem nunca responde só fica mudo depois da última fonte', () => {
    tocar(['gravada', 'sistema']);
    passar(ESPERA_MS);
    expect(contados).toEqual([]);

    passar(ESPERA_MS);
    expect(contados).toEqual(['0:mudo']);
  });

  it.each([
    { nome: 'um toque novo', interromper: () => tocar(['agua']) },
    { nome: 'parar', interromper: () => sequencia.parar() },
  ])('$nome não apaga um silêncio que já deu para perceber', ({ interromper }) => {
    tocar(['suco']);
    passar(SILENCIO_PERCEBIDO_MS);
    interromper();

    expect(contados).toEqual(['0:mudo']);
  });

  it('interromper antes disso, depois de tocar ou na pausa não conta como mudo', () => {
    tocar(['suco']);
    passar(SILENCIO_PERCEBIDO_MS - 1);
    tocar(['agua'], ['quero']);
    avisar('tocando');
    passar(SILENCIO_PERCEBIDO_MS);
    sequencia.parar();
    tocar(['eu'], ['quero']);
    avisar('fim');
    sequencia.parar();
    passar(60_000);
    sequencia.parar();

    expect(contados).toEqual(['0:agua', '0:eu']);
  });

  it('o som novo é pedido antes de contar o anterior', () => {
    tocar(['suco']);
    passar(SILENCIO_PERCEBIDO_MS);
    let jaPedidas: string[] = [];
    sequencia.tocar([['antigo']], tocarFonte, () => (jaPedidas = ordem()));
    passar(SILENCIO_PERCEBIDO_MS);
    tocar(['novo']);

    expect(jaPedidas.at(-1)).toBe('novo');
  });
});
