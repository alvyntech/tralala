/**
 * A porta da área do cuidador. A regra está em `domain/porta-do-cuidador.ts`.
 *
 * Só em memória: fechou o app, a próxima entrada passa pela barreira.
 */

import { create } from 'zustand';

import { moverPorta, type AcontecimentoDaPorta, type Porta } from '@/domain/porta-do-cuidador';

interface EstadoDaPorta {
  readonly porta: Porta;
  avisar: (acontecimento: AcontecimentoDaPorta) => void;
}

export const usePorta = create<EstadoDaPorta>((set) => ({
  porta: 'fechada',
  avisar: (acontecimento) => set(({ porta }) => ({ porta: moverPorta(porta, acontecimento) })),
}));
