import { crc32 } from 'node:zlib';
import { describe, expect, it } from 'vitest';

import {
  TAMANHO_DO_FIM,
  cabecalhoLocal,
  diretorioCentral,
  indiceEhNosso,
  lerDiretorio,
  lerFim,
  pareceZip,
  somar,
} from '../zip';

const bytes = (texto: string) => new TextEncoder().encode(texto);

it('a soma é o CRC-32 dos outros programas, inteira ou em pedaços', () => {
  const conteudo = Uint8Array.from({ length: 5000 }, (_, i) => (i * 31) % 256);
  expect(somar(bytes('123456789'))).toBe(0xcbf43926);
  expect(somar(conteudo)).toBe(crc32(conteudo));
  expect(somar(conteudo.subarray(1234), somar(conteudo.subarray(0, 1234)))).toBe(crc32(conteudo));
});

describe('índice', () => {
  const um = { nome: 'midias/1.jpg', tamanho: 10, soma: 0xffffffff, inicio: 0 };
  const dois = { nome: 'manifesto.json', tamanho: 7, soma: 2, inicio: 52 };
  const inicio = 52 + 44 + 7;
  const escrito = diretorioCentral([um, dois], inicio);
  const indice = escrito.subarray(0, -TAMANHO_DO_FIM);
  const fim = escrito.subarray(-TAMANHO_DO_FIM);

  it('volta igual', () => {
    expect(pareceZip(cabecalhoLocal(um))).toBe(true);
    expect(lerFim(fim, inicio + escrito.length)).toEqual({ inicio, tamanho: indice.length });
    expect(lerDiretorio(indice)).toEqual([um, dois]);
    expect(indiceEhNosso([um, dois], indice, inicio)).toBe(true);
  });

  it('percebe arquivo cortado, com sobra ou sem o fim', () => {
    expect(lerFim(fim, inicio + escrito.length - 1)).toBeNull();
    expect(lerFim(fim, inicio + escrito.length + 1)).toBeNull();
    expect(lerFim(new Uint8Array(TAMANHO_DO_FIM), TAMANHO_DO_FIM)).toBeNull();
    expect(lerDiretorio(indice.subarray(0, -1))).toBeNull();
  });

  it('não aceita entrada comprimida, que poderia crescer ao abrir', () => {
    const comprimido = indice.slice();
    comprimido[10] = 8;
    expect(indiceEhNosso(lerDiretorio(comprimido)!, comprimido, inicio)).toBe(false);
  });

  it('não aceita entradas sobrepostas nem espaço escondido entre elas', () => {
    for (const lugar of [51, 53]) {
      const entradas = [um, { ...dois, inicio: lugar }];
      const outro = diretorioCentral(entradas, inicio).subarray(0, -TAMANHO_DO_FIM);
      expect(indiceEhNosso(entradas, outro, inicio)).toBe(false);
    }
  });
});
