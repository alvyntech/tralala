/**
 * Os resumos do cuidador — RF21.
 *
 * Lê tudo do banco de uma vez, quando a tela abre. Não é reativo de propósito:
 * o painel é uma foto do registro, e um texto que muda sozinho enquanto o
 * cuidador lê atrapalha mais do que ajuda.
 */

import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import * as usoRepo from '@/data/repositorios/uso.repo';
import {
  montarResumo,
  palavrasDeHoje,
  palavrasNoPeriodo,
  palavrasPorDia,
  type PalavrasDoDia,
} from '@/domain/resumo';
import type { DataISO, PalavraNoRegistro } from '@/domain/tipos';
import { ultimosDias } from '@/lib/datas';
import { useApp } from '@/stores/app.store';

export interface Resumos {
  /** A frase curta do painel. */
  readonly palavrasDeHoje: string;
  readonly hoje: string;
  readonly semana: string;
  readonly porDia: readonly PalavrasDoDia[];
  /** Todas as palavras já usadas, na ordem das pranchas. */
  readonly registro: readonly PalavraNoRegistro[];
  readonly recarregar: () => void;
}

interface Bruto {
  readonly registro: readonly PalavraNoRegistro[];
  /** Os últimos 7 dias, a começar por hoje. */
  readonly semana: readonly DataISO[];
}

const VAZIO: Bruto = { registro: [], semana: [] };

export function useResumos(): Resumos {
  const perfilId = useApp((estado) => estado.perfilId);
  const nomeDaCrianca = useApp((estado) => estado.perfil?.nome ?? '');
  const [bruto, setBruto] = useState<Bruto>(VAZIO);

  const carregar = useCallback(() => {
    if (!perfilId) return;
    setBruto({ registro: usoRepo.palavrasNoRegistro(perfilId), semana: ultimosDias(7) });
  }, [perfilId]);

  useFocusEffect(carregar);

  return useMemo(() => {
    const { registro, semana } = bruto;
    const deHoje = palavrasNoPeriodo(registro, semana.slice(0, 1));
    return {
      palavrasDeHoje: palavrasDeHoje(deHoje),
      hoje: montarResumo(deHoje, nomeDaCrianca, 'hoje'),
      semana: montarResumo(palavrasNoPeriodo(registro, semana), nomeDaCrianca, 'semana'),
      porDia: palavrasPorDia(registro, semana),
      registro,
      recarregar: carregar,
    };
  }, [bruto, nomeDaCrianca, carregar]);
}
