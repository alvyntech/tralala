/**
 * O alto da tela, no celular em pé e no tablet: a marca, as páginas e a entrada do adulto.
 * No tablet, as pranchas também vêm para cá.
 *
 * Nada aqui anda quando a prancha muda. As páginas só existem em algumas pranchas, e o
 * lugar delas fica guardado: no tablet estreito é o da marca, que sai quando elas entram.
 */

import type { ReactNode } from 'react';
import { View } from 'react-native';

import { TralalaWordmark } from '@/components/brand/TralalaWordmark';
import { useVisualDiscreto } from '@/lib/discreto';
import { ALTURA_DO_TOPO, LARGURA_DAS_PAGINAS, larguraDaMarca } from '../medidas';
import { BotaoDoCuidador } from './BotaoDoCuidador';

export interface TopoProps {
  /** A largura livre da janela. */
  readonly largura: number;
  readonly aoAbrirCuidador: () => void;
  /** A barra de páginas, quando a prancha tem mais de uma. */
  readonly paginas: ReactNode;
}

export function TopoDoCelular({ largura, aoAbrirCuidador, paginas }: TopoProps) {
  const visualDiscreto = useVisualDiscreto();

  return (
    <View className="flex-row items-center gap-2 px-2" style={{ height: ALTURA_DO_TOPO }}>
      <View className="flex-1 pl-1">
        <TralalaWordmark width={larguraDaMarca(largura)} semCor={visualDiscreto} />
      </View>
      {paginas}
      <BotaoDoCuidador aoAbrir={aoAbrirCuidador} comNome={!paginas} />
    </View>
  );
}

/** Daqui para cima, cabem a marca, as páginas e os nomes ao lado dos símbolos. */
export const TABLET_LARGO = 1000;

export function TopoDoTablet({
  largura,
  aoAbrirCuidador,
  paginas,
  children,
}: TopoProps & { /** As pranchas. */ readonly children: ReactNode }) {
  const visualDiscreto = useVisualDiscreto();
  const largo = largura >= TABLET_LARGO;
  const marca = <TralalaWordmark width={larguraDaMarca(largura)} semCor={visualDiscreto} />;

  return (
    <View className="flex-row items-center gap-4 px-3">
      {largo ? marca : null}
      <View style={{ width: LARGURA_DAS_PAGINAS }}>{paginas ?? (largo ? null : marca)}</View>
      <View className="flex-1">{children}</View>
      <BotaoDoCuidador aoAbrir={aoAbrirCuidador} comNome={largo} />
    </View>
  );
}
