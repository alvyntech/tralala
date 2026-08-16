/**
 * Barra de proporção dos resumos.
 *
 * O número vem sempre escrito ao lado — a barra é a leitura rápida, não o dado.
 * "Pediu água 40 vezes" continua legível mesmo se a barra não renderizar.
 */

import { View } from 'react-native';

import { Texto } from './Texto';

export interface BarraDeProporcaoProps {
  readonly rotulo: string;
  readonly valor: number;
  readonly maximo: number;
  readonly cor?: string;
  /** Texto à esquerda da barra, quando diferente do valor. */
  readonly prefixo?: string;
}

export function BarraDeProporcao({
  rotulo,
  valor,
  maximo,
  cor = '#6B5B95',
  prefixo,
}: BarraDeProporcaoProps) {
  const proporcao = maximo > 0 ? valor / maximo : 0;
  const largura = `${Math.max(3, Math.round(proporcao * 100))}%` as const;

  return (
    <View
      className="flex-row items-center gap-3 py-1"
      accessibilityRole="text"
      accessibilityLabel={`${rotulo}: ${valor}`}
    >
      <Texto tom="legenda" className="w-16 text-right tabular-nums">
        {prefixo ?? String(valor)}
      </Texto>
      <View className="h-3.5 flex-1 overflow-hidden rounded-full bg-linha-fraca">
        <View className="h-full rounded-full" style={{ width: largura, backgroundColor: cor }} />
      </View>
      <Texto tom="legenda" cor="fraca" className="w-[42%]" numberOfLines={1}>
        {rotulo}
      </Texto>
    </View>
  );
}
