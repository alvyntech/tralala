/**
 * A porta do modo cuidador — RF12 e RF13.
 *
 * A Kids Category da Apple e a Families Policy do Google exigem barreira
 * parental antes de qualquer tela de compra. O PRD vai além (MO7): no modo
 * criança não existe tela de venda nenhuma, nem atrás de aviso.
 *
 * Dois níveis, nesta ordem:
 * 1. PIN de 4 dígitos, se o cuidador tiver definido um;
 * 2. pergunta de número, se ainda não tiver.
 *
 * O nível 2 não é segurança — é fricção suficiente para uma criança de 3 anos
 * que não lê. Quem quiser segurança de verdade define o PIN, e a tela avisa.
 *
 * O cadeado está ao alcance da criança, e o painel cobre os cartões. Por isso o Voltar
 * fica fora da rolagem e nunca sai da tela: com o celular deitado, as teclas vão para
 * o lado, e com a letra ampliada quem rola é o resto do painel.
 */

import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotaoAcao, Icone, Texto } from '@/design-system/components';
import { acao, duracao, superficie } from '@/design-system/tokens';
import { conferirPin, sincronizarEstadoDoPin } from '@/data/repositorios/ajustes.repo';
import { useArranjoDaTela } from '@/features/prancha/useArranjoDaTela';
import { useApp } from '@/stores/app.store';
import { APAGAR, TECLAS, TeclaDoPin } from './components/TeclaDoPin';

const TAMANHO_DO_PIN = 4;

/** Do tamanho do conteúdo, e só rola quando ele não cabe. */
const ROLA_SE_FALTAR = { flexGrow: 0, flexShrink: 1 } as const;
/** Até onde crescem o título e os números, que já são grandes: as teclas têm de aparecer. */
const MAIOR_ESCALA = 1.5;
/** O respiro entre o painel e a borda da tela. */
const RESPIRO = 24;

/** Sorteia o alvo e duas iscas, todos entre 3 e 9 (evita 1 e 2, óbvios demais). */
function sortearDesafio(): { alvo: number; opcoes: number[] } {
  const numero = () => 3 + Math.floor(Math.random() * 7);
  const alvo = numero();
  const opcoes = new Set([alvo]);
  while (opcoes.size < 3) opcoes.add(numero());
  return { alvo, opcoes: [...opcoes].sort(() => Math.random() - 0.5) };
}

export interface BarreiraParentalProps {
  readonly aberta: boolean;
  readonly aoLiberar: () => void;
  readonly aoFechar: () => void;
}

