/**
 * Gravação da voz da família — RF09.
 *
 * Recurso de assinatura (MO4). A tela decide se mostra; este hook só grava.
 *
 * A gravação fica no aparelho (§8): áudio de criança e de família só sobe com
 * assinatura ativa e consentimento explícito, e isso é problema do backup, não
 * daqui.
 */

import { useCallback, useState } from 'react';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';

import { guardarAudio } from './midia';

export interface GravacaoDeVoz {
  readonly gravando: boolean;
  readonly duracaoEmSegundos: number;
  readonly semPermissao: boolean;
  readonly comecar: () => Promise<void>;
  /** Devolve a uri já guardada dentro do app, ou `null` se nada foi gravado. */
  readonly parar: () => Promise<string | null>;
}

export function useGravacaoDeVoz(): GravacaoDeVoz {
  const gravador = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const situacao = useAudioRecorderState(gravador, 250);
  const [semPermissao, setSemPermissao] = useState(false);

  const comecar = useCallback(async () => {
    const permissao = await requestRecordingPermissionsAsync();
    if (!permissao.granted) {
      setSemPermissao(true);
      return;
    }
    setSemPermissao(false);

    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await gravador.prepareToRecordAsync();
    gravador.record();
  }, [gravador]);

  const parar = useCallback(async () => {
    await gravador.stop();
    // Volta o modo de áudio para reprodução; sem isso o iOS baixa o volume da
    // fala do app depois de qualquer gravação.
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });

    const uri = gravador.uri;
    return uri ? guardarAudio(uri) : null;
  }, [gravador]);

  return {
    gravando: situacao.isRecording,
    duracaoEmSegundos: Math.round((situacao.durationMillis ?? 0) / 1000),
    semPermissao,
    comecar,
    parar,
  };
}
