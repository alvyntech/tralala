/**
 * Página anterior e próxima, no alto da tela.
 *
 * Virar a página é toque simples, nunca arrasto: a motricidade fina varia, e
 * gesto complexo não pode ficar entre a criança e uma palavra (PRD v7 §5).
 *
 * Os botões não saem do lugar. Na primeira e na última página o que não leva a
 * lugar nenhum perde a cor, e a lista não dá a volta: ir sempre para a frente e
 * cair no começo desmancharia o mapa que ela guarda de cabeça.
 *
 * Na janela pequena, em que falta altura, os botões ficam um sobre o outro, ao lado
 * da grade, e o número sai: o botão sem cor já mostra a primeira e a última página.
 */

import { memo } from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';

import { Icone, Texto, type NomeDoIcone } from '@/design-system/components';
import { acao, contraste, superficie } from '@/design-system/tokens';
import { useAltoContraste } from '@/lib/contraste';

export interface BarraDePaginasProps {
  /** Página atual, a partir de zero. */
  readonly pagina: number;
  readonly total: number;
  readonly aoIrPara: (pagina: number) => void;
  /**
   * - `no-topo`: botões de largura fixa, ao lado da marca.
   * - `linha`: os botões dividem a largura toda.
   * - `em-pe`: um sobre o outro, ao lado da grade.
   */
  readonly forma: 'no-topo' | 'linha' | 'em-pe';
}

function BotaoDePagina({
  icone,
  rotulo,
  desabilitado,
  tamanho,
  onPress,
}: {
  icone: NomeDoIcone;
  rotulo: string;
  desabilitado: boolean;
  /** As classes de largura e altura. */
  tamanho: string;
  onPress: () => void;
}) {
  const altoContraste = useAltoContraste();
  const fundo = desabilitado ? 'bg-muted' : altoContraste ? 'bg-acao-contraste' : 'bg-acao';

  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: desabilitado }}
      className={`items-center justify-center rounded-controle ${tamanho} ${fundo} ${
        altoContraste && desabilitado ? 'border-2 border-linha-contraste' : ''
      }`}
    >
      {({ pressed }) => (
        <View className={pressed ? 'opacity-60' : ''}>
          <Icone
            nome={icone}
            tamanho={28}
            cor={
              desabilitado
                ? (altoContraste ? contraste : superficie).tintaFraca
                : acao.sobreForte
            }
          />
        </View>
      )}
    </Pressable>
  );
}

function BarraDePaginasBase({ pagina, total, aoIrPara, forma }: BarraDePaginasProps) {
  const altoContraste = useAltoContraste();
  const emPe = forma === 'em-pe';
  const tamanho = {
    'no-topo': 'h-toque w-toque-confortavel',
    linha: 'h-toque flex-1',
    'em-pe': 'flex-1',
  }[forma];
  const irPara = (destino: number) => {
    aoIrPara(destino);
    // O foco do leitor de tela continua no botão, que não muda: sem o anúncio,
    // quem não enxerga a tela não saberia que os cartões trocaram.
    AccessibilityInfo.announceForAccessibility(`Página ${destino + 1} de ${total}`);
  };

  return (
    <View
      className={
        emPe ? 'w-16 gap-2 py-2 pr-2' : `flex-row items-center gap-1.5 ${forma === 'linha' ? 'px-2 py-1' : ''}`
      }
    >
      <BotaoDePagina
        icone="esquerda"
        rotulo="Página anterior"
        desabilitado={pagina === 0}
        tamanho={tamanho}
        onPress={() => irPara(pagina - 1)}
      />
      {emPe ? null : (
        <Texto
          centralizado
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          cor={altoContraste ? 'contraste' : 'padrao'}
          accessibilityLabel={`Página ${pagina + 1} de ${total}`}
          className="w-14 text-lg font-black tabular-nums"
        >
          {`${pagina + 1} / ${total}`}
        </Texto>
      )}
      <BotaoDePagina
        icone="direita"
        rotulo="Próxima página"
        desabilitado={pagina === total - 1}
        tamanho={tamanho}
        onPress={() => irPara(pagina + 1)}
      />
    </View>
  );
}

export const BarraDePaginas = memo(BarraDePaginasBase);
