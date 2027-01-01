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

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotaoAcao, Icone, Texto } from '@/design-system/components';
import { duracao, superficie } from '@/design-system/tokens';
import { conferirPin, sincronizarEstadoDoPin } from '@/data/repositorios/ajustes.repo';
import { useArranjoDaTela } from '@/features/prancha/useArranjoDaTela';
import { useApp } from '@/stores/app.store';

const TAMANHO_DO_PIN = 4;
/** A tecla que apaga o último dígito. */
const APAGAR = 'apagar';

/** Do tamanho do conteúdo, e só rola quando ele não cabe. */
const ROLA_SE_FALTAR = { flexGrow: 0, flexShrink: 1 } as const;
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

  const teclas = useMemo(() => ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', APAGAR], []);

  if (!aberta) return null;

  const pergunta = pinDefinido ? (
    <>
      <Texto tom="titulo" centralizado>
        Modo cuidador
      </Texto>
      <Texto tom="apoio" centralizado className="mt-2">
        Digite o PIN de 4 dígitos.
      </Texto>

      <View className={`flex-row justify-center gap-3 ${ladoALado ? 'my-4' : 'my-6'}`}>
        {Array.from({ length: TAMANHO_DO_PIN }, (_, i) => (
          <View
            key={i}
            className={`h-4 w-4 rounded-full ${
              i < digitado.length ? (erro ? 'bg-perigo' : 'bg-acao') : 'bg-linha'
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
      <Texto tom="titulo" centralizado>
        Só um instante
      </Texto>
      <Texto tom="corpo" centralizado className="mt-3">
        Para continuar, toque no número {desafio.alvo}.
      </Texto>
    </>
  );

  const resposta = pinDefinido ? (
    <View className="flex-row flex-wrap justify-center gap-2">
      {teclas.map((tecla, indice) =>
        tecla === '' ? (
          <View key={`vazio-${indice}`} className={`w-[30%] ${ladoALado ? 'h-12' : 'h-16'}`} />
        ) : (
          <Pressable
            key={tecla}
            onPress={() =>
              tecla === APAGAR ? setDigitado((atual) => atual.slice(0, -1)) : digitar(tecla)
            }
            accessibilityRole="button"
            accessibilityLabel={tecla === APAGAR ? 'Apagar' : tecla}
            className={`w-[30%] items-center justify-center rounded-controle border-2 border-linha bg-card active:bg-muted ${
              ladoALado ? 'h-12' : 'h-16'
            }`}
          >
            {tecla === APAGAR ? (
              <Icone nome="apagar" tamanho={28} />
            ) : (
              <Texto className="text-2xl font-bold">{tecla}</Texto>
            )}
          </Pressable>
        ),
      )}
    </View>
  ) : (
    <View className="my-6 flex-row justify-center gap-3">
      {desafio.opcoes.map((numero) => (
        <Pressable
          key={numero}
          onPress={() => void responder(numero)}
          accessibilityRole="button"
          accessibilityLabel={String(numero)}
          className="h-16 w-16 items-center justify-center rounded-controle border-2 border-linha bg-card active:bg-muted"
        >
          <Texto className="text-2xl font-extrabold">{numero}</Texto>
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
