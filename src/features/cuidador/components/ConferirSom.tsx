/**
 * A orientação para quando a criança toca e nada sai (PRD v7, RF02).
 *
 * O app sabe quando nenhuma voz tocou, mas não consegue ler o volume nem ver para
 * onde o som está indo. Por isso o teste está sempre à mão, com ou sem aviso, e
 * depois dele a tela pergunta se o adulto ouviu, em vez de afirmar que deu certo.
 */

import { useState } from 'react';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { BotaoAcao, Secao, Superficie, Texto } from '@/design-system/components';
import { eOCartaoMudo, soTemAVozDoAparelho, type CartaoFalado } from '@/domain/voz';
import { falarFrase } from '@/features/fala/servico-de-fala';
import { CARTAO_DE_TESTE, cartoesDoTeste } from '@/features/fala/teste-de-som';
import { useApp } from '@/stores/app.store';
import { useSom } from '@/stores/som.store';

const PASSOS = [
  'Aumente o volume com o app aberto.',
  'Desligue o fone e o Bluetooth. O som pode estar saindo por lá.',
  'Tire o aparelho do modo silencioso.',
  'Nas configurações do aparelho, veja se há uma voz em português instalada. Se instalar uma, feche e abra o app.',
];

function PassosDoSom() {
  return (
    <View className="mt-2 gap-1.5">
      {PASSOS.map((passo, indice) => (
        <Texto key={passo} tom="apoio">
          {`${indice + 1}. ${passo}`}
        </Texto>
      ))}
    </View>
  );
}

function testar(mudo: CartaoFalado | null): void {
  const { velocidadeVoz, tomVoz } = useApp.getState().ajustes;
  falarFrase(cartoesDoTeste(mudo), { velocidade: velocidadeVoz, tom: tomVoz });
}

function PerguntaSeOuviu({ aoOuvir }: { aoOuvir: () => void }) {
  return (
    <Superficie destaque="resumo">
      <Texto tom="corpo" className="font-bold">
        Você ouviu o som?
      </Texto>
      <Texto tom="apoio" className="mt-1">
        Se não ouviu, confira:
      </Texto>
      <PassosDoSom />
      <View className="mt-3 flex-row flex-wrap gap-2">
        <BotaoAcao intencao="principal" onPress={aoOuvir}>
          Ouvi
        </BotaoAcao>
        <BotaoAcao onPress={() => testar(null)}>Testar de novo</BotaoAcao>
      </View>
    </Superficie>
  );
}

/** No alto do painel, só quando um cartão ficou mudo. */
export function AvisoDeCartaoMudo() {
  const router = useRouter();
  const mudo = useSom((estado) => estado.cartaoMudo);
  const semVozEmPortugues = useSom((estado) => estado.semVozEmPortugues);
  const dispensar = useSom((estado) => estado.dispensarCartaoMudo);
  const pranchas = useApp((estado) => estado.pranchas);
  const [testou, setTestou] = useState(false);

  // O aviso some quando o app toca o som, mas com o volume no zero o adulto não
  // ouviu nada. Sem a pergunta, ele ficaria sem os passos na hora em que precisa.
  if (!mudo) {
    return testou ? <PerguntaSeOuviu aoOuvir={() => setTestou(false)} /> : null;
  }

  // Como o cartão está agora: o adulto pode ter gravado a voz depois da falha.
  const salvo = pranchas
    .flatMap((prancha) => prancha.cartoes)
    .find((cartao) => eOCartaoMudo(mudo, cartao));
  const cartao = salvo ?? mudo;
  const dependeDoAparelho = soTemAVozDoAparelho(cartao);

  return (
    <Superficie destaque="atencao">
      <Texto tom="corpo" className="font-bold">
        {`O cartão “${cartao.rotulo}” não falou`}
      </Texto>
      {dependeDoAparelho ? (
        <Texto tom="apoio" className="mt-1">
          {semVozEmPortugues
            ? 'Ele depende da voz do aparelho, e não achamos voz em português aqui. Gravar a sua voz resolve.'
            : 'Ele depende da voz do aparelho. Se você gravar a sua, ele não precisa mais dela.'}
        </Texto>
      ) : null}

      <Texto tom="corpo" className="mt-3 font-bold">
        O que conferir
      </Texto>
      <PassosDoSom />
      {dependeDoAparelho ? (
        <Texto tom="apoio" className="mt-3">
          {`O teste toca “${CARTAO_DE_TESTE.rotulo}” e depois este cartão. Se só o primeiro sair, falta a voz do aparelho.`}
        </Texto>
      ) : null}

      <View className="mt-3 flex-row flex-wrap gap-2">
        <BotaoAcao
          intencao="principal"
          onPress={() => {
            setTestou(true);
            testar(cartao);
          }}
        >
          Testar o som
        </BotaoAcao>
        {salvo && dependeDoAparelho ? (
          <BotaoAcao
            onPress={() =>
              router.push({ pathname: '/cuidador/cartao', params: { id: salvo.id } })
            }
          >
            Gravar a voz do cartão
          </BotaoAcao>
        ) : null}
        <BotaoAcao
          intencao="fantasma"
          onPress={() => {
            setTestou(false);
            dispensar();
          }}
        >
          Dispensar aviso
        </BotaoAcao>
      </View>
    </Superficie>
  );
}

/**
 * Sempre no painel. Com um cartão mudo, o aviso do alto já traz o teste. A exceção
 * é o teste feito aqui: os passos não podem sumir da frente do adulto se ele falhar.
 */
export function TesteDeSom() {
  const temAviso = useSom((estado) => estado.cartaoMudo !== null);
  const vozAoTocar = useApp((estado) => estado.ajustes.vozAoTocar);
  const [testou, setTestou] = useState(false);

  if (temAviso && !testou) return null;

  return (
    <Secao
      titulo="Som"
      descricao={
        vozAoTocar
          ? 'O app não consegue ver o volume do aparelho. Se a criança tocar e nada sair, teste aqui.'
          : 'A voz ao tocar está desligada nos ajustes: o cartão só fala pela frase. Para testar o volume, toque aqui.'
      }
    >
      {testou ? (
        <PerguntaSeOuviu aoOuvir={() => setTestou(false)} />
      ) : (
        <BotaoAcao
          onPress={() => {
            setTestou(true);
            testar(null);
          }}
        >
          Testar o som
        </BotaoAcao>
      )}
    </Secao>
  );
}
