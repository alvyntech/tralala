/**
 * Voz ao tocar, alto contraste, visual discreto, tamanho do texto e movimento (PRD v7, RF06).
 *
 * A amostra é o cartão da prancha, no tamanho que ele tem lá, e lê os mesmos
 * ajustes. Ela vem antes dos controles para o adulto ver o efeito sem sair daqui.
 * Tocar nela não conta como uso nem entra na frase: o registro é da criança.
 */

import { useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { Pressable, View } from 'react-native';

import { Escolha, Secao, Texto } from '@/design-system/components';
import { acao, contraste, discreto, superficie } from '@/design-system/tokens';
import * as ajustesRepo from '@/data/repositorios/ajustes.repo';
import { TAMANHOS_DO_TEXTO } from '@/domain/rotulo';
import type { TamanhoDoTexto } from '@/domain/tipos';
import { falarCartao, pararFala } from '@/features/fala/servico-de-fala';
import { CartaoDeFala } from '@/features/prancha/components/CartaoDeFala';
import { useTamanhoDoCartao } from '@/features/prancha/useGradeAtual';
import { useToqueComDestaque } from '@/features/prancha/useToqueComDestaque';
import { useApp } from '@/stores/app.store';
import { Switch } from '@ui/switch';
import { AMOSTRA } from '../amostra';

const NOME_DO_TAMANHO: Record<TamanhoDoTexto, string> = {
  normal: 'Normal',
  grande: 'Grande',
  maior: 'Maior',
};

function falarAmostra(): void {
  const { velocidadeVoz, tomVoz } = useApp.getState().ajustes;
  falarCartao(AMOSTRA, { velocidade: velocidadeVoz, tom: tomVoz });
}

/** O mesmo que a prancha faz no toque, sem contar o uso nem montar frase. */
function tocarNaAmostra(): void {
  if (useApp.getState().ajustes.vozAoTocar) falarAmostra();
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/** A linha inteira liga e desliga. */
function LigaDesliga({
  titulo,
  descricao,
  ligado,
  aoMudar,
}: {
  titulo: string;
  descricao: string;
  ligado: boolean;
  aoMudar: (ligado: boolean) => void;
}) {
  return (
    <Pressable
      onPress={() => aoMudar(!ligado)}
      accessibilityRole="switch"
      accessibilityState={{ checked: ligado }}
      accessibilityLabel={titulo}
      accessibilityHint={descricao}
      className="min-h-toque flex-row items-center gap-4 rounded-painel border border-linha bg-card p-4 active:bg-muted"
    >
      <View className="flex-1">
        <Texto tom="corpo" className="font-extrabold">
          {titulo}
        </Texto>
        <Texto tom="apoio" className="mt-1">
          {descricao}
        </Texto>
      </View>
      {/* Só mostra o estado: o interruptor sozinho tem menos de 48 dp de altura. */}
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Switch
          value={ligado}
          trackColor={{ true: acao.forte, false: superficie.tintaTenue }}
          thumbColor={superficie.cartao}
        />
      </View>
    </Pressable>
  );
}

export interface AjustesSensoriaisProps {
  /** Grava e recarrega os ajustes, para a amostra mudar na hora. */
  readonly aplicar: (acao: () => void) => void;
}

export function AjustesSensoriais({ aplicar }: AjustesSensoriaisProps) {
  const perfilId = useApp((estado) => estado.perfilId);
  const ajustes = useApp((estado) => estado.ajustes);
  const { width, height } = useTamanhoDoCartao();
  const { destacadoId, tocar } = useToqueComDestaque(tocarNaAmostra);

  const mudarVozAoTocar = useCallback(
    (ligada: boolean) => {
      aplicar(() => ajustesRepo.definirVozAoTocar(perfilId, ligada));
      if (ligada) falarAmostra();
      else pararFala();
    },
    [aplicar, perfilId],
  );

  return (
    <Secao titulo="Voz e tela">
      <View className="gap-3">
        <View
          className="flex-row items-center gap-3 rounded-painel p-2"
          style={{
            backgroundColor: (ajustes.altoContraste
              ? contraste
              : ajustes.visualDiscreto
                ? discreto
                : superficie
            ).papel,
          }}
        >
          <View style={{ width, height }}>
            <CartaoDeFala
              cartao={AMOSTRA}
              aoTocar={tocar}
              largura={width}
              altura={height}
              destacado={destacadoId !== null}
            />
          </View>
          <Texto tom="apoio" className="flex-1">
            É assim que a criança vê o cartão. Toque nele para testar. Este toque não
            entra no registro.
          </Texto>
        </View>

        <View>
          <Texto tom="campo">Tamanho do texto</Texto>
          <Texto tom="apoio" className="mt-1">
            Muda só a palavra, nunca o cartão. A palavra que não cabe fica um pouco menor.
          </Texto>
          <View className="mt-2 flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
            {TAMANHOS_DO_TEXTO.map((tamanho) => (
              <Escolha
                key={tamanho}
                titulo={NOME_DO_TAMANHO[tamanho]}
                rotuloAcessivel={`Tamanho do texto: ${NOME_DO_TAMANHO[tamanho]}`}
                className="grow"
                escolhida={ajustes.tamanhoDoTexto === tamanho}
                onPress={() =>
                  aplicar(() => ajustesRepo.definirTamanhoDoTexto(perfilId, tamanho))
                }
              />
            ))}
          </View>
        </View>
        <LigaDesliga
          titulo="Alto contraste"
          descricao="Deixa o texto e as bordas da prancha mais fortes. Cada categoria continua com a sua cor."
          ligado={ajustes.altoContraste}
          aoMudar={(valor) => aplicar(() => ajustesRepo.definirAltoContraste(perfilId, valor))}
        />
        <LigaDesliga
          titulo="Visual discreto"
          descricao="Deixa a prancha com menos cor e sem relevo. Os cartões ficam no mesmo lugar e do mesmo tamanho, e a borda continua na cor da categoria."
          ligado={ajustes.visualDiscreto}
          aoMudar={(valor) => aplicar(() => ajustesRepo.definirVisualDiscreto(perfilId, valor))}
        />
        <LigaDesliga
          titulo="Voz ao tocar"
          descricao="Desligada, o cartão só vibra e entra na frase. A criança ainda ouve tudo quando toca na frase ou em Ouvir. Com a frase cheia, um botão fala só o cartão que não coube."
          ligado={ajustes.vozAoTocar}
          aoMudar={mudarVozAoTocar}
        />
        <LigaDesliga
          titulo="Desligar as animações"
          descricao="O app já anima pouquíssimo. Ligue isto se qualquer movimento distrair a criança do cartão."
          ligado={ajustes.reduzirMovimento}
          aoMudar={(valor) =>
            aplicar(() => ajustesRepo.definirReduzirMovimento(perfilId, valor))
          }
        />
      </View>
    </Secao>
  );
}
