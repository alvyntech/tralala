/**
 * Primeiros passos: como usar a prancha com a criança, em três telas.
 *
 * Só para o adulto, e só quando ele procura. O app continua abrindo direto na prancha.
 * O exemplo usa a voz da prancha, mas não conta como uso nem entra na frase: o
 * registro é da criança.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { BotaoAcao, Texto } from '@/design-system/components';
import { primeirosPassos } from '@/domain/primeiros-passos';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { falarFrase, pararFala } from '@/features/fala/servico-de-fala';
import { CartaoDeFala } from '@/features/prancha/components/CartaoDeFala';
import { useGradeAtual } from '@/features/prancha/useGradeAtual';
import { useApp } from '@/stores/app.store';

/** O lado do cartão de exemplo, em dp. Dois cabem lado a lado no celular pequeno. */
const LADO_DO_EXEMPLO = 140;

export default function TelaDoGuia() {
  const router = useRouter();
  const pranchas = useApp((estado) => estado.pranchas);
  const { tamanhoDaFrase, vozAoTocar, velocidadeVoz, tomVoz } = useApp(
    (estado) => estado.ajustes,
  );
  const { capacidade } = useGradeAtual();
  const [indice, setIndice] = useState(0);

  const passos = useMemo(
    () => primeirosPassos({ pranchas, capacidade, tamanhoDaFrase, vozAoTocar }),
    [pranchas, capacidade, tamanhoDaFrase, vozAoTocar],
  );
  const { titulo, texto, exemplo } = passos[indice]!;
  const ultimo = indice === passos.length - 1;

  // O exemplo de uma tela não pode continuar falando na outra.
  useEffect(() => pararFala, [indice]);

  const ouvir = useCallback(
    () => falarFrase(exemplo, { velocidade: velocidadeVoz, tom: tomVoz }),
    [exemplo, velocidadeVoz, tomVoz],
  );

  return (
    <Pagina>
      <View className="items-center gap-5">
        <Texto tom="apoio">{`${indice + 1} de ${passos.length} · Só para o adulto`}</Texto>

        <View className="flex-row justify-center gap-3">
          {exemplo.map((cartao) => (
            <View key={cartao.id} style={{ width: LADO_DO_EXEMPLO, height: LADO_DO_EXEMPLO }}>
              <CartaoDeFala
                cartao={cartao}
                aoTocar={ouvir}
                largura={LADO_DO_EXEMPLO}
                altura={LADO_DO_EXEMPLO}
              />
            </View>
          ))}
        </View>

        <View className="w-full max-w-lg gap-2">
          <Texto tom="titulo" centralizado accessibilityRole="header">
            {titulo}
          </Texto>
          <Texto tom="corpo" centralizado>
            {texto}
          </Texto>
        </View>

        <View className="w-full max-w-lg gap-2">
          <BotaoAcao icone="som" largura="cheia" onPress={ouvir}>
            Ouvir exemplo
          </BotaoAcao>
          <BotaoAcao
            intencao="principal"
            largura="cheia"
            onPress={() => (ultimo ? router.dismissTo('/') : setIndice(indice + 1))}
          >
            {ultimo ? 'Voltar à prancha' : 'Próximo'}
          </BotaoAcao>
          {indice > 0 ? (
            <BotaoAcao intencao="fantasma" largura="cheia" onPress={() => setIndice(indice - 1)}>
              Anterior
            </BotaoAcao>
          ) : null}
        </View>
      </View>
    </Pagina>
  );
}
