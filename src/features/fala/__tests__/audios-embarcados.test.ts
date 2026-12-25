import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

import { expect, it } from 'vitest';

import { DEFINICAO_POR_CONCEITO } from '@/domain/catalogo';
import { AUDIO_POR_CONCEITO } from '../audios-embarcados';

const conceitos = [...DEFINICAO_POR_CONCEITO.keys()];

it('o mapa tem exatamente os conceitos do catálogo', () => {
  expect(Object.keys(AUDIO_POR_CONCEITO).sort()).toEqual([...conceitos].sort());
});

it.each(conceitos)('%s tem o seu próprio MP3', (conceito) => {
  // Fora do Metro, o `require` devolve o caminho do arquivo (ver vitest.setup.ts).
  const caminho = String(AUDIO_POR_CONCEITO[conceito]);

  expect(basename(caminho)).toBe(`${conceito}.mp3`);
  expect(readFileSync(caminho).subarray(0, 3).toString()).toBe('ID3');
});
