/**
 * Uso por cartão — RF20.
 *
 * Mostra em que dias cada palavra apareceu, desde o início, na ordem das pranchas.
 * É registro, não resultado: sem contagem e sem ordem por uso, porque uma lista do
 * mais tocado para o menos vira nota para a criança (PRD v7 §8.2). As contagens
 * saem no CSV, e a tela diz onde.
 */

import { useState } from 'react';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import {
  BotaoAcao,
  EstadoVazio,
  LinhaDeLista,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import type { PalavraNoRegistro } from '@/domain/tipos';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { useResumos } from '@/features/cuidador/useResumos';
import { paraDataBR } from '@/lib/datas';

/** A linha mostra o dia mais recente e abre a lista inteira só quando o adulto pede. */
function LinhaDaPalavra({
  palavra: { rotulo, dias },
  primeira,
}: {
  palavra: PalavraNoRegistro;
  primeira: boolean;
}) {
  const [aberta, setAberta] = useState(false);
  const ultimo = dias[0];
  const temMais = dias.length > 1;

  return (
    <View>
      <LinhaDeLista
        primeira={primeira}
        titulo={rotulo}
        apoio={ultimo ? `Último dia: ${paraDataBR(ultimo)}` : undefined}
        onPress={temMais ? () => setAberta((atual) => !atual) : undefined}
        aberta={temMais ? aberta : undefined}
        fim={temMais ? <Texto tom="apoio">{aberta ? 'Fechar' : 'Ver dias'}</Texto> : undefined}
      />
      {aberta ? (
        <Texto tom="apoio" className="px-4 pb-3">
          {dias.map(paraDataBR).join(', ')}
        </Texto>
      ) : null}
    </View>
  );
}

export default function TelaDeUso() {
  const router = useRouter();
  const { registro } = useResumos();

  return (
    <Pagina>
      <Secao
        titulo="Desde o início"
        descricao="Os dias em que cada palavra apareceu, na ordem das pranchas."
      >
        {registro.length === 0 ? (
          <EstadoVazio
            titulo="O registro está em branco"
            descricao="As palavras usadas aparecem aqui, com os dias."
          />
        ) : (
          <Superficie preenchimento="nenhum" className="overflow-hidden">
            {registro.map((palavra, indice) => (
              <LinhaDaPalavra key={palavra.conceito} palavra={palavra} primeira={indice === 0} />
            ))}
          </Superficie>
        )}
      </Secao>

      <Secao
        titulo="Histórico completo"
        descricao="A quantidade de toques por dia fica no arquivo CSV, na tela Registro."
      >
        <BotaoAcao
          intencao="contorno"
          largura="cheia"
          onPress={() => router.push('/cuidador/registro')}
        >
          Ir para Registro
        </BotaoAcao>
      </Secao>
    </Pagina>
  );
}
