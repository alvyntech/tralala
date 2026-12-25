/**
 * A voz do app.
 *
 * Requisito mais duro do PRD §8: toque → início da fala em menos de 150 ms.
 * "Atraso perceptível quebra a associação causa-efeito" — para a criança, o
 * cartão simplesmente não funcionou.
 *
 * Três decisões vêm daí:
 * 1. `Speech.speak` é chamado de forma síncrona no handler do toque, antes de
 *    qualquer escrita no banco ou atualização de estado.
 * 2. O áudio gravado (RF09) reusa UM player, trocando a fonte com `replace()`.
 *    Criar um player por toque custaria dezenas de ms.
 * 3. A lista de vozes é carregada uma vez na abertura, nunca no toque.
 */

import * as Speech from 'expo-speech';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

const IDIOMA = 'pt-BR';

let vozEscolhida: string | undefined;
let vozesCarregadas = false;
let temVozEmPortugues = false;

/** Reprodutor único para as vozes gravadas pela família. */
let reprodutor: AudioPlayer | null = null;

export interface OpcoesDeFala {
  readonly velocidade: number;
  readonly tom: number;
}

/**
 * Prepara o motor de voz. Chamado uma vez, na abertura — nunca no caminho do
 * toque.
 */
export async function prepararFala(): Promise<void> {
  try {
    // Falar mesmo com o aparelho no silencioso: o app inteiro é a voz da
    // criança, e um switch físico não pode calá-la sem aviso.
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false });
  } catch {
    // Sem áudio configurável, a fala sintetizada ainda funciona.
  }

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

/**
 * Se o aparelho tem voz em português instalada. Quando não tem, o modo cuidador
 * avisa — mudo sem explicação é o pior estado possível para este app.
 */
export function diagnosticoDeVoz(): { carregado: boolean; temPortugues: boolean } {
  return { carregado: vozesCarregadas, temPortugues: temVozEmPortugues };
}

/** Fala um texto pelo motor nativo, offline e sem custo por uso (RF10). */
export function falar(texto: string, opcoes: OpcoesDeFala): void {
  if (texto.trim().length === 0) return;

  // Cancelar antes de falar: toque novo interrompe o anterior em vez de
  // enfileirar. Uma criança que toca cinco cartões quer o quinto, não uma fila.
  Speech.stop();
  Speech.speak(texto, {
    language: IDIOMA,
    voice: vozEscolhida,
    rate: opcoes.velocidade,
    pitch: opcoes.tom,
  });
}

/**
 * Reproduz o áudio gravado pela família (RF09). Devolve `false` se o reprodutor
 * recusou o arquivo na hora, para quem chamou falar com a voz do aparelho.
 */
export function reproduzirGravacao(uri: string): boolean {
  Speech.stop();

  try {
    if (!reprodutor) {
      reprodutor = createAudioPlayer(uri);
    } else {
      reprodutor.replace(uri);
    }

    reprodutor.seekTo(0);
    reprodutor.play();
    return true;
  } catch {
    return false;
  }
}

export function pararFala(): void {
  Speech.stop();
  reprodutor?.pause();
}
