/**
 * A tira de frase — PRD v7, RF01.
 *
 * "EU" + "QUERO" + "ÁGUA". Tocar na frase ou no ▶ fala tudo, o ⌫ apaga o último
 * e a lixeira limpa a frase.
 *
 * Tudo aqui é um toque só. Segurar o dedo sem querer é comum, e não pode fazer
 * nada diferente de tocar: não use `onLongPress`, porque sem ele o `Pressable`
 * dispara o mesmo `onPress` ao soltar, por mais que o dedo demore.
 *
 * A lixeira fica na outra ponta da tira, com a frase no meio: quem mira o ⌫ ou
 * o ▶ e erra por pouco não perde a frase inteira.
 *
 * Com a voz ao tocar desligada, o toque que não coube na frase deixa a tira lilás
 * por um instante e marca o ⌫. A cor fica parada: nada pisca e nada soa.
 */

import { memo, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { coresDaCategoria } from '@/design-system/categorias';
import { Texto } from '@/design-system/components';
import { borda, contraste, duracao, raio, superficie } from '@/design-system/tokens';
import { conceitoDoDesenho } from '@/domain/catalogo';
import { Ilustracao } from '@/features/ilustracoes/Ilustracao';
import { useAltoContraste } from '@/lib/contraste';
import { useMovimentoReduzido } from '@/lib/movimento';
import { textoDaFrase, useFrase } from '@/stores/frase.store';
import { ESPACO_NA_FRASE, cartaoDaFrase } from './medidas';

export interface TiraDeFraseProps {
  readonly aoFalarFrase: () => void;
  readonly aoLimparFrase: () => void;
}

/** Tempo do sinal de frase cheia. É cor parada, não animação. */
const SINAL_DE_CHEIA_MS = 1200;

function Controle({
  children,
  rotulo,
  onPress,
  largura = 'w-toque-confortavel',
  destaque = false,
  aceso = false,
  desabilitado,
}: {
  children: ReactNode;
  rotulo: string;
  onPress: () => void;
  largura?: 'w-toque' | 'w-toque-confortavel';
  destaque?: boolean;
  /** O sinal de frase cheia: aponta o botão que abre lugar. */
  aceso?: boolean;
  desabilitado: boolean;
}) {
  const altoContraste = useAltoContraste();
  const bordaDoBotao = aceso
    ? `border-2 ${altoContraste ? 'border-acao-contraste' : 'border-acao'}`
    : altoContraste
      ? 'border-2 border-linha-contraste'
      : '';

  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      className={`my-2 h-toque-confortavel ${largura} items-center justify-center rounded-controle ${
        destaque ? (altoContraste ? 'bg-acao-contraste' : 'bg-acao') : aceso ? 'bg-card' : 'bg-muted'
      } ${bordaDoBotao} ${desabilitado ? 'opacity-35' : ''}`}
    >
      {({ pressed }) => <View className={pressed ? 'opacity-60' : ''}>{children}</View>}
    </Pressable>
  );
}

