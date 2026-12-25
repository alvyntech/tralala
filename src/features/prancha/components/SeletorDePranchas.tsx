/**
 * A barra de pranchas, no rodapé.
 *
 * Fica embaixo porque é onde o polegar chega — e porque a criança não deve
 * esbarrar nela ao mirar um cartão. O botão do cuidador (⚙) fica no canto, com
 * a menor ênfase visual da tela inteira: existe para o adulto, não para ela.
 *
 * No celular deitado vai para a coluna do lado, de duas em duas, para devolver a
 * altura aos cartões. O ⚙ continua no canto de baixo.
 */

import { memo } from 'react';
import { Pressable, View } from 'react-native';

import { estiloDaCategoria } from '@/design-system/categorias';
import { Texto } from '@/design-system/components';
import { borda, raio } from '@/design-system/tokens';
import type { Prancha } from '@/domain/tipos';

export interface SeletorDePranchasProps {
  readonly pranchas: readonly Prancha[];
  readonly pranchaAtivaId: string;
  readonly aoTrocarPrancha: (pranchaId: string) => void;
  readonly aoAbrirCuidador: () => void;
  /** Na coluna do lado, em vez do rodapé. */
  readonly naLateral?: boolean;
}

function SeletorDePranchasBase({
  pranchas,
  pranchaAtivaId,
  aoTrocarPrancha,
  aoAbrirCuidador,
  naLateral = false,
}: SeletorDePranchasProps) {
  return (
    <View
      className={`flex-row gap-1.5 bg-card px-2 pb-2.5 pt-1.5 ${
        naLateral ? 'flex-wrap justify-end' : 'border-t-2 border-linha'
      }`}
    >
      {pranchas.map((prancha) => {
        const ativa = prancha.id === pranchaAtivaId;
        const estilo = estiloDaCategoria(prancha.categoria);

        return (
          <Pressable
            key={prancha.id}
            onPress={() => aoTrocarPrancha(prancha.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
            accessibilityLabel={`Prancha ${prancha.nome}`}
            className={`min-h-toque items-center justify-center px-1 ${
              naLateral ? 'grow basis-[45%]' : 'flex-1'
            }`}
            style={{
              borderRadius: raio.controle,
              borderWidth: borda.destaque,
              borderColor: estilo.forte,
              backgroundColor: ativa ? estilo.forte : '#FFFFFF',
            }}
          >
            <Texto
              numberOfLines={2}
              centralizado
              className={`text-[13px] font-extrabold ${ativa ? 'text-white' : 'text-tinta'}`}
            >
              {prancha.nome}
            </Texto>
          </Pressable>
        );
      })}

      <Pressable
        onPress={aoAbrirCuidador}
        accessibilityRole="button"
        accessibilityLabel="Modo cuidador"
        className="min-h-toque w-[52px] items-center justify-center rounded-controle border-[3px] border-linha bg-muted"
      >
        <Texto className="text-xl text-tinta-tenue">⚙</Texto>
      </Pressable>
    </View>
  );
}

export const SeletorDePranchas = memo(SeletorDePranchasBase);
