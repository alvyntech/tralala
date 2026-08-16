/**
 * O toque no cartão — o caminho mais crítico do app inteiro.
 *
 * Ordem obrigatória, e o motivo de cada passo:
 * 1. debounce de 300 ms no MESMO cartão (§8) — criança pequena toca repetido;
 * 2. falar imediatamente — a meta é começar a voz em menos de 150 ms;
 * 3. registrar o uso — escrita síncrona no SQLite, depois da voz;
 * 4. acrescentar à tira de frase.
 *
 * Trocar 2 e 3 de lugar coloca uma escrita em disco entre o dedo e o som.
 */

import { useCallback, useRef } from 'react';
import * as Haptics from 'expo-haptics';

import { toque as tokensDeToque } from '@/design-system/tokens';
import type { Cartao } from '@/domain/tipos';
import { falar, reproduzirGravacao } from '@/features/fala/servico-de-fala';
import { useApp } from '@/stores/app.store';
import { useFrase } from '@/stores/frase.store';

export interface ResultadoDoToque {
  readonly aoTocarCartao: (cartao: Cartao, liberado: boolean) => void;
  readonly falarSomente: (cartao: Cartao) => void;
}

export function useToqueNoCartao(): ResultadoDoToque {
  const ultimoToque = useRef<{ id: string; instante: number }>({ id: '', instante: 0 });

  const falarCartao = useCallback((cartao: Cartao) => {
    const { velocidadeVoz, tomVoz } = useApp.getState().ajustes;

    if (cartao.voz.tipo === 'gravada') {
      reproduzirGravacao(cartao.voz.uri);
      return;
    }
    falar(cartao.rotulo, { velocidade: velocidadeVoz, tom: tomVoz });
  }, []);

  const aoTocarCartao = useCallback(
    (cartao: Cartao, liberado: boolean) => {
      const agora = Date.now();
      const { id, instante } = ultimoToque.current;

      // Debounce por cartão, não global: tocar dois cartões diferentes em
      // sequência rápida é uso legítimo, é assim que se monta uma frase.
      if (id === cartao.id && agora - instante < tokensDeToque.debounceMs) return;
      ultimoToque.current = { id: cartao.id, instante: agora };

      if (!liberado) {
        // Cartão do plano completo: nenhuma tela de venda no modo criança
        // (MO7). Um toque seco confirma que o dedo acertou, e nada mais.
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return;
      }

      falarCartao(cartao);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      useApp.getState().contabilizarToque(cartao.conceito);

      const { cartoes, limite, acrescentar } = useFrase.getState();
      if (cartoes.length < limite) acrescentar(cartao);
    },
    [falarCartao],
  );

  return { aoTocarCartao, falarSomente: falarCartao };
}

/** Fala a frase inteira e conta como frase montada (RF21). */
export function falarFraseInteira(): void {
  const { cartoes } = useFrase.getState();
  if (cartoes.length === 0) return;

  const { velocidadeVoz, tomVoz } = useApp.getState().ajustes;
  falar(cartoes.map((cartao) => cartao.rotulo).join(' '), {
    velocidade: velocidadeVoz,
    tom: tomVoz,
  });

  // Uma frase de um cartão só é o mesmo que tocar o cartão — não conta.
  if (cartoes.length > 1) useApp.getState().contabilizarFrase();
}
