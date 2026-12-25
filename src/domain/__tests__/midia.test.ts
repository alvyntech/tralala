import { describe, expect, it } from 'vitest';

import { ehCaminhoDeMidia, paraCaminhoRelativo, paraUriAbsoluta } from '../midia';

const IOS =
  'file:///var/mobile/Containers/Data/Application/0F3A-11/Documents/cartoes/fotos/a1.jpg';
const ANDROID = 'file:///data/user/0/com.alvyntech.tralala/files/cartoes/audios/b2.m4a';

describe('do endereço completo para o relativo', () => {
  it.each([
    ['iOS', IOS, 'cartoes/fotos/a1.jpg'],
    ['Android', ANDROID, 'cartoes/audios/b2.m4a'],
    ['já relativo', 'cartoes/fotos/a1.jpg', 'cartoes/fotos/a1.jpg'],
    [
      'percent-encoding, na pasta e no nome',
      'file:///Users/a%20b/%2540ana%252Ftralala/cartoes/fotos/minha%20av%C3%B3.jpg',
      'cartoes/fotos/minha%20av%C3%B3.jpg',
    ],
  ])('%s', (_caso, entrada, esperado) => {
    expect(paraCaminhoRelativo(entrada)).toBe(esperado);
  });

  it.each(['file:///outro/lugar/a1.jpg', 'meuscartoes/fotos/a1.jpg', 'agua', ''])(
    'não mexe no que não conhece: "%s"',
    (valor) => {
      expect(paraCaminhoRelativo(valor)).toBe(valor);
      expect(paraUriAbsoluta(valor, 'file:///docs/')).toBe(valor);
      expect(ehCaminhoDeMidia(valor)).toBe(false);
    },
  );
});

it.each(['file:///nova/Documents/', 'file:///nova/Documents'])(
  'aponta para a pasta de agora: %s',
  (pasta) => {
    expect(paraUriAbsoluta(paraCaminhoRelativo(IOS), pasta)).toBe(
      'file:///nova/Documents/cartoes/fotos/a1.jpg',
    );
  },
);

it('ida e volta não codifica de novo o que já veio codificado', () => {
  const uri = 'file:///a%20b/cartoes/fotos/minha%20av%C3%B3.jpg';
  expect(paraUriAbsoluta(paraCaminhoRelativo(uri), 'file:///a%20b/')).toBe(uri);
});
