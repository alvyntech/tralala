/**
 * No Metro, `require('x.mp3')` devolve o número do asset. Em Node, tentaria
 * executar o MP3. Aqui ele devolve o caminho do arquivo, e continua falhando se o
 * arquivo não existir.
 */

import { createRequire } from 'node:module';

createRequire(import.meta.url).extensions['.mp3'] = (modulo, caminho) => {
  modulo.exports = caminho;
};
