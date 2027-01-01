/**
 * Gera os desenhos de Téo, Lia e Dani em `src/features/ilustracoes/redesign/`.
 *
 * A origem é `docs/prototype/src/personagens.mjs`, onde cada cena é montada com as
 * mesmas peças para os três. Mude a cena lá e rode `npm run personagens`: nos arquivos
 * gerados, um caminho corrigido à mão se perde, e o teste acusa a diferença.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PRANCHAS } from '../docs/prototype/src/catalogo.mjs';
import { cena } from '../docs/prototype/src/personagens.mjs';

const destino = resolve(import.meta.dirname, '../src/features/ilustracoes/redesign');

/** Na ordem do protótipo, que escolhe o personagem pelo número. */
export const NOMES = ['teo', 'lia', 'dani'];

const conceitos = PRANCHAS.flatMap(({ cartoes }) => cartoes.map(([conceito]) => conceito));

const paraJsx = (svg) =>
  svg
    .replaceAll(/<(\/?)(path|g|ellipse)(?=[ >])/g, (_, fim, nome) => `<${fim}${nome[0].toUpperCase()}${nome.slice(1)}`)
    .replaceAll('stroke-width=', 'strokeWidth=')
    .replaceAll('stroke-linecap=', 'strokeLinecap=')
    .replaceAll('stroke-linejoin=', 'strokeLinejoin=')
    .replaceAll('><', '>\n    <');

export function gerar(nome) {
  const cenas = conceitos.map(
    (conceito) => `  '${conceito}': () => (\n    ${paraJsx(cena(conceito, NOMES.indexOf(nome)))}\n  ),\n`,
  );
  return `/** Gerado por \`npm run personagens\`. Não edite os caminhos à mão. */

import { Ellipse, G, Path } from 'react-native-svg';

export const ${nome} = {
${cenas.join('')}} as const;
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(destino, { recursive: true });
  for (const nome of NOMES) writeFileSync(join(destino, `${nome}.tsx`), gerar(nome));
  console.log(`${NOMES.length} personagens com ${conceitos.length} cenas em ${destino}`);
}