export function BarreiraParental({ aberta, aoLiberar, aoFechar }: BarreiraParentalProps) {
  const pinDefinido = useApp((estado) => estado.ajustes.pinDefinido);
  const ladoALado = useArranjoDaTela() === 'com-coluna';
  const bordas = useSafeAreaInsets();
  // Com a letra muito ampliada, o lugar do cadeado é das teclas.
  const comCadeado = useWindowDimensions().fontScale <= MAIOR_ESCALA;
  const [desafio, setDesafio] = useState(sortearDesafio);
  const [digitado, setDigitado] = useState('');
  const [erro, setErro] = useState(false);

  useEffect(() => {
    if (aberta) {
      setDesafio(sortearDesafio());
      setDigitado('');
      setErro(false);
    }
  }, [aberta]);

  const verificarPin = useCallback(
    async (pin: string) => {
      if (await conferirPin(pin)) {
        aoLiberar();
        return;
      }
      setErro(true);
      setDigitado('');
    },
    [aoLiberar],
  );

  // Logo na abertura, o aparelho pode ainda não ter dito que existe um PIN, e um link
  // traz a barreira direto para a tela. Confere de novo antes de abrir: a pergunta de
  // número não pode valer no lugar do PIN.
  const responder = useCallback(
    async (numero: number) => {
      if (numero !== desafio.alvo) {
        setDesafio(sortearDesafio());
        return;
      }
      if (await sincronizarEstadoDoPin().catch(() => false)) {
        useApp.getState().recarregarAjustes();
        return;
      }
      aoLiberar();
    },
    [desafio.alvo, aoLiberar],
  );

  const digitar = useCallback(
    (numero: string) => {
      setErro(false);
      const proximo = (digitado + numero).slice(0, TAMANHO_DO_PIN);
      setDigitado(proximo);
      if (proximo.length === TAMANHO_DO_PIN) void verificarPin(proximo);
    },
    [digitado, verificarPin],
  );

  if (!aberta) return null;

  const cadeado = comCadeado ? (
    <View
      className={`items-center justify-center self-center bg-acao-suave ${
        ladoALado ? 'mb-2 h-12 w-12 rounded-campo' : 'mb-4 h-16 w-16 rounded-cartao'
      }`}
    >
      <Icone nome="cadeado" tamanho={ladoALado ? 24 : 30} cor={acao.forte} />
    </View>
  ) : null;

  const pergunta = pinDefinido ? (
    <>
      {cadeado}
      <Texto tom="titulo" centralizado maxFontSizeMultiplier={MAIOR_ESCALA}>
        Modo cuidador
      </Texto>
      <Texto tom="apoio" centralizado className="mt-2">
        Digite o PIN de 4 dígitos.
      </Texto>

      <View className={`flex-row justify-center gap-3 ${ladoALado ? 'my-4' : 'my-6'}`}>
        {Array.from({ length: TAMANHO_DO_PIN }, (_, i) => (
          <View
            key={i}
            className={`h-5 w-5 rounded-full border-2 ${
              i < digitado.length ? 'border-acao bg-acao' : 'border-tinta-tenue'
            }`}
          />
        ))}
      </View>

      {erro ? (
        <Texto tom="apoio" cor="perigo" centralizado className="mb-3">
          PIN incorreto. Tente de novo.
        </Texto>
      ) : null}
    </>
  ) : (
    <>
      {cadeado}
      <Texto tom="titulo" centralizado maxFontSizeMultiplier={MAIOR_ESCALA}>
        Só um instante
      </Texto>
      <Texto tom="corpo" centralizado className="mt-3">
        Para continuar, toque no número {desafio.alvo}.
      </Texto>
    </>
  );

  const resposta = pinDefinido ? (
    <View className="flex-row flex-wrap justify-center gap-2">
      {TECLAS.map((tecla, indice) =>
        tecla === '' ? (
          <View key={`vazio-${indice}`} className="w-[30%]" />
        ) : (
          <TeclaDoPin
            key={tecla}
            tecla={tecla}
            baixa={ladoALado}
            onPress={() =>
              tecla === APAGAR ? setDigitado((atual) => atual.slice(0, -1)) : digitar(tecla)
            }
          />
        ),
      )}
    </View>
  ) : (
    <View className="my-6 flex-row flex-wrap justify-center gap-3">
      {desafio.opcoes.map((numero) => (
        <Pressable
          key={numero}
          onPress={() => void responder(numero)}
          accessibilityRole="button"
          accessibilityLabel={String(numero)}
          className="min-h-[72px] min-w-[72px] items-center justify-center rounded-controle border-2 border-linha bg-papel px-3 active:bg-acao-suave"
        >
          <Texto maxFontSizeMultiplier={MAIOR_ESCALA} className="text-3xl font-black">
            {numero}
          </Texto>
        </Pressable>
      ))}
    </View>
  );

  const voltar = (
    <BotaoAcao intencao="fantasma" largura="cheia" onPress={aoFechar}>
      Voltar
    </BotaoAcao>
  );

  return (
    <Animated.View
      entering={FadeIn.duration(duracao.transicao)}
      // Componente animado recebe só `style` — ver CartaoDeFala.
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        alignItems: 'center',
        justifyContent: 'center',
        // Igual dos dois lados, para o painel continuar no meio da tela.
        paddingVertical: Math.max(bordas.top, bordas.bottom, 8),
        paddingHorizontal: Math.max(bordas.left, bordas.right, RESPIRO),
        backgroundColor: superficie.veu,
      }}
    >
      {/* `shrink`: sem ele, o painel mais alto que a tela sairia por cima e por baixo. */}
      {ladoALado ? (
        <View className="w-full max-w-2xl shrink flex-row gap-4 rounded-painel bg-card p-4">
          <View className="flex-1 justify-between">
            <ScrollView style={ROLA_SE_FALTAR}>{pergunta}</ScrollView>
            {voltar}
          </View>
          <ScrollView className="flex-1">{resposta}</ScrollView>
        </View>
      ) : (
        <View className="w-full max-w-sm shrink rounded-painel bg-card p-6">
          <ScrollView style={ROLA_SE_FALTAR}>
            {pergunta}
            {resposta}
          </ScrollView>
          {voltar}
        </View>
      )}
    </Animated.View>
  );
}
