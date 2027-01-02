/**
 * Resumos do dia e dos últimos 7 dias — RF21.
 *
 * O botão "copiar" existe para um caso concreto: mandar o resumo para a
 * fonoaudióloga no WhatsApp. Por isso o que vai para a área de transferência é
 * a FRASE, não a tabela.
 *
 * A tela diz quais palavras apareceram e em que dia. Não conta toques nem compara
 * um dia com o outro (PRD v7 §8.2).
 */

import { useState } from 'react';
import { View } from 'react-native';
import * as Clipboard from 'expo-clipboard';

import {
  BotaoAcao,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { useResumos } from '@/features/cuidador/useResumos';
import { hoje, paraDiaMes } from '@/lib/datas';

function BotaoCopiar({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);

  return (
    <BotaoAcao
      intencao="contorno"
      largura="cheia"
      onPress={async () => {
        await Clipboard.setStringAsync(texto);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 1600);
      }}
    >
      {copiado ? 'Copiado' : 'Copiar este resumo'}
    </BotaoAcao>
  );
}

function BlocoDeResumo({ texto }: { texto: string }) {
  return (
    <>
      <Superficie destaque="resumo">
        <Texto tom="corpo">{texto}</Texto>
      </Superficie>
      <View className="mt-3">
        <BotaoCopiar texto={texto} />
      </View>
    </>
  );
}

export default function TelaDeResumos() {
  const resumos = useResumos();
  const diaAtual = hoje();

  return (
    <Pagina>
      <Secao titulo="Hoje">
        <BlocoDeResumo texto={resumos.hoje} />
      </Secao>

      <Secao titulo="Últimos 7 dias">
        <BlocoDeResumo texto={resumos.semana} />
      </Secao>

      {resumos.porDia.length > 0 ? (
        <Secao titulo="Palavras de cada dia">
          <Superficie className="gap-3">
            {resumos.porDia.map(({ data, rotulos }) => (
              <View key={data}>
                <Texto tom="corpo" className="font-extrabold">
                  {data === diaAtual ? 'Hoje' : paraDiaMes(data)}
                </Texto>
                <Texto tom="apoio">{rotulos.join(', ')}</Texto>
              </View>
            ))}
          </Superficie>
        </Secao>
      ) : null}
    </Pagina>
  );
}
