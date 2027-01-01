/**
 * A barra de pranchas, no rodapé.
 *
 * Fica embaixo porque é onde o polegar chega — e porque a criança não deve
 * esbarrar nela ao mirar um cartão. O botão do cuidador (cadeado) fica no canto, com
 * a menor ênfase visual da tela inteira: existe para o adulto, não para ela.
 *
 * No celular deitado vai para a coluna do lado, de duas em duas, para devolver a
 * altura aos cartões. O cadeado continua no canto de baixo.
 *
 * Quando um cartão fica mudo, o cadeado ganha um ponto parado. É só um recado para o
 * adulto: a criança não vê alerta nem texto de erro, e a orientação fica no painel.
 */

import { memo } from 'react';
import { Pressable, View } from 'react-native';

import { coresDaCategoria } from '@/design-system/categorias';
import { Icone, Texto } from '@/design-system/components';
import { borda, contraste, raio, superficie } from '@/design-system/tokens';
import type { Prancha } from '@/domain/tipos';
import { useAltoContraste } from '@/lib/contraste';
import { useSom } from '@/stores/som.store';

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
  const algumCartaoMudo = useSom((estado) => estado.cartaoMudo !== null);
  const altoContraste = useAltoContraste();
  const linha = altoContraste ? 'border-linha-contraste' : 'border-linha';

  return (
    <View
      className={`flex-row gap-1.5 bg-card px-2 pb-2.5 pt-1.5 ${
        naLateral ? 'flex-wrap justify-end' : `border-t-2 ${linha}`
      }`}
    >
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
            className={`min-h-toque items-center justify-center px-1 ${
              naLateral ? 'grow basis-[45%]' : 'flex-1'
            }`}
            style={{
              borderRadius: raio.controle,
              borderWidth: borda.destaque,
              borderColor: cores.forte,
              backgroundColor: ativa ? cores.forte : superficie.cartao,
            }}
          >
            <Texto
              numberOfLines={2}
              centralizado
              cor={altoContraste ? 'contraste' : 'padrao'}
              className="text-[13px] font-extrabold"
              style={ativa ? { color: cores.sobreForte } : undefined}
            >
              {prancha.nome}
            </Texto>
          </Pressable>
        );
      })}

      <Pressable
        onPress={aoAbrirCuidador}
        accessibilityRole="button"
        accessibilityLabel={
          algumCartaoMudo
            ? 'Modo cuidador. Um cartão não falou. Entre para conferir o som.'
            : 'Modo cuidador'
        }
        className={`min-h-toque w-[52px] items-center justify-center rounded-controle border-[3px] bg-muted ${linha}`}
      >
        <Icone
          nome="cadeado"
          tamanho={22}
          cor={altoContraste ? contraste.tintaFraca : superficie.tintaTenue}
        />
        {algumCartaoMudo ? (
          <View className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-atencao" />
        ) : null}
      </Pressable>
    </View>
  );
}

export const SeletorDePranchas = memo(SeletorDePranchasBase);
