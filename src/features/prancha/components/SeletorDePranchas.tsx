/**
 * As pranchas, cada uma com um símbolo e o nome.
 *
 * No celular ficam embaixo, onde o polegar chega, e a criança não esbarra nelas ao mirar
 * um cartão. Deitado, vão para a coluna do lado, de duas em duas. No tablet, para o topo.
 *
 * A prancha fechada é uma tecla com a borda e a base na cor da categoria; a aberta fica
 * cheia dessa cor. O protótipo deixa a fechada cinza, mas aqui a criança navega por cor.
 */

import { memo, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { coresDaCategoria } from '@/design-system/categorias';
import { Texto } from '@/design-system/components';
import { borda, discreto, raio, relevo, superficie } from '@/design-system/tokens';
import type { Prancha } from '@/domain/tipos';
import { useAltoContraste } from '@/lib/contraste';
import { useVisualDiscreto } from '@/lib/discreto';
import { SimboloDaPrancha } from './SimboloDaPrancha';

export interface SeletorDePranchasProps {
  readonly pranchas: readonly Prancha[];
  readonly pranchaAtivaId: string;
  readonly aoTrocarPrancha: (pranchaId: string) => void;
  /** Na coluna do lado, de duas em duas. */
  readonly emColuna?: boolean;
  /** Símbolo ao lado do nome, quando o botão é largo. */
  readonly nomeAoLado?: boolean;
  /** Depois da última prancha, na mesma linha. */
  readonly children?: ReactNode;
}

function SeletorDePranchasBase({
  pranchas,
  pranchaAtivaId,
  aoTrocarPrancha,
  emColuna = false,
  nomeAoLado = false,
  children,
}: SeletorDePranchasProps) {
  const altoContraste = useAltoContraste();
  const visualDiscreto = useVisualDiscreto();
  const base = visualDiscreto ? 0 : relevo.botao;

  return (
    // As alturas entram na conta de `medidas.ts`.
    <View className={`flex-row items-center gap-1.5 pb-1.5 pt-1 ${emColuna ? 'flex-wrap' : ''}`}>
      {pranchas.map((prancha) => {
        const ativa = prancha.id === pranchaAtivaId;
        const cores = coresDaCategoria(prancha.categoria, altoContraste);

        return (
          <Pressable
            key={prancha.id}
            onPress={() => aoTrocarPrancha(prancha.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
            accessibilityLabel={`Prancha ${prancha.nome}`}
            className={`h-toque-confortavel items-center justify-center overflow-hidden px-0.5 ${
              nomeAoLado ? 'flex-row gap-2' : ''
            } ${emColuna ? 'grow basis-[45%]' : 'flex-1'}`}
            style={{
              borderRadius: visualDiscreto ? discreto.raio : raio.controle,
              borderWidth: borda.controle,
              borderBottomWidth: borda.controle + base,
              // Sem o relevo, o símbolo e o nome ficam onde estavam.
              paddingBottom: relevo.botao - base,
              borderColor: cores.forte,
              backgroundColor: ativa ? cores.forte : superficie.cartao,
            }}
          >
            <SimboloDaPrancha categoria={prancha.categoria} tamanho={nomeAoLado ? 32 : 26} />
            <Texto
              numberOfLines={1}
              centralizado
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              maxFontSizeMultiplier={1.15}
              cor={altoContraste ? 'contraste' : 'padrao'}
              className={`font-extrabold ${nomeAoLado ? 'shrink text-lg' : 'text-sm leading-[18px]'}`}
              style={ativa ? { color: cores.sobreForte } : undefined}
            >
              {prancha.nome}
            </Texto>
          </Pressable>
        );
      })}
      {children}
    </View>
  );
}

export const SeletorDePranchas = memo(SeletorDePranchasBase);
