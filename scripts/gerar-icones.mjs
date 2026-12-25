/**
 * Gera os PNG do ícone e da abertura a partir dos SVG de `assets/brand/`.
 *
 * Rode `npm run icones` depois de mudar um SVG. O sharp vem pelo npx, com a versão
 * fixada, para não virar dependência do app. Precisa de internet na primeira vez.
 */

import { execFileSync } from 'node:child_process';
import { copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const marca = (nome) => join(raiz, 'assets/brand', nome);

/** [SVG, PNG, lado em px, opaco]. A App Store recusa ícone com canal alfa. */
const IMAGENS = [
  ['icone.svg', 'assets/icon.png', 1024, true],
  ['icone-adaptativo.svg', 'assets/adaptive-icon.png', 1024, false],
  ['icone-monocromatico.svg', 'assets/monochrome-icon.png', 1024, false],
  ['icone-aba.svg', 'assets/favicon.png', 48, false],
  // Quatro vezes o tamanho na tela, em dp: o que pede o Android mais denso.
  ['abertura-ios.svg', 'assets/splash-icon.png', 316 * 4, false],
  ['abertura-android.svg', 'assets/splash-icon-android.png', 288 * 4, false],
  ['icone.svg', 'site/icone-180.png', 180, true],
];

for (const [svg, png, lado, opaco] of IMAGENS) {
  const comandos = ['resize', String(lado), String(lado)];
  if (opaco) comandos.push('--', 'removeAlpha');
  execFileSync(
    'npx',
    ['--yes', 'sharp-cli@5.2.0', '-i', marca(svg), '-o', join(raiz, png), ...comandos],
    { stdio: ['ignore', 'ignore', 'inherit'] },
  );
  console.log(png);
}

copyFileSync(marca('icone-aba.svg'), join(raiz, 'site/icone.svg'));
