/**
 * A voz do app.
 *
 * Requisito mais duro do PRD v7 §5: toque → início da fala em menos de 150 ms.
 * "Atraso perceptível quebra a associação causa-efeito" — para a criança, o
 * cartão simplesmente não funcionou.
 *
 * Quatro decisões vêm daí:
 * 1. A voz é disparada de forma síncrona no handler do toque, antes de qualquer
 *    escrita no banco ou atualização de estado.
 * 2. Gravação e áudio embarcado dividem UM player, trocando a fonte com
 *    `replace()`. Criar um player por toque custaria dezenas de ms, e manter um
 *    por cartão pesaria demais num Android de entrada.
 * 3. Player, endereços dos áudios e lista de vozes são preparados uma vez, na
 *    abertura, nunca no toque.
 * 4. A sessão de áudio fica aberta. Além de poupar a reabertura a cada toque, no
 *    iOS pausar o player com a sessão automática a fecha 100 ms depois, e isso
 *    cortaria a voz do sistema que acabou de começar.
 *
 * O cartão e a frase saem pela mesma `sequencia`, que decide a ordem e a
 * interrupção. Aqui fica só o contato com os dois motores de som.
 */

import { Asset } from 'expo-asset';
import {
  createAudioPlayer,
  setAudioModeAsync,
  setIsAudioActiveAsync,
  type AudioPlayer,
  type AudioStatus,
} from 'expo-audio';
import * as Speech from 'expo-speech';

import type { Conceito } from '@/domain/tipos';
import {
  fontesDaVoz,
  ritmoDoAudioEmbarcado,
  type CartaoFalado,
  type FonteDaVoz,
} from '@/domain/voz';
import { useSom } from '@/stores/som.store';
import { AUDIO_POR_CONCEITO } from './audios-embarcados';
import { criarSequencia, type Sinal } from './sequencia';

const IDIOMA = 'pt-BR';

/**
 * Quanto esperar por um sinal do reprodutor. Tocando, ele avisa a cada 500 ms; no
 * iOS, um arquivo que não abre nunca avisa nada.
 */
const ESPERA_DO_AUDIO_MS = 2000;

/**
 * A voz do sistema pode demorar a acordar no primeiro uso, e alguns motores só
 * avisam o começo e o fim. Por isso a espera é longa e cresce com o texto.
 */
const ESPERA_DO_SISTEMA_MS = 4000;
const ESPERA_POR_LETRA_MS = 200;

/**
 * Quanto esperar pela lista de vozes. Num Android sem motor de voz ela nunca
 * chega, e o adulto ficaria sem saber que falta a voz.
 */
const ESPERA_DA_LISTA_DE_VOZES_MS = 5000;

let vozEscolhida: string | undefined;

/** Reprodutor único, para os áudios embarcados e as gravações da família. */
let reprodutor: AudioPlayer | null = null;

type Avisar = (sinal: Sinal) => void;

/** Quem quer saber do áudio que está no reprodutor. */
let avisarDoReprodutor: Avisar = () => undefined;

const sequencia = criarSequencia<FonteDaVoz>(calar);

/** Onde está cada áudio embarcado, para o toque não precisar procurar. */
const enderecos = new Map<Conceito, string>();

export interface OpcoesDeFala {
  readonly velocidade: number;
  /** Só a voz do sistema muda de tom. Áudio pronto toca no tom em que foi feito. */
  readonly tom: number;
}

/**
 * Prepara a voz. Chamado uma vez, na abertura — nunca no caminho do toque.
 *
 * Os áudios embarcados vêm antes da voz do sistema e não esperam por ela: num
 * aparelho sem motor de voz, a lista de vozes pode nunca chegar.
 */
export async function prepararFala(): Promise<void> {
  try {
    // Falar mesmo com o aparelho no silencioso: o app inteiro é a voz da
    // criança, e um switch físico não pode calá-la sem aviso.
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false });
    await setIsAudioActiveAsync(true);
  } catch {
    // Sem áudio configurável, a fala ainda funciona.
  }

  prepararAudiosEmbarcados();

  const { definirSemVozEmPortugues } = useSom.getState();
  const semResposta = setTimeout(
    () => definirSemVozEmPortugues(true),
    ESPERA_DA_LISTA_DE_VOZES_MS,
  );

  try {
    const vozes = await Speech.getAvailableVoicesAsync();
    const emPtBr = vozes.find((voz) => /^pt[-_]BR$/i.test(voz.language));
    const emPt = vozes.find((voz) => /^pt/i.test(voz.language));
    vozEscolhida = (emPtBr ?? emPt)?.identifier;
    // Vale também para a lista que chega atrasada: ela corrige o aviso.
    definirSemVozEmPortugues(!(emPtBr ?? emPt));
  } catch {
    definirSemVozEmPortugues(true);
  } finally {
    clearTimeout(semResposta);
  }
}

function prepararAudiosEmbarcados(): void {
  try {
    Object.keys(AUDIO_POR_CONCEITO).forEach(enderecoDoAudio);

    // Um áudio já carregado aquece o player: o primeiro toque só troca a fonte.
    const [primeiro] = enderecos.values();
    if (primeiro) reprodutor ??= criarReprodutor(primeiro);
  } catch {
    // Sem preparo, o toque ainda monta o que faltar.
  }
}

