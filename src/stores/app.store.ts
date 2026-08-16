/**
 * Estado do app.
 *
 * Estado global aqui é como uma variável do Figma: muda em um lugar e todas as
 * telas acompanham. Só entra o que mais de uma tela precisa — prancha aberta,
 * ajustes, plano e dias de uso.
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
import { avaliarAcesso } from '@/domain/acesso';
import { situacaoDoPlano } from '@/domain/plano';
import type {
  AcessoAoCartao,
  Ajustes,
  Cartao,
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
  /** Dias distintos de uso por conceito — entrada da regra da §6.2. */
  readonly diasDeUso: ReadonlyMap<Conceito, number>;
  /** Conceitos já tocados hoje, para saber quando um dia novo é contado. */
  readonly tocadosHoje: ReadonlySet<Conceito>;
  /** Dia de referência do `tocadosHoje`; vira à meia-noite. */
  readonly diaCorrente: string;

  iniciar: () => void;
  recarregarPranchas: () => void;
  recarregarAjustes: () => void;
  recarregarPlano: () => void;
  recarregarPerfis: () => void;
  trocarPerfil: (perfilId: string) => void;
  /** Registra o toque. Chamado DEPOIS de falar — nunca antes. */
  contabilizarToque: (conceito: Conceito) => void;
  contabilizarFrase: () => void;
  acessoDoCartao: (cartao: Cartao) => AcessoAoCartao;
}

function carregarTudo(perfilId: string) {
  return {
    perfilId,
    perfil: perfilRepo.buscarPerfil(perfilId),
    perfis: perfilRepo.listarPerfis(),
    pranchas: pranchaRepo.listarPranchas(perfilId),
    ajustes: ajustesRepo.lerAjustes(perfilId),
    plano: situacaoDoPlano(planoRepo.lerPlano()),
    diasDeUso: usoRepo.diasDeUsoPorConceito(perfilId),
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
  diasDeUso: new Map(),
  tocadosHoje: new Set(),
  diaCorrente: hoje(),

  iniciar: () => {
    const perfilId = prepararPrimeiraAbertura();
    set({ ...carregarTudo(perfilId), pronto: true, diaCorrente: hoje() });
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
    set({ ...carregarTudo(perfilId), tocadosHoje: new Set(), diaCorrente: hoje() });
  },

  contabilizarToque: (conceito) => {
    const { perfilId, diaCorrente, tocadosHoje, diasDeUso } = get();
    const dia = hoje();

    usoRepo.registrarToque(perfilId, conceito, dia);

    // Virou o dia: o conjunto de "já tocados hoje" recomeça.
    if (dia !== diaCorrente) {
      set({
        diaCorrente: dia,
        tocadosHoje: new Set([conceito]),
        diasDeUso: new Map(diasDeUso).set(conceito, (diasDeUso.get(conceito) ?? 0) + 1),
      });
      return;
    }

    // Toque repetido no mesmo dia não muda nada do que a tela mostra.
    if (tocadosHoje.has(conceito)) return;

    // Primeiro toque do conceito hoje: é um dia distinto a mais. É aqui, e só
    // aqui, que um cartão pode passar a ser livre para sempre.
    set({
      tocadosHoje: new Set(tocadosHoje).add(conceito),
      diasDeUso: new Map(diasDeUso).set(conceito, (diasDeUso.get(conceito) ?? 0) + 1),
    });
  },

  contabilizarFrase: () => {
    usoRepo.registrarFraseMontada(get().perfilId);
  },

  acessoDoCartao: (cartao) => {
    const { plano, diasDeUso } = get();
    return avaliarAcesso(cartao, { plano, diasDeUsoPorConceito: diasDeUso });
  },
}));

/* ── Seletores ───────────────────────────────────────────────────────────── */

export const selecionarPranchas = (estado: EstadoDoApp) => estado.pranchas;
export const selecionarAjustes = (estado: EstadoDoApp) => estado.ajustes;
export const selecionarPlano = (estado: EstadoDoApp) => estado.plano;
export const selecionarPerfil = (estado: EstadoDoApp) => estado.perfil;
export const selecionarPerfilId = (estado: EstadoDoApp) => estado.perfilId;
export const selecionarPronto = (estado: EstadoDoApp) => estado.pronto;
