/**
 * No Metro, `require('x.mp3')` devolve o número do asset, e a letra também. Em Node,
 * tentaria executar o arquivo. Aqui ele devolve o caminho do arquivo, e continua falhando se o
 * arquivo não existir.
 */

import { createRequire } from 'node:module';

for (const extensao of ['.mp3', '.ttf']) {
  createRequire(import.meta.url).extensions[extensao] = (modulo, caminho) => {
    modulo.exports = caminho;
  };
}