function enderecoDoAudio(conceito: Conceito): string | null {
  const pronto = enderecos.get(conceito);
  if (pronto) return pronto;

  const modulo = AUDIO_POR_CONCEITO[conceito];
  if (modulo === undefined) return null;

  const asset = Asset.fromModule(modulo);
  const endereco = asset.localUri ?? asset.uri;
  if (!endereco) return null;
  enderecos.set(conceito, endereco);

  // Só em desenvolvimento: o Metro serve os áudios pela rede. No app instalado,
  // eles já estão no aparelho e não há o que baixar.
  if (/^https?:/.test(endereco)) {
    asset.downloadAsync().then(
      ({ localUri }) => localUri && enderecos.set(conceito, localUri),
      () => undefined,
    );
  }
  return endereco;
}

function criarReprodutor(uri: string): AudioPlayer {
  const novo = createAudioPlayer(uri, { keepAudioSessionActive: true });
  novo.addListener('playbackStatusUpdate', (situacao) => aoMudarOAudio(novo, situacao));
  return novo;
}

function aoMudarOAudio(player: AudioPlayer, situacao: AudioStatus): void {
  if (!situacao.didJustFinish) {
    if (situacao.playing) avisarDoReprodutor('tocando');
    return;
  }

  // O aviso não diz de qual arquivo é, e o fim do áudio anterior pode chegar com
  // o novo já no reprodutor. Nesse caso o player está de volta ao começo, longe
  // de onde o aviso diz que o áudio acabou. A folga é larga porque a duração de
  // um MP3 pode ser só uma estimativa.
  const avisoAtrasado = player.currentTime < situacao.currentTime / 2;
  if (!avisoAtrasado) avisarDoReprodutor('fim');
}

/** Fala o cartão pela primeira fonte de voz que funcionar. */
export function falarCartao(cartao: CartaoFalado, opcoes: OpcoesDeFala): void {
  falarFrase([cartao], opcoes);
}

/**
 * Fala os cartões na ordem, cada um com a mesma voz que tem sozinho (RF02).
 * Chamar de novo recomeça do primeiro.
 *
 * Cartão que fica mudo vai para o `som.store`, que avisa o adulto. O app só sabe
 * que o som foi pedido e começou: com o volume no zero, para ele está tudo bem.
 */
export function falarFrase(cartoes: readonly CartaoFalado[], opcoes: OpcoesDeFala): void {
  sequencia.tocar(
    cartoes.map((cartao) => fontesDaVoz(cartao)),
    (fonte, avisar) => tocarFonte(fonte, opcoes, avisar),
    (item, tocou) => useSom.getState().contarFala(cartoes[item]!, tocou),
  );
}

/** Reproduz só a gravação da família (RF09), sem outra voz no lugar se falhar. */
export function reproduzirGravacao(uri: string): void {
  sequencia.tocar([[{ tipo: 'gravada', uri }]], (_, avisar) => tocarAudio(uri, 1, avisar));
}

/**
 * Cala tudo, inclusive o que falta da frase. Todo som novo também cala o
 * anterior, em vez de enfileirar ou tocar junto. Uma criança que toca cinco
 * cartões quer o quinto, não uma fila.
 */
export function pararFala(): void {
  sequencia.parar();
}

/** Devolve quanto esperar por um sinal, ou `null` se a fonte falhou na hora. */
function tocarFonte(fonte: FonteDaVoz, opcoes: OpcoesDeFala, avisar: Avisar): number | null {
  switch (fonte.tipo) {
    case 'gravada':
      // Sempre no ritmo em que foi gravada.
      return tocarAudio(fonte.uri, 1, avisar);
    case 'embarcada':
      return tocarEmbarcado(fonte.conceito, opcoes.velocidade, avisar);
    case 'sistema':
      return falarPeloSistema(fonte.texto, opcoes, avisar);
  }
}

/** Fala um texto pelo motor nativo, offline e sem custo por uso (RF10). */
function falarPeloSistema(texto: string, opcoes: OpcoesDeFala, avisar: Avisar): number | null {
  if (texto.trim().length === 0) return null;

  try {
    Speech.speak(texto, {
      language: IDIOMA,
      voice: vozEscolhida,
      rate: opcoes.velocidade,
      pitch: opcoes.tom,
      onStart: () => avisar('tocando'),
      onBoundary: () => avisar('tocando'),
      onDone: () => avisar('fim'),
      onStopped: () => avisar('fim'),
      onError: () => avisar('falha'),
    });
    return ESPERA_DO_SISTEMA_MS + (texto.length * ESPERA_POR_LETRA_MS) / opcoes.velocidade;
  } catch {
    return null;
  }
}

function tocarEmbarcado(conceito: Conceito, velocidade: number, avisar: Avisar): number | null {
  try {
    const endereco = enderecoDoAudio(conceito);
    if (endereco === null) return null;
    return tocarAudio(endereco, ritmoDoAudioEmbarcado(velocidade), avisar);
  } catch {
    return null;
  }
}

function tocarAudio(uri: string, ritmo: number, avisar: Avisar): number | null {
  avisarDoReprodutor = avisar;

  try {
    if (reprodutor) reprodutor.replace(uri);
    else reprodutor = criarReprodutor(uri);

    // Depois de trocar a fonte: no iOS, a correção de tom vale para o áudio
    // carregado, não para o player. "medium" é o algoritmo próprio para voz.
    reprodutor.setPlaybackRate(ritmo, 'medium');
    reprodutor.play();
    return ESPERA_DO_AUDIO_MS;
  } catch {
    return null;
  }
}

function calar(): void {
  Speech.stop();
  try {
    reprodutor?.pause();
  } catch {
    // Player quebrado não pode impedir a voz do sistema de falar no lugar dele.
  }
}
