/**
 * Gera uma versão de release do app nesta máquina, sem conta no Expo.
 *
 *   npm run build:android         APK para instalar direto num Android
 *   npm run build:ios             IPA para iPhone e iPad registrados na conta da Apple
 *   npm run build:ios:simulador   app para o simulador, sem assinatura da Apple
 *
 * Acrescente `-- --limpo` depois de mudar o app.json ou uma dependência nativa: refaz
 * `android/` ou `ios/` do zero, e apaga o que tiver sido mudado neles à mão.
 *
 * O que vai para as lojas não sai daqui: use `build:android:loja` e `build:ios:loja`.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { join, relative, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const saida = join(raiz, 'builds');
const [plataforma, ...opcoes] = process.argv.slice(2);
const simulador = opcoes.includes('--simulador');
const limpo = opcoes.includes('--limpo');

function parar(mensagem) {
  console.error(`\n${mensagem}`);
  process.exit(1);
}

function rodar(comando, argumentos, { cwd = raiz, env = {} } = {}) {
  console.log(`\n> ${comando} ${argumentos.join(' ')}`);
  execFileSync(comando, argumentos, {
    cwd,
    stdio: 'inherit',
    // O CocoaPods falha quando o terminal não está em UTF-8.
    env: { LANG: 'en_US.UTF-8', ...process.env, NODE_ENV: 'production', ...env },
  });
}

/** Versão e commit no nome: é o que se anota na tabela de resultados dos testes. */
function nomeDoArquivo(sufixo) {
  const { version } = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8'));
  const git = (...args) => execFileSync('git', args, { cwd: raiz, encoding: 'utf8' }).trim();
  const mudado = git('status', '--porcelain') ? '-modificado' : '';
  return `tralala-${version}-${git('rev-parse', '--short', 'HEAD')}${mudado}${sufixo}`;
}

/**
 * Cria ou atualiza a pasta nativa. O prebuild também troca os scripts `android` e
 * `ios` do package.json, e aqui eles precisam continuar abrindo o Expo.
 */
function prepararNativo() {
  const pacote = join(raiz, 'package.json');
  const original = readFileSync(pacote, 'utf8');
  try {
    const argumentos = ['expo', 'prebuild', '--platform', plataforma, '--no-install'];
    if (limpo) argumentos.push('--clean');
    rodar('npx', argumentos, { env: { CI: '1' } });
  } finally {
    if (readFileSync(pacote, 'utf8') !== original) writeFileSync(pacote, original);
  }
}

function guardar(origem, sufixo) {
  if (!existsSync(origem)) parar(`O build terminou, mas não achei ${relative(raiz, origem)}.`);
  const destino = join(saida, nomeDoArquivo(sufixo));
  mkdirSync(saida, { recursive: true });
  rmSync(destino, { recursive: true, force: true });
  cpSync(origem, destino, { recursive: true, verbatimSymlinks: true });
  return relative(raiz, destino);
}

