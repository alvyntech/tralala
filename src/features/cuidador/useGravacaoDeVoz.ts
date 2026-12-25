/**
 * Gravação da voz da família — RF09.
 *
 * Vale para todo cartão, em qualquer família. A gravação fica no aparelho e não
 * sobe sozinha para lugar nenhum (PRD v7 §6).
 */

import { useCallback, useEffect, useRef, useState } from 'react';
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

/**
 * Volta o modo de áudio para reprodução; sem isso o iOS baixa o volume da fala
 * do app depois de qualquer gravação.
 */
function voltarParaReproducao(): Promise<void> {
  return setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
}

export function useGravacaoDeVoz(): GravacaoDeVoz {
  const gravador = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const situacao = useAudioRecorderState(gravador, 250);
  const [semPermissao, setSemPermissao] = useState(false);
  const emModoDeGravacao = useRef(false);

  // Quem sai da tela sem parar a gravação não pode deixar a prancha falando baixo.
  useEffect(
    () => () => {
      if (emModoDeGravacao.current) void voltarParaReproducao();
    },
    [],
  );

  const comecar = useCallback(async () => {
    const permissao = await requestRecordingPermissionsAsync();
    if (!permissao.granted) {
      setSemPermissao(true);
      return;
    }
    setSemPermissao(false);

    emModoDeGravacao.current = true;
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await gravador.prepareToRecordAsync();
    gravador.record();
  }, [gravador]);

  const parar = useCallback(async () => {
    await gravador.stop();
    await voltarParaReproducao();
    emModoDeGravacao.current = false;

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
