/**
 * Estado do app.
 *
 * Estado global aqui é como uma variável do Figma: muda em um lugar e todas as
 * telas acompanham. Só entra o que mais de uma tela precisa — perfil, pranchas
 * e ajustes.
 *
 * O banco continua sendo a fonte de verdade. Este store é um espelho em
 * memória, para o render não precisar consultar o SQLite a cada frame.
 */

import { create } from 'zustand';

import { AJUSTES_PADRAO } from '@/data/mapeadores';
import * as ajustesRepo from '@/data/repositorios/ajustes.repo';
import * as palavrasRepo from '@/data/repositorios/palavras-novas.repo';
import * as perfilRepo from '@/data/repositorios/perfil.repo';
import * as personagemRepo from '@/data/repositorios/personagem.repo';
import * as pranchaRepo from '@/data/repositorios/prancha.repo';
import * as usoRepo from '@/data/repositorios/uso.repo';
import { prepararPrimeiraAbertura } from '@/data/seed';
import type { Ajustes, Conceito, Perfil, Personagem, Prancha } from '@/domain/tipos';
import { useSom } from './som.store';

interface EstadoDoApp {
  readonly pronto: boolean;
  readonly perfilId: string;
  readonly perfil: Perfil | null;
  readonly perfis: readonly Perfil[];
  readonly pranchas: readonly Prancha[];
  readonly ajustes: Ajustes;
  /** Palavras que chegaram a este perfil e o adulto ainda não sabe. */
  readonly palavrasNovas: readonly Conceito[];
  /** O primeiro perfil nasceu sem ninguém escolher o personagem. */
  readonly faltaPersonagem: boolean;

  iniciar: () => void;
  recarregarPranchas: () => void;
  recarregarAjustes: () => void;
  recarregarPerfis: () => void;
  trocarPerfil: (perfilId: string) => void;
  /** Leva tudo o que é dele. Se for o que está em uso, passa para o mais antigo. */
  apagarPerfil: (perfilId: string) => void;
  dispensarPalavrasNovas: () => void;
  /** Só depois de o adulto confirmar: os desenhos da prancha mudam na hora. */
  escolherPersonagem: (personagem: Personagem) => void;
  dispensarPersonagem: () => void;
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
    palavrasNovas: palavrasRepo.palavrasParaContar(perfilId),
    faltaPersonagem: personagemRepo.faltaPerguntar(perfilId),
  };
}

export const useApp = create<EstadoDoApp>((set, get) => ({
  pronto: false,
  perfilId: '',
  perfil: null,
  perfis: [],
  pranchas: [],
  ajustes: AJUSTES_PADRAO,
  palavrasNovas: [],
  faltaPersonagem: false,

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

  recarregarPerfis: () => {
    const { perfilId } = get();
    set({ perfis: perfilRepo.listarPerfis(), perfil: perfilRepo.buscarPerfil(perfilId) });
  },

  trocarPerfil: (perfilId) => {
    perfilRepo.definirPerfilAtivo(perfilId);
    ajustesRepo.garantirAjustes(perfilId);
    set(carregarTudo(perfilId));
    // O aviso é de um cartão da outra criança.
    useSom.getState().dispensarCartaoMudo();
  },

  apagarPerfil: (id) => {
    perfilRepo.apagarPerfil(id);
    const [maisAntigo] = perfilRepo.listarPerfis();
    // Trocar sem precisar abriria a prancha de uma criança com os cartões de outra,
    // e os toques dela iriam para o registro errado.
    if (id === get().perfilId && maisAntigo) get().trocarPerfil(maisAntigo.id);
    else get().recarregarPerfis();
  },

  dispensarPalavrasNovas: () => {
    palavrasRepo.dispensarAviso(get().perfilId);
    set({ palavrasNovas: [] });
  },

  escolherPersonagem: (personagem) => {
    ajustesRepo.definirPersonagem(get().perfilId, personagem);
    get().recarregarAjustes();
    get().dispensarPersonagem();
  },

  dispensarPersonagem: () => {
    personagemRepo.tirarPergunta(get().perfilId);
    set({ faltaPersonagem: false });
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
export const selecionarPerfil = (estado: EstadoDoApp) => estado.perfil;
export const selecionarPerfilId = (estado: EstadoDoApp) => estado.perfilId;
export const selecionarPronto = (estado: EstadoDoApp) => estado.pronto;