/** Desenhada, e não "✕": o ⌫ já tem um x dentro, e os dois se confundiriam. */
function Lixeira({ cor }: { cor: string }) {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24">
      <Path
        d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"
        stroke={cor}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

function TiraDeFraseBase({ aoFalarFrase, aoLimparFrase }: TiraDeFraseProps) {
  const cartoes = useFrase((estado) => estado.cartoes);
  const limite = useFrase((estado) => estado.limite);
  const apagarUltimo = useFrase((estado) => estado.apagarUltimo);
  const semMovimento = useMovimentoReduzido();
  const altoContraste = useAltoContraste();
  const avisosDeCheia = useFrase((estado) => estado.avisosDeCheia);
  const [avisosVistos, setAvisosVistos] = useState(avisosDeCheia);
  const [larguraLivre, setLarguraLivre] = useState(0);

  const vazia = cartoes.length === 0;
  const medida = cartaoDaFrase(limite, larguraLivre);
  const avisandoCheia = avisosDeCheia !== avisosVistos && cartoes.length >= limite;

  useEffect(() => {
    if (avisosDeCheia === avisosVistos) return;
    // Quem usa leitor de tela não vê a borda. Sem leitor ligado, nada soa.
    AccessibilityInfo.announceForAccessibility('A frase está cheia');
    const relogio = setTimeout(() => setAvisosVistos(avisosDeCheia), SINAL_DE_CHEIA_MS);
    return () => clearTimeout(relogio);
  }, [avisosDeCheia, avisosVistos]);

  const coresDaTira = avisandoCheia
    ? `${altoContraste ? 'border-acao-contraste' : 'border-acao'} bg-acao-suave`
    : altoContraste
      ? 'border-linha-contraste bg-card'
      : 'border-linha bg-card';

  return (
    // Sem espaço em cima e embaixo aqui: quem o traz são os botões, para as duas
    // linhas de cartões poderem usar a altura toda.
    <View className={`flex-row items-stretch gap-2 border-b-2 px-2 ${coresDaTira}`}>
      <Controle
        rotulo="Limpar a frase inteira"
        onPress={aoLimparFrase}
        largura="w-toque"
        desabilitado={vazia}
      >
        <Lixeira cor={altoContraste ? contraste.tinta : superficie.tinta} />
      </Controle>

      <View
        className="flex-1 justify-center"
        onLayout={(evento) => setLarguraLivre(evento.nativeEvent.layout.width)}
      >
        {vazia ? (
          // Duas linhas no máximo: com a letra do sistema grande, uma terceira faria
          // a tira crescer, e a prancha andaria no primeiro toque.
          <Texto
            tom="apoio"
            cor={altoContraste ? 'fracaContraste' : 'fraca'}
            numberOfLines={2}
          >
            Toque para montar a frase
          </Texto>
        ) : (
          <Pressable
            onPress={aoFalarFrase}
            accessibilityRole="button"
            accessibilityLabel={`Frase: ${textoDaFrase(cartoes)}`}
            accessibilityHint="Toque para ouvir"
            className="flex-1 flex-row flex-wrap content-start"
            style={{ gap: ESPACO_NA_FRASE, paddingTop: medida.topo }}
          >
            {cartoes.map((cartao, indice) => (
              <Animated.View
                key={`${cartao.id}-${indice}`}
                entering={semMovimento ? undefined : FadeIn.duration(duracao.entrada)}
                exiting={semMovimento ? undefined : FadeOut.duration(duracao.toque)}
                // Componente animado recebe só `style` — ver CartaoDeFala.
                style={{
                  height: medida.altura,
                  width: medida.largura,
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  backgroundColor: superficie.cartao,
                  borderRadius: raio.campo,
                  borderWidth: borda.controle,
                  borderColor: coresDaCategoria(cartao.categoria, altoContraste).forte,
                }}
              >
                {/* Quadrado, porque a foto ocupa a largura toda e seria cortada
                    no cartão mais largo que alto. */}
                <View style={{ width: medida.desenho, height: medida.desenho }}>
                  <Ilustracao
                    arte={cartao.arte}
                    conceito={conceitoDoDesenho(cartao)}
                    categoria={cartao.categoria}
                    rotulo={cartao.rotulo}
                    comCirculo={false}
                  />
                </View>
              </Animated.View>
            ))}
          </Pressable>
        )}
      </View>

      <Controle
        rotulo="Apagar o último cartão"
        onPress={apagarUltimo}
        aceso={avisandoCheia}
        desabilitado={vazia}
      >
        <Texto className="text-2xl">⌫</Texto>
      </Controle>
      <Controle
        rotulo="Falar a frase inteira"
        onPress={aoFalarFrase}
        destaque
        desabilitado={vazia}
      >
        <Texto className="text-2xl text-white">▶</Texto>
      </Controle>
    </View>
  );
}

export const TiraDeFrase = memo(TiraDeFraseBase);
