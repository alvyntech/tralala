/**
 * A faixa da frase — PRD v7, RF01.
 *
 * "EU" + "QUERO" + "ÁGUA". Tocar na frase ou em Ouvir fala tudo, a tecla de apagar tira o
 * último e a lixeira limpa a frase.
 *
 * Tudo aqui é um toque só. Segurar o dedo sem querer é comum, e não pode fazer
 * nada diferente de tocar: não use `onLongPress`, porque sem ele o `Pressable`
 * dispara o mesmo `onPress` ao soltar, por mais que o dedo demore.
 *
 * A lixeira fica na outra ponta da faixa, com a frase no meio: quem mira apagar
 * ou falar e erra por pouco não perde a frase inteira (ADR 0005).
 *
 * A altura é fixa. Se a faixa crescesse com a frase, a prancha andaria no primeiro toque.
 *
 * Com a voz ao tocar desligada, o toque que não coube na frase deixa a faixa lilás
 * por um instante e marca o botão de apagar. A cor fica parada: nada pisca e nada soa.
 * Um botão com o desenho desse cartão aparece para ouvir só ele, até a frase mudar.
 */

import { memo, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { coresDaCategoria, estiloDaCategoria } from '@/design-system/categorias';
import { Icone, Texto } from '@/design-system/components';
import {
  acao,
  borda,
  contraste,
  discreto,
  duracao,
  raio,
  superficie,
} from '@/design-system/tokens';
import { conceitoDoDesenho } from '@/domain/catalogo';
import type { Cartao } from '@/domain/tipos';
import { Ilustracao } from '@/features/ilustracoes/Ilustracao';
import { useAltoContraste } from '@/lib/contraste';
import { useVisualDiscreto } from '@/lib/discreto';
import { useMovimentoReduzido } from '@/lib/movimento';
import { useApp } from '@/stores/app.store';
import { textoDaFrase, useFrase } from '@/stores/frase.store';
import {
  ALTURA_DA_FAIXA,
  ESPACO_DOS_BOTOES,
  ESPACO_NA_FRASE,
  MARGEM_DA_FAIXA,
  RESPIRO_DA_FAIXA,
  cabeAVagaDoAvulso,
  cartaoDaFrase,
  conteudoDoCartao,
  type CartaoDaFrase,
} from './medidas';

export interface TiraDeFraseProps {
  readonly aoFalarFrase: () => void;
  readonly aoLimparFrase: () => void;
  /** Fala só o cartão que não coube. */
  readonly aoOuvirAvulso: () => void;
  /** Sobra largura: o botão de ouvir leva o nome, e a faixa vazia, letra maior. */
  readonly larga: boolean;
}

/** Tempo do sinal de frase cheia. É cor parada, não animação. */
const SINAL_DE_CHEIA_MS = 1200;

/** Com menos que isto, o ícone da faixa vazia espremeria a orientação. */
const LARGURA_PARA_O_ICONE = 150;

function Controle({
  children,
  rotulo,
  onPress,
  tamanho = 'w-toque',
  principal = false,
  aceso = false,
  desabilitado,
}: {
  children: ReactNode;
  rotulo: string;
  onPress: () => void;
  /** A classe de largura. */
  tamanho?: string;
  /** O de ouvir: o mais visível da faixa. */
  principal?: boolean;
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
  const fundo = principal
    ? desabilitado
      ? 'bg-acao-suave'
      : altoContraste
        ? 'bg-acao-contraste'
        : 'bg-acao'
    : aceso
      ? 'bg-card'
      : 'bg-muted';

  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      className={`h-toque-confortavel ${tamanho} items-center justify-center rounded-controle ${fundo} ${bordaDoBotao} ${
        desabilitado && !principal ? 'opacity-35' : ''
      }`}
    >
      {({ pressed }) => (
        <View className={`flex-row items-center gap-2 ${pressed ? 'opacity-60' : ''}`}>
          {children}
        </View>
      )}
    </Pressable>
  );
}

/**
 * O cartão que não coube. Leva o desenho dele, para não se confundir com o botão que fala
 * a frase inteira.
 */
function BotaoAvulso({
  cartao,
  onPress,
  tamanho,
}: {
  cartao: Cartao;
  onPress: () => void;
  tamanho: string;
}) {
  const altoContraste = useAltoContraste();
  const personagem = useApp((estado) => estado.ajustes.personagem);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ouvir só ${cartao.rotulo}`}
      className={`h-toque-confortavel ${tamanho} items-center justify-center gap-px rounded-controle ${
        altoContraste ? 'bg-acao-contraste' : 'bg-acao'
      }`}
    >
      <View className="h-[34px] w-[42px] items-center justify-center overflow-hidden rounded-xl bg-card">
        <View style={{ width: 34, height: 34 }}>
          <Ilustracao
            arte={cartao.arte}
            conceito={conceitoDoDesenho(cartao)}
            categoria={cartao.categoria}
            rotulo={cartao.rotulo}
            comCirculo={false}
            personagem={personagem}
          />
        </View>
      </View>
      <Icone nome="som" tamanho={16} cor={acao.sobreForte} />
    </Pressable>
  );
}

function FaixaVazia({ larga, comIcone }: { larga: boolean; comIcone: boolean }) {
  const altoContraste = useAltoContraste();

  return (
    <View accessible className="flex-row items-center gap-2">
      {comIcone ? (
        <View
          className={`items-center justify-center bg-acao-suave ${
            larga ? 'h-[54px] w-[58px] rounded-controle' : 'h-10 w-9 rounded-xl'
          }`}
        >
          <Icone
            nome="nucleo"
            tamanho={larga ? 32 : 22}
            cor={altoContraste ? acao.contraste : acao.forte}
          />
        </View>
      ) : null}
      <View className="flex-1">
        <Texto
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          cor={altoContraste ? 'contraste' : 'padrao'}
          className={`font-black ${larga ? 'text-xl leading-6' : 'text-base leading-5'}`}
        >
          Minha frase
        </Texto>
        <Texto
          tom="apoio"
          cor={altoContraste ? 'fracaContraste' : 'fraca'}
          numberOfLines={2}
          maxFontSizeMultiplier={1.2}
          className={larga ? 'text-[15px]' : 'text-xs leading-[15px]'}
        >
          Toque em um cartão para começar
        </Texto>
      </View>
    </View>
  );
}

function CartaoNaFrase({ cartao, medida }: { cartao: Cartao; medida: CartaoDaFrase }) {
  const altoContraste = useAltoContraste();
  const visualDiscreto = useVisualDiscreto();
  const personagem = useApp((estado) => estado.ajustes.personagem);
  const { fontScale } = useWindowDimensions();
  const { desenho, palavra } = conteudoDoCartao(medida, cartao.rotulo, fontScale);

  return (
    <View
      className={`flex-1 items-center justify-center ${
        medida.palavra === 'ao-lado' ? 'flex-row gap-[3px]' : ''
      }`}
    >
      {/* Quadrado, porque a foto ocupa a largura toda e seria cortada
          no cartão mais largo que alto. */}
      <View style={{ width: desenho, height: desenho }}>
        <Ilustracao
          arte={cartao.arte}
          conceito={conceitoDoDesenho(cartao)}
          categoria={cartao.categoria}
          rotulo={cartao.rotulo}
          comCirculo={false}
          personagem={personagem}
        />
      </View>
      {palavra ? (
        <Texto
          tom="rotulo"
          numberOfLines={palavra.linhas}
          allowFontScaling={false}
          style={{
            width: palavra.largura,
            fontSize: palavra.letra.tamanho,
            lineHeight: palavra.letra.entrelinha,
            color: altoContraste
              ? contraste.tinta
              : visualDiscreto
                ? superficie.tinta
                : estiloDaCategoria(cartao.categoria).escura,
          }}
        >
          {cartao.rotulo}
        </Texto>
      ) : null}
    </View>
  );
}

function TiraDeFraseBase({
  aoFalarFrase,
  aoLimparFrase,
  aoOuvirAvulso,
  larga,
}: TiraDeFraseProps) {
  const cartoes = useFrase((estado) => estado.cartoes);
  const limite = useFrase((estado) => estado.limite);
  const apagarUltimo = useFrase((estado) => estado.apagarUltimo);
  const semMovimento = useMovimentoReduzido();
  const altoContraste = useAltoContraste();
  const visualDiscreto = useVisualDiscreto();
  const avisosDeCheia = useFrase((estado) => estado.avisosDeCheia);
  const [avisosVistos, setAvisosVistos] = useState(avisosDeCheia);
  const [larguraLivre, setLarguraLivre] = useState(0);
  const [larguraDaFaixa, setLarguraDaFaixa] = useState(0);
  const foraDaFrase = useFrase((estado) => estado.foraDaFrase);
  const vozAoTocar = useApp((estado) => estado.ajustes.vozAoTocar);

  const vazia = cartoes.length === 0;
  const medida = cartaoDaFrase(limite, larguraLivre);
  // Com a voz ligada, o cartão que não coube já falou no toque.
  const avulso = vozAoTocar ? null : foraDaFrase;
  const comVaga = !vozAoTocar && (larga || cabeAVagaDoAvulso(limite, larguraDaFaixa));
  const avisandoCheia = avisosDeCheia !== avisosVistos && cartoes.length >= limite;

  useEffect(() => {
    if (avisosDeCheia === avisosVistos) return;
    // Quem usa leitor de tela não vê a borda. Sem leitor ligado, nada soa.
    const rotulo = useFrase.getState().foraDaFrase?.rotulo;
    AccessibilityInfo.announceForAccessibility(
      rotulo ? `A frase está cheia. Botão novo: ouvir só ${rotulo}` : 'A frase está cheia',
    );
    const relogio = setTimeout(() => setAvisosVistos(avisosDeCheia), SINAL_DE_CHEIA_MS);
    return () => clearTimeout(relogio);
  }, [avisosDeCheia, avisosVistos]);

  const corDoIcone = (altoContraste ? contraste : superficie).tinta;
  const corDoOuvir = !vazia
    ? acao.sobreForte
    : altoContraste
      ? acao.contraste
      : acao.forte;
  const coresDaFaixa = avisandoCheia
    ? `${altoContraste ? 'border-acao-contraste' : 'border-acao'} bg-acao-suave`
    : altoContraste
      ? 'border-linha-contraste bg-card'
      : 'border-linha bg-card';

  return (
    <View
      className={`flex-row items-center border-2 ${coresDaFaixa}`}
      onLayout={(evento) => setLarguraDaFaixa(evento.nativeEvent.layout.width)}
      style={{
        height: ALTURA_DA_FAIXA,
        borderRadius: visualDiscreto ? discreto.raioDaFaixa : raio.painel,
        gap: ESPACO_DOS_BOTOES,
        paddingHorizontal: RESPIRO_DA_FAIXA,
        marginHorizontal: MARGEM_DA_FAIXA,
        // Desce 2 dp sobre o respiro da grade, para não encostar no alto da tela quando
        // não há topo. A soma é zero: os cartões não perdem altura.
        marginTop: 2,
        marginBottom: -2,
      }}
    >
      <Controle rotulo="Limpar a frase inteira" onPress={aoLimparFrase} desabilitado={vazia}>
        <Icone nome="lixeira" tamanho={26} cor={corDoIcone} />
      </Controle>

      <View
        className="flex-1 justify-center self-stretch"
        onLayout={(evento) => setLarguraLivre(evento.nativeEvent.layout.width)}
      >
        {vazia ? (
          <FaixaVazia larga={larga} comIcone={larguraLivre >= LARGURA_PARA_O_ICONE} />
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
                  overflow: 'hidden',
                  backgroundColor: visualDiscreto
                    ? superficie.cartao
                    : estiloDaCategoria(cartao.categoria).suave,
                  borderRadius: medida.palavra === 'nenhuma' ? raio.campo - 5 : raio.campo,
                  borderWidth: borda.controle,
                  borderColor: coresDaCategoria(cartao.categoria, altoContraste).forte,
                }}
              >
                <CartaoNaFrase cartao={cartao} medida={medida} />
              </Animated.View>
            ))}
          </Pressable>
        )}
      </View>

      {comVaga ? (
        <View className="w-toque">
          {avulso ? (
            <BotaoAvulso cartao={avulso} onPress={aoOuvirAvulso} tamanho="w-toque" />
          ) : null}
        </View>
      ) : null}

      <Controle
        rotulo="Apagar o último cartão"
        onPress={apagarUltimo}
        aceso={avisandoCheia}
        desabilitado={vazia}
      >
        <Icone nome="apagar" tamanho={26} cor={corDoIcone} />
      </Controle>
      {/* Sem a vaga, o avulso fica no lugar de Ouvir: a frase inteira ainda fala ao ser
          tocada, e o lugar da lixeira ou de apagar poria um erro no caminho. */}
      {avulso && !comVaga ? (
        <BotaoAvulso cartao={avulso} onPress={aoOuvirAvulso} tamanho="w-toque-confortavel" />
      ) : (
        <Controle
          rotulo="Falar a frase inteira"
          onPress={aoFalarFrase}
          tamanho={larga ? 'px-5' : 'w-toque-confortavel'}
          principal
          desabilitado={vazia}
        >
          <Icone nome="som" tamanho={28} cor={corDoOuvir} />
          {larga ? (
            <Texto
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              className="text-xl font-extrabold"
              style={{ color: corDoOuvir }}
            >
              Ouvir
            </Texto>
          ) : null}
        </Controle>
      )}
    </View>
  );
}

export const TiraDeFrase = memo(TiraDeFraseBase);
