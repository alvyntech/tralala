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
 */

import { Asset } from 'expo-asset';
import {
  createAudioPlayer,
  setAudioModeAsync,
  setIsAudioActiveAsync,
  type AudioPlayer,
} from 'expo-audio';
import * as Speech from 'expo-speech';

import type { Conceito } from '@/domain/tipos';
import {
  fontesDaVoz,
  ritmoDoAudioEmbarcado,
  type CartaoFalado,
  type FonteDaVoz,
} from '@/domain/voz';
import { AUDIO_POR_CONCEITO } from './audios-embarcados';

const IDIOMA = 'pt-BR';

let vozEscolhida: string | undefined;
let vozesCarregadas = false;
let temVozEmPortugues = false;

/** Reprodutor único, para os áudios embarcados e as gravações da família. */
let reprodutor: AudioPlayer | null = null;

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

  try {
    const vozes = await Speech.getAvailableVoicesAsync();
    const emPtBr = vozes.find((voz) => /^pt[-_]BR$/i.test(voz.language));
    const emPt = vozes.find((voz) => /^pt/i.test(voz.language));
    vozEscolhida = (emPtBr ?? emPt)?.identifier;
    temVozEmPortugues = Boolean(emPtBr ?? emPt);
  } catch {
    temVozEmPortugues = false;
  } finally {
    vozesCarregadas = true;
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
  return createAudioPlayer(uri, { keepAudioSessionActive: true });
}

/**
 * Se o aparelho tem voz em português instalada. Quando não tem, o modo cuidador
 * avisa — mudo sem explicação é o pior estado possível para este app.
 */
export function diagnosticoDeVoz(): { carregado: boolean; temPortugues: boolean } {
  return { carregado: vozesCarregadas, temPortugues: temVozEmPortugues };
}

/** Fala o cartão pela primeira fonte de voz que funcionar. */
export function falarCartao(cartao: CartaoFalado, opcoes: OpcoesDeFala): void {
  fontesDaVoz(cartao).some((fonte) => falarPelaFonte(fonte, opcoes));
}

/** Devolve `false` se a fonte falhou na hora. */
function falarPelaFonte(fonte: FonteDaVoz, opcoes: OpcoesDeFala): boolean {
  switch (fonte.tipo) {
    case 'gravada':
      return reproduzirGravacao(fonte.uri);
    case 'embarcada':
      return reproduzirEmbarcado(fonte.conceito, opcoes.velocidade);
    case 'sistema':
      falar(fonte.texto, opcoes);
      return true;
  }
}

/** Fala um texto pelo motor nativo, offline e sem custo por uso (RF10). */
export function falar(texto: string, opcoes: OpcoesDeFala): void {
  if (texto.trim().length === 0) return;

  pararFala();
  Speech.speak(texto, {
    language: IDIOMA,
    voice: vozEscolhida,
    rate: opcoes.velocidade,
    pitch: opcoes.tom,
  });
}

/**
 * Reproduz o áudio gravado pela família (RF09), sempre como foi gravado. Devolve
 * `false` se o reprodutor recusou o arquivo na hora.
 */
export function reproduzirGravacao(uri: string): boolean {
  return tocar(uri, 1);
}

function reproduzirEmbarcado(conceito: Conceito, velocidade: number): boolean {
  try {
    const endereco = enderecoDoAudio(conceito);
    return endereco !== null && tocar(endereco, ritmoDoAudioEmbarcado(velocidade));
  } catch {
    return false;
  }
}

function tocar(uri: string, ritmo: number): boolean {
  pararFala();

  try {
    if (reprodutor) reprodutor.replace(uri);
    else reprodutor = criarReprodutor(uri);

    // Depois de trocar a fonte: no iOS, a correção de tom vale para o áudio
    // carregado, não para o player. "medium" é o algoritmo próprio para voz.
    reprodutor.setPlaybackRate(ritmo, 'medium');
    reprodutor.play();
    return true;
  } catch {
    return false;
  }
}

/**
 * Cala tudo. Todo som novo passa por aqui: toque novo interrompe o anterior em
 * vez de enfileirar ou tocar junto. Uma criança que toca cinco cartões quer o
 * quinto, não uma fila.
 */
export function pararFala(): void {
  Speech.stop();
  try {
    reprodutor?.pause();
  } catch {
    // Player quebrado não pode impedir a voz do sistema de falar no lugar dele.
  }
}
