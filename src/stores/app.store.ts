/**
 * Estado do app.
 *
 * Estado global aqui é como uma variável do Figma: muda em um lugar e todas as
 * telas acompanham. Só entra o que mais de uma tela precisa — prancha aberta,
 * ajustes e plano.
 *
 * O banco continua sendo a fonte de verdade. Este store é um espelho em
 * memória, para o render não precisar consultar o SQLite a cada frame.
 */

import { create } from 'zustand';

import { AJUSTES_PADRAO } from '@/data/mapeadores';
import * as ajustesRepo from '@/data/repositorios/ajustes.repo';
import * as perfilRepo from '@/data/repositorios/perfil.repo';
import * as pranchaRepo from '@/data/repositorios/prancha.repo';
import * as planoRepo from '@/data/repositorios/plano.repo';
import * as usoRepo from '@/data/repositorios/uso.repo';
import { prepararPrimeiraAbertura } from '@/data/seed';
import { situacaoDoPlano } from '@/domain/plano';
import type {
  Ajustes,
  Conceito,
  Perfil,
  Prancha,
  SituacaoDoPlano,
} from '@/domain/tipos';
import { hoje } from '@/lib/datas';

interface EstadoDoApp {
  readonly pronto: boolean;
  readonly perfilId: string;
  readonly perfil: Perfil | null;
  readonly perfis: readonly Perfil[];
  readonly pranchas: readonly Prancha[];
  readonly ajustes: Ajustes;
  readonly plano: SituacaoDoPlano;

  iniciar: () => void;
  recarregarPranchas: () => void;
  recarregarAjustes: () => void;
  recarregarPlano: () => void;
  recarregarPerfis: () => void;
  trocarPerfil: (perfilId: string) => void;
  /** Registra o toque. Chamado DEPOIS de falar — nunca antes. */
  contabilizarToque: (conceito: Conceito) => void;
  contabilizarFrase: () => void;
}

function carregarTudo(perfilId: string) {
  return {
    perfilId,
    perfil: perfilRepo.buscarPerfil(perfilId),
    perfis: perfilRepo.listarPerfis(),
    pranchas: pranchaRepo.listarPranchas(perfilId),
    ajustes: ajustesRepo.lerAjustes(perfilId),
    plano: situacaoDoPlano(planoRepo.lerPlano()),
  };
}

export const useApp = create<EstadoDoApp>((set, get) => ({
  pronto: false,
  perfilId: '',
  perfil: null,
  perfis: [],
  pranchas: [],
  ajustes: AJUSTES_PADRAO,
  plano: { tipo: 'periodo-gratuito', terminaEm: hoje(), diasRestantes: 30 },

  iniciar: () => {
    const perfilId = prepararPrimeiraAbertura();
    set({ ...carregarTudo(perfilId), pronto: true });
  },

  recarregarPranchas: () => {
    const { perfilId } = get();
    set({ pranchas: pranchaRepo.listarPranchas(perfilId) });
  },

  recarregarAjustes: () => {
    const { perfilId } = get();
    set({ ajustes: ajustesRepo.lerAjustes(perfilId) });
  },

  recarregarPlano: () => {
    set({ plano: situacaoDoPlano(planoRepo.lerPlano()) });
  },

  recarregarPerfis: () => {
    const { perfilId } = get();
    set({ perfis: perfilRepo.listarPerfis(), perfil: perfilRepo.buscarPerfil(perfilId) });
  },

  trocarPerfil: (perfilId) => {
    perfilRepo.definirPerfilAtivo(perfilId);
    ajustesRepo.garantirAjustes(perfilId);
    set(carregarTudo(perfilId));
  },

  contabilizarToque: (conceito) => {
    usoRepo.registrarToque(get().perfilId, conceito);
  },

  contabilizarFrase: () => {
    usoRepo.registrarFraseMontada(get().perfilId);
  },
}));

/* ── Seletores ───────────────────────────────────────────────────────────── */

export const selecionarPranchas = (estado: EstadoDoApp) => estado.pranchas;
export const selecionarAjustes = (estado: EstadoDoApp) => estado.ajustes;
export const selecionarPlano = (estado: EstadoDoApp) => estado.plano;
export const selecionarPerfil = (estado: EstadoDoApp) => estado.perfil;
export const selecionarPerfilId = (estado: EstadoDoApp) => estado.perfilId;
export const selecionarPronto = (estado: EstadoDoApp) => estado.pronto;
