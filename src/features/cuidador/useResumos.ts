/**
 * Os resumos do cuidador — RF21.
 *
 * Lê tudo do banco de uma vez, quando a tela abre. Não é reativo de propósito:
 * o painel é uma foto do registro, e um número que muda sozinho enquanto o
 * cuidador lê atrapalha mais do que ajuda.
 */

import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import * as usoRepo from '@/data/repositorios/uso.repo';
import { lerTendencia, montarResumo, type Resumo, type ToquesAgregados } from '@/domain/resumo';
import type { DataISO, UsoDoCartao } from '@/domain/tipos';
import { hoje, ultimosDias } from '@/lib/datas';
import { useApp } from '@/stores/app.store';

export interface Resumos {
  readonly hoje: Resumo;
  readonly semana: Resumo;
  readonly porDia: readonly { data: DataISO; toques: number }[];
  readonly tendencia: string | null;
  readonly porCartaoHoje: readonly ToquesAgregados[];
  readonly porCartaoSemana: readonly ToquesAgregados[];
  readonly usoPorCartao: readonly UsoDoCartao[];
  readonly recarregar: () => void;
}

interface Bruto {
  readonly porCartaoHoje: ToquesAgregados[];
  readonly porCartaoSemana: ToquesAgregados[];
  readonly frasesHoje: number;
  readonly frasesSemana: number;
  readonly porDia: { data: DataISO; toques: number }[];
  readonly usoPorCartao: UsoDoCartao[];
}

const VAZIO: Bruto = {
  porCartaoHoje: [],
  porCartaoSemana: [],
  frasesHoje: 0,
  frasesSemana: 0,
  porDia: [],
  usoPorCartao: [],
};

export function useResumos(): Resumos {
  const perfilId = useApp((estado) => estado.perfilId);
  const nomeDaCrianca = useApp((estado) => estado.perfil?.nome ?? '');
  const [bruto, setBruto] = useState<Bruto>(VAZIO);

  const carregar = useCallback(() => {
    if (!perfilId) return;

    const dia = [hoje()];
    const semana = ultimosDias(7);

    setBruto({
      porCartaoHoje: usoRepo.toquesNoPeriodo(perfilId, dia),
      porCartaoSemana: usoRepo.toquesNoPeriodo(perfilId, semana),
      frasesHoje: usoRepo.frasesNoPeriodo(perfilId, dia),
      frasesSemana: usoRepo.frasesNoPeriodo(perfilId, semana),
      porDia: usoRepo.toquesPorDia(perfilId, 7),
      usoPorCartao: usoRepo.usoPorCartao(perfilId),
    });
  }, [perfilId]);

  useFocusEffect(carregar);

  return useMemo(
    () => ({
      hoje: montarResumo(
        {
          porCartao: bruto.porCartaoHoje,
          frasesMontadas: bruto.frasesHoje,
          nomeDaCrianca,
        },
        'hoje',
      ),
      semana: montarResumo(
        {
          porCartao: bruto.porCartaoSemana,
          frasesMontadas: bruto.frasesSemana,
          nomeDaCrianca,
        },
        'nos últimos 7 dias',
      ),
      porDia: bruto.porDia,
      tendencia: lerTendencia(bruto.porDia),
      porCartaoHoje: bruto.porCartaoHoje,
      porCartaoSemana: bruto.porCartaoSemana,
      usoPorCartao: bruto.usoPorCartao,
      recarregar: carregar,
    }),
    [bruto, nomeDaCrianca, carregar],
  );
}
