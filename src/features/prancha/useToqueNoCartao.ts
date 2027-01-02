/**
 * O toque no cartão — o caminho mais crítico do app inteiro.
 *
 * Ordem obrigatória, e o motivo de cada passo:
 * 1. debounce de 300 ms no MESMO cartão (§8) — criança pequena toca repetido;
 * 2. falar imediatamente — a meta é começar a voz em menos de 150 ms;
 * 3. vibrar e acrescentar à tira de frase — com a voz ao tocar desligada, é por ela
 *    que a criança fala;
 * 4. registrar o uso — escrita síncrona no SQLite, por último e sem poder falhar
 *    para fora.
 *
 * Gravar antes de 2 coloca uma escrita em disco entre o dedo e o som. Gravar antes
 * de 3 deixa um aparelho sem espaço decidir se a criança consegue falar.
 *
 * Todo cartão fala sempre (PRD v7, RF05). Este caminho não consulta plano, data
 * de instalação nem histórico de uso — e não deve voltar a consultar.
 *
 * A única exceção é o adulto desligar a voz ao tocar, para uma criança que se
 * incomoda com o som (RF06). O resto do toque acontece igual, e o cartão continua
 * falando pela frase, quando ela quiser. Se a frase está cheia, a faixa oferece ouvir só
 * o cartão que não coube: nenhum toque fica sem caminho até a fala.
 */

import { useState } from 'react';
import * as Haptics from 'expo-haptics';

import { toque as tokensDeToque } from '@/design-system/tokens';
import type { Cartao } from '@/domain/tipos';
import { falarCartao, falarFrase, pararFala } from '@/features/fala/servico-de-fala';
import { useApp } from '@/stores/app.store';
import { useFrase } from '@/stores/frase.store';

export interface ResultadoDoToque {
  readonly aoTocarCartao: (cartao: Cartao) => void;
  readonly falarSomente: (cartao: Cartao) => void;
}

/**
 * O registro só informa o adulto. Com o aparelho cheio, ou depois de uma restauração
 * que pede para reabrir o app, a escrita falha, e perder essa contagem é melhor do
 * que perder o toque. O erro não vai para a tela: a criança não tem o que fazer com
 * ele, e ela já foi atendida.
 */
function registrarSemAtrapalhar(registrar: () => void): void {
  try {
    registrar();
  } catch {
    // Ver acima: a contagem deste toque se perde, de propósito.
  }
}

function falarSomente(cartao: Cartao): void {
  const { velocidadeVoz, tomVoz } = useApp.getState().ajustes;

  // Gravação cujo arquivo sumiu já chega aqui como cartão sem gravação: a
  // conferência é ao carregar a prancha, não no toque.
  falarCartao(cartao, { velocidade: velocidadeVoz, tom: tomVoz });
}

/**
 * Cria o tratador de toque, com a memória do debounce dentro dele. Fica fora do
 * hook para a ordem falar → registrar ser testável sem montar componente.
 */
export function criarToqueNoCartao(): (cartao: Cartao) => void {
  let ultimoToque = { id: '', instante: 0 };

  return (cartao) => {
    const agora = Date.now();
    const { id, instante } = ultimoToque;

    // Debounce por cartão, não global: tocar dois cartões diferentes em
    // sequência rápida é uso legítimo, é assim que se monta uma frase.
    if (id === cartao.id && agora - instante < tokensDeToque.debounceMs) return;
    ultimoToque = { id: cartao.id, instante: agora };

    const { vozAoTocar } = useApp.getState().ajustes;
    if (vozAoTocar) falarSomente(cartao);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const { cartoes, limite, acrescentar, avisarCheia } = useFrase.getState();
    if (cartoes.length < limite) acrescentar(cartao);
    // Sem voz e sem lugar na frase, o toque pareceria não ter funcionado.
    else if (!vozAoTocar) avisarCheia(cartao);

    registrarSemAtrapalhar(() => useApp.getState().contabilizarToque(cartao.conceito));
  };
}

export function useToqueNoCartao(): ResultadoDoToque {
  // Um tratador por montagem: a identidade estável mantém o `memo` dos cartões.
  const [aoTocarCartao] = useState(criarToqueNoCartao);

  return { aoTocarCartao, falarSomente };
}

/**
 * Fala a frase inteira e conta como frase montada (RF21). Como no toque, a voz
 * começa antes de gravar.
 */
export function falarFraseInteira(): void {
  const { cartoes } = useFrase.getState();
  if (cartoes.length === 0) return;

  const { velocidadeVoz, tomVoz } = useApp.getState().ajustes;
  falarFrase(cartoes, { velocidade: velocidadeVoz, tom: tomVoz });

  // Uma frase de um cartão só é o mesmo que tocar o cartão — não conta.
  if (cartoes.length > 1) {
    registrarSemAtrapalhar(() => useApp.getState().contabilizarFrase());
  }
}

/** Fala só o cartão que não coube na frase. O toque nele já contou o uso. */
export function ouvirForaDaFrase(): void {
  const { foraDaFrase } = useFrase.getState();
  if (foraDaFrase) falarSomente(foraDaFrase);
}

/** Limpa a tira e cala a frase: o que saiu da tela não pode continuar falando. */
export function limparFrase(): void {
  pararFala();
  useFrase.getState().limpar();
}
