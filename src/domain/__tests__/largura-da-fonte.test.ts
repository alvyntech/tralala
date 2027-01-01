/**
 * O app calcula a letra do rótulo sem medir o texto na tela. Aqui a estimativa é
 * comparada com o arquivo da fonte: se ela ficar curta, uma palavra sai partida.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import app from '../../../app.json';
import { borda, fonte, letraDoRotulo as letras, toque } from '@/design-system/tokens';
import { CATALOGO } from '@/domain/catalogo';
import { larguraDe, letraDoRotulo } from '@/domain/rotulo';
import { espacoDoRotulo } from '@/features/prancha/medidas';

const raiz = resolve(import.meta.dirname, '../../..');

/** As tabelas que importam de um TTF: letra para glifo, e glifo para largura. */
function abrir(arquivo: string) {
  const bytes = readFileSync(resolve(raiz, arquivo));
  const tabela = (nome: string) => {
    for (let i = 12; i < 12 + 16 * bytes.readUInt16BE(4); i += 16) {
      if (bytes.toString('latin1', i, i + 4) === nome) return bytes.readUInt32BE(i + 8);
    }
    throw new Error(`${arquivo} sem a tabela ${nome}`);
  };
  const [cmap, hhea, hmtx, head, os2] = ['cmap', 'hhea', 'hmtx', 'head', 'OS/2'].map(tabela) as [
    number, number, number, number, number,
  ];

  const mapas = Array.from({ length: bytes.readUInt16BE(cmap + 2) }, (_, i) =>
    cmap + bytes.readUInt32BE(cmap + 4 + 8 * i + 4),
  );
  const mapa = mapas.find((inicio) => bytes.readUInt16BE(inicio) === 4)!;
  const dobro = bytes.readUInt16BE(mapa + 6);
  const glifo = (codigo: number) => {
    for (let i = 0; i < dobro; i += 2) {
      const fim = bytes.readUInt16BE(mapa + 14 + i);
      if (codigo > fim) continue;
      const inicio = bytes.readUInt16BE(mapa + 16 + dobro + i);
      if (codigo < inicio) return 0;
      const delta = bytes.readUInt16BE(mapa + 16 + 2 * dobro + i);
      const desvio = mapa + 16 + 3 * dobro + i;
      const salto = bytes.readUInt16BE(desvio);
      if (salto === 0) return (codigo + delta) % 65536;
      const achado = bytes.readUInt16BE(desvio + salto + 2 * (codigo - inicio));
      return achado === 0 ? 0 : (achado + delta) % 65536;
    }
    return 0;
  };

  const ultima = bytes.readUInt16BE(hhea + 34) - 1;
  const unidades = bytes.readUInt16BE(head + 18);
  return {
    peso: bytes.readUInt16BE(os2 + 4),
    tem: (letra: string) => glifo(letra.codePointAt(0)!) !== 0,
    largura: (texto: string) =>
      [...texto].reduce(
        (soma, letra) =>
          soma + bytes.readUInt16BE(hmtx + 4 * Math.min(glifo(letra.codePointAt(0)!), ultima)) / unidades,
        0,
      ),
  };
}

const rotulo = abrir('assets/fontes/Nunito-Black.ttf');
const ROTULOS = CATALOGO.flatMap(({ cartoes }) => cartoes.map((cartao) => cartao.rotulo));

describe('a estimativa de largura', () => {
  it.each([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?:;'-"])('cobre "%s" sem exagero', (letra) => {
    expect(rotulo.tem(letra)).toBe(true);
    expect(larguraDe(letra)).toBeGreaterThanOrEqual(rotulo.largura(letra));
    expect(larguraDe(letra)).toBeLessThan(rotulo.largura(letra) + 0.07);
  });

  it('a letra com acento tem a largura da letra sem ele', () => {
    for (const letra of 'ÁÀÂÃÉÊÍÓÔÕÚÜÇ') {
      expect(rotulo.tem(letra), letra).toBe(true);
      expect(rotulo.largura(letra)).toBeCloseTo(rotulo.largura(letra.normalize('NFD')[0]!), 3);
    }
  });
});

describe('os 27 rótulos no menor cartão que o app oferece', () => {
  const cartao = { width: toque.cartao, height: toque.cartao };

  it.each(Object.keys(letras) as (keyof typeof letras)[])('%s: nenhuma palavra é partida', (tamanho) => {
    expect(ROTULOS).toHaveLength(27);
    for (const espessura of [borda.cartao, borda.cartaoGrande]) {
      const livre = espacoDoRotulo(cartao, espessura, false);
      for (const texto of ROTULOS) {
        const letra = letraDoRotulo(texto, letras[tamanho], livre);
        for (const palavra of texto.split(' ')) {
          expect(rotulo.largura(palavra) * letra.tamanho, texto).toBeLessThanOrEqual(livre.largura);
        }
      }
    }
  });
});

it('o app.json embute os mesmos pesos no iOS e no Android', () => {
  const [, opcoes] = app.expo.plugins.find((plugin) => plugin[0] === 'expo-font') as unknown as [
    string,
    {
      ios: { fonts: string[] };
      android: { fonts: { fontFamily: string; fontDefinitions: { path: string; weight: number }[] }[] };
    },
  ];
  const [familia] = opcoes.android.fonts;

  expect(familia!.fontFamily).toBe(fonte.familia);
  expect(familia!.fontDefinitions.map(({ path }) => path)).toEqual(opcoes.ios.fonts);
  for (const { path, weight } of familia!.fontDefinitions) expect(abrir(path).peso).toBe(weight);
});