function gerarAndroid() {
  const padrao = process.platform === 'darwin' ? 'Library/Android/sdk' : 'Android/Sdk';
  const sdk = process.env.ANDROID_HOME ?? join(homedir(), padrao);
  if (!existsSync(sdk)) parar('Não achei o Android SDK. Instale o Android Studio ou defina ANDROID_HOME.');

  const java = process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin/java') : 'java';
  const versao = spawnSync(java, ['-version'], { encoding: 'utf8' }).stderr ?? '';
  const numero = Number(/version "(\d+)/.exec(versao)?.[1]);
  // O Gradle 8.14, do SDK 54, roda do Java 17 ao 24.
  if (!(numero >= 17 && numero <= 24)) {
    parar(`O build do Android pede Java de 17 a 24, e achei ${numero || 'nenhum'}. Ajuste JAVA_HOME.`);
  }

  prepararNativo();
  // Só processadores de aparelho real. O de 32 bits fica por causa dos Android de entrada.
  rodar(
    './gradlew',
    ['app:assembleRelease', '-PreactNativeArchitectures=armeabi-v7a,arm64-v8a'],
    { cwd: join(raiz, 'android'), env: { ANDROID_HOME: sdk } },
  );
  const apk = guardar(join(raiz, 'android/app/build/outputs/apk/release/app-release.apk'), '.apk');
  console.log(`\nPronto: ${apk}\nPara instalar: adb install -r ${apk}`);
}

function gerarIos() {
  if (process.platform !== 'darwin') parar('O build do iOS só roda no macOS, com o Xcode.');
  const time = process.env.APPLE_TEAM_ID;
  if (!simulador && !time) {
    parar(
      'Diga em qual conta da Apple assinar: APPLE_TEAM_ID=XXXXXXXXXX npm run build:ios\n' +
        'O código está em https://developer.apple.com/account, em Membership details.\n' +
        'Use a conta da maarkN Dev Solutions: a assinatura registra com.alvyntech.tralala nela.\n' +
        'Sem conta, use npm run build:ios:simulador.',
    );
  }

  prepararNativo();
  const pasta = join(raiz, 'ios');
  rodar('pod', ['install'], { cwd: pasta });

  // O nome do projeto sai do nome do app, sem o acento.
  const projeto = readdirSync(pasta).find((nome) => nome.endsWith('.xcworkspace'));
  if (!projeto) parar('O prebuild não criou o projeto do Xcode. Tente de novo com -- --limpo.');
  const esquema = projeto.replace('.xcworkspace', '');
  // Algumas bibliotecas declaram um iOS que o Xcode novo não aceita mais. Vale o do app.
  const configuracao = readFileSync(join(pasta, `${esquema}.xcodeproj/project.pbxproj`), 'utf8');
  const minimo = /IPHONEOS_DEPLOYMENT_TARGET = ([\d.]+);/.exec(configuracao)?.[1];
  if (!minimo) parar('Não achei a versão mínima do iOS no projeto do Xcode.');
  const derivados = join(pasta, 'build');
  const base = [
    '-workspace', projeto,
    '-scheme', esquema,
    '-configuration', 'Release',
    '-derivedDataPath', derivados,
    '-quiet',
    `IPHONEOS_DEPLOYMENT_TARGET=${minimo}`,
    // Milhares de avisos das bibliotecas esconderiam um erro de verdade.
    'GCC_WARN_INHIBIT_ALL_WARNINGS=YES',
    'SWIFT_SUPPRESS_WARNINGS=YES',
  ];

  if (simulador) {
    const arquitetura = process.arch === 'arm64' ? 'arm64' : 'x86_64';
    // Assinatura local, e não nenhuma: sem ela o app não abre o cofre onde fica o PIN.
    rodar(
      'xcodebuild',
      [
        ...base,
        '-destination', 'generic/platform=iOS Simulator',
        `ARCHS=${arquitetura}`,
        'CODE_SIGN_IDENTITY=-',
        'build',
      ],
      { cwd: pasta },
    );
    const app = guardar(
      join(derivados, 'Build/Products/Release-iphonesimulator', `${esquema}.app`),
      '-simulador.app',
    );
    console.log(`\nPronto: ${app}\nCom o simulador aberto: xcrun simctl install booted ${app}`);
    return;
  }

  const arquivo = join(derivados, 'tralala.xcarchive');
  const exportado = join(derivados, 'exportado');
  const plist = join(derivados, 'exportar.plist');
  rmSync(exportado, { recursive: true, force: true });
  rodar(
    'xcodebuild',
    [
      ...base,
      '-destination', 'generic/platform=iOS',
      '-archivePath', arquivo,
      '-allowProvisioningUpdates',
      'CODE_SIGN_STYLE=Automatic',
      `DEVELOPMENT_TEAM=${time}`,
      'archive',
    ],
    { cwd: pasta },
  );
  writeFileSync(
    plist,
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>method</key><string>debugging</string>
  <key>signingStyle</key><string>automatic</string>
  <key>teamID</key><string>${time}</string>
</dict></plist>
`,
  );
  rodar(
    'xcodebuild',
    [
      '-exportArchive',
      '-archivePath', arquivo,
      '-exportPath', exportado,
      '-exportOptionsPlist', plist,
      '-allowProvisioningUpdates',
    ],
    { cwd: pasta },
  );
  const ipa = readdirSync(exportado).find((nome) => nome.endsWith('.ipa'));
  if (!ipa) parar('O Xcode exportou o app, mas não gerou o IPA.');
  const final = guardar(join(exportado, ipa), '.ipa');
  console.log(`\nPronto: ${final}\nPara instalar: xcrun devicectl device install app --device <id> ${final}`);
}

const desconhecida = opcoes.find((opcao) => !['--limpo', '--simulador'].includes(opcao));
if (desconhecida) parar(`Opção desconhecida: ${desconhecida}`);
// Com Ctrl+C, quem morre é o comando em curso. O script segue até devolver o package.json.
process.on('SIGINT', () => {});

try {
  if (plataforma === 'android' && !simulador) gerarAndroid();
  else if (plataforma === 'ios') gerarIos();
  else parar('Uso: node scripts/gerar-build.mjs <android | ios [--simulador]> [--limpo]');
} catch (erro) {
  parar(`O build parou: ${erro.message}`);
}
