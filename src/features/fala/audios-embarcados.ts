/**
 * O áudio embarcado de cada conceito do catálogo.
 *
 * O Metro só inclui no app um arquivo citado por inteiro em `require`, por isso a
 * lista é escrita à mão. O teste ao lado garante que não falta nenhum. Origem e
 * licença das vozes: `assets/voz/README.md`.
 */

import type { Conceito } from '@/domain/tipos';

export const AUDIO_POR_CONCEITO: Readonly<Record<Conceito, number>> = {
  fome: require('../../../assets/voz/fome.mp3'),
  agua: require('../../../assets/voz/agua.mp3'),
  banheiro: require('../../../assets/voz/banheiro.mp3'),
  dormir: require('../../../assets/voz/dormir.mp3'),
  dor: require('../../../assets/voz/dor.mp3'),
  ajuda: require('../../../assets/voz/ajuda.mp3'),
  feliz: require('../../../assets/voz/feliz.mp3'),
  triste: require('../../../assets/voz/triste.mp3'),
  bravo: require('../../../assets/voz/bravo.mp3'),
  medo: require('../../../assets/voz/medo.mp3'),
  cansado: require('../../../assets/voz/cansado.mp3'),
  calmo: require('../../../assets/voz/calmo.mp3'),
  'escovar-dentes': require('../../../assets/voz/escovar-dentes.mp3'),
  banho: require('../../../assets/voz/banho.mp3'),
  vestir: require('../../../assets/voz/vestir.mp3'),
  sapato: require('../../../assets/voz/sapato.mp3'),
  brincar: require('../../../assets/voz/brincar.mp3'),
  passear: require('../../../assets/voz/passear.mp3'),
  eu: require('../../../assets/voz/eu.mp3'),
  quero: require('../../../assets/voz/quero.mp3'),
  'nao-quero': require('../../../assets/voz/nao-quero.mp3'),
  mais: require('../../../assets/voz/mais.mp3'),
  acabou: require('../../../assets/voz/acabou.mp3'),
  ola: require('../../../assets/voz/ola.mp3'),
  nao: require('../../../assets/voz/nao.mp3'),
  pausa: require('../../../assets/voz/pausa.mp3'),
  gostei: require('../../../assets/voz/gostei.mp3'),
};
