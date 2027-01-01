/**
 * Página anterior e próxima, no alto da prancha.
 *
 * Virar a página é toque simples, nunca arrasto: a motricidade fina varia, e
 * gesto complexo não pode ficar entre a criança e uma palavra (PRD v7 §5).
 *
 * Os botões não saem do lugar. Na primeira e na última página o que não leva a
 * lugar nenhum fica apagado, e a lista não dá a volta: ir sempre para a frente e
 * cair no começo desmancharia o mapa que ela guarda de cabeça.
 *
 * Na janela pequena, em que falta altura, os botões ficam um sobre o outro, ao lado
 * da grade, e o número sai: o botão apagado já mostra a primeira e a última página.
 */

import { memo } from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';

import { Icone, Texto, type NomeDoIcone } from '@/design-system/components';
import { contraste, superficie } from '@/design-system/tokens';
import { useAltoContraste } from '@/lib/contraste';

export interface BarraDePaginasProps {
  /** Página atual, a partir de zero. */
  readonly pagina: number;
  readonly total: number;
  readonly aoIrPara: (pagina: number) => void;
  readonly emPe?: boolean;
}

function BotaoDePagina({
  icone,
  rotulo,
  desabilitado,
  onPress,
}: {
  icone: NomeDoIcone;
  rotulo: string;
  desabilitado: boolean;
  onPress: () => void;
}) {
  const altoContraste = useAltoContraste();

  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: desabilitado }}
      className={`h-toque-confortavel flex-1 items-center justify-center rounded-controle bg-muted ${
        altoContraste ? 'border-2 border-linha-contraste' : ''
      } ${desabilitado ? 'opacity-35' : ''}`}
    >
      {({ pressed }) => (
        <View className={pressed ? 'opacity-60' : ''}>
          <Icone nome={icone} tamanho={28} cor={(altoContraste ? contraste : superficie).tinta} />
        </View>
      )}
    </Pressable>
  );
}

function BarraDePaginasBase({ pagina, total, aoIrPara, emPe = false }: BarraDePaginasProps) {
  const irPara = (destino: number) => {
    aoIrPara(destino);
    // O foco do leitor de tela continua no botão, que não muda: sem o anúncio,
    // quem não enxerga a tela não saberia que os cartões trocaram.
    AccessibilityInfo.announceForAccessibility(`Página ${destino + 1} de ${total}`);
  };

  return (
    <View className={emPe ? 'w-16 gap-2 py-2 pr-2' : 'flex-row items-center gap-2 px-2 pt-2'}>
      <BotaoDePagina
        icone="esquerda"
        rotulo="Página anterior"
        desabilitado={pagina === 0}
        onPress={() => irPara(pagina - 1)}
      />
      {emPe ? null : (
        <Texto
          centralizado
          accessibilityLabel={`Página ${pagina + 1} de ${total}`}
          className="min-w-[72px] text-xl font-extrabold tabular-nums"
        >
          {`${pagina + 1} / ${total}`}
        </Texto>
      )}
      <BotaoDePagina
        icone="direita"
        rotulo="Próxima página"
        desabilitado={pagina === total - 1}
        onPress={() => irPara(pagina + 1)}
      />
    </View>
  );
}

export const BarraDePaginas = memo(BarraDePaginasBase);
