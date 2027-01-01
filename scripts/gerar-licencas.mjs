/**
 * Gera `src/features/cuidador/licencas.ts`: os avisos de autoria das bibliotecas que
 * vão dentro do app. MIT, ISC, BSD e Apache pedem que o aviso acompanhe cada cópia.
 *
 * A lista sai do bundle de verdade, e não do package.json: ele traz ferramentas que
 * ficam de fora e não cita o que as bibliotecas trazem junto. As fontes entram pela
 * lista `FONTES`, porque também ficam fora do bundle. Rode `npm run licencas`
 * depois de mudar as dependências. Código nativo do Android e do iOS não passa pelo
 * bundle e fica fora desta lista.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const destino = join(raiz, 'src/features/cuidador/licencas.ts');
const saida = mkdtempSync(join(tmpdir(), 'tralala-licencas-'));

/** As fontes vão no app pelo `app.json`, e não pelo bundle. */
const FONTES = [
  {
    licenca: 'SIL Open Font License 1.1',
    nome: 'Nunito 3.602',
    autoria: 'Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito)',
    arquivo: 'assets/fontes/OFL.txt',
  },
];

/** O texto de cada licença, tirado de um pacote que a traz inteira. */
const MODELOS = {
  MIT: 'react',
  ISC: 'semver',
  'BSD-3-Clause': 'ieee754',
  'BSD-2-Clause': 'whatwg-url-without-unicode/node_modules/webidl-conversions',
  'Apache-2.0': 'react-aria',
};

const pastaDe = (pacote) => join(raiz, 'node_modules', pacote);

function lerLicenca(pacote) {
  const pasta = pastaDe(pacote);
  const arquivo = readdirSync(pasta).find((nome) => /^(licen[sc]e|copying)/i.test(nome));
  return arquivo ? readFileSync(join(pasta, arquivo), 'utf8').replaceAll('\r', '') : '';
}

const ehAutoria = (linha) => /^\W*[Cc]opyright\s+(\([Cc]\)|©|\d|[A-Z])/.test(linha);

/** Quem assina o pacote. Sem arquivo de licença, vale o autor do package.json. */
function autoriaDe(pacote, { author }) {
  const linhas = lerLicenca(pacote)
    .split('\n')
    .map((linha) => linha.trim())
    // O modelo em branco no fim da Apache não é aviso de ninguém.
    .filter((linha) => ehAutoria(linha) && !/\[yyyy\]|copyright (owner|holder|notice)/i.test(linha));
  const autoria = [...new Set(linhas)].join(' ') || (typeof author === 'string' ? author : author?.name);
  // O nome é o que a licença pede. O e-mail de terceiros não: nesta área, o único
  // endereço para escrever é o do Tralalá.
  return (autoria ?? '').replaceAll(/\s*<[^>]*@[^>]*>/g, '');
}

const semQuebras = (texto) =>
  texto
    .split(/\n\s*\n/)
    .map((paragrafo) => paragrafo.split('\n').map((linha) => linha.trim()).join(' ').trim())
    .filter((paragrafo) => paragrafo && !ehAutoria(paragrafo) && !/^[#\s]*(the )?(mit|isc|bsd 2-clause) license( \(mit\))?$/i.test(paragrafo))
    .join('\n\n');

try {
  execFileSync(
    'npx',
    ['expo', 'export', '--platform', 'ios', '--platform', 'android', '--source-maps', '--output-dir', saida],
    { cwd: raiz, stdio: 'inherit' },
  );

  const pacotes = new Set();
  for (const mapa of readdirSync(saida, { recursive: true }).filter((nome) => nome.endsWith('.map'))) {
    for (const fonte of JSON.parse(readFileSync(join(saida, mapa), 'utf8')).sources) {
      const achado = /^.*?node_modules\/((?:.*node_modules\/)?(?:@[^/]+\/)?[^/]+)\//.exec(fonte);
      // `@expo/cli` só empresta o nome a módulos vazios do bundle.
      if (achado && achado[1] !== '@expo/cli' && existsSync(join(pastaDe(achado[1]), 'package.json'))) {
        pacotes.add(achado[1]);
      }
    }
  }
  if (pacotes.size === 0) throw new Error('Nenhuma biblioteca no bundle: os source maps mudaram?');

  const grupos = new Map(Object.keys(MODELOS).map((licenca) => [licenca, []]));
  for (const pacote of [...pacotes].sort()) {
    const ficha = JSON.parse(readFileSync(join(pastaDe(pacote), 'package.json'), 'utf8'));
    const grupo = grupos.get(ficha.license);
    // Licença nova precisa de alguém que a leia antes de ir para o app.
    if (!grupo) throw new Error(`${pacote} usa a licença ${ficha.license}, que não está nos modelos.`);
    grupo.push({ nome: `${ficha.name} ${ficha.version}`, autoria: autoriaDe(pacote, ficha) });
  }

  const dados = [...grupos]
    .filter(([, bibliotecas]) => bibliotecas.length > 0)
    .map(([licenca, bibliotecas]) => ({
      licenca,
      bibliotecas,
      texto: semQuebras(lerLicenca(MODELOS[licenca])),
    }));
  for (const { licenca, nome, autoria, arquivo } of FONTES) {
    dados.push({
      licenca,
      bibliotecas: [{ nome, autoria }],
      texto: semQuebras(readFileSync(join(raiz, arquivo), 'utf8').replaceAll(/\r|^-+$/gm, '')),
    });
  }

  writeFileSync(
    destino,
    `/** Gerado por \`npm run licencas\`. Não edite à mão. */

export interface GrupoDeLicenca {
  readonly licenca: string;
  readonly bibliotecas: readonly { readonly nome: string; readonly autoria: string }[];
  /** O texto da licença, no idioma em que ela foi escrita. */
  readonly texto: string;
}

export const LICENCAS: readonly GrupoDeLicenca[] = ${JSON.stringify(dados, null, 2)};
`,
  );
  console.log(`${pacotes.size} bibliotecas em ${destino}`);
} finally {
  rmSync(saida, { recursive: true, force: true });
}
