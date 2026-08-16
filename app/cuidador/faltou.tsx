/**
 * Palavra que faltou — RF22.
 *
 * Um campo, um botão, sem categoria e sem confirmação. Se der trabalho, o
 * cuidador não anota — e esta é a lista que define o vocabulário da próxima
 * versão.
 */

import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { View } from 'react-native';

import {
  BotaoAcao,
  Campo,
  EstadoVazio,
  LinhaDeLista,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import * as faltouRepo from '@/data/repositorios/faltou.repo';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { paraDataBR } from '@/lib/datas';
import type { PalavraQueFaltou } from '@/domain/tipos';
import { useApp } from '@/stores/app.store';

export default function TelaDePalavrasQueFaltaram() {
  const perfilId = useApp((estado) => estado.perfilId);
  const [texto, setTexto] = useState('');
  const [lista, setLista] = useState<PalavraQueFaltou[]>([]);

  const carregar = useCallback(() => {
    if (perfilId) setLista(faltouRepo.listarPalavrasQueFaltaram(perfilId));
  }, [perfilId]);

  useFocusEffect(carregar);

  const anotar = useCallback(() => {
    if (texto.trim().length === 0) return;
    faltouRepo.anotarPalavraQueFaltou(perfilId, texto);
    setTexto('');
    carregar();
  }, [texto, perfilId, carregar]);

  return (
    <Pagina>
      <Secao
        titulo="Anotar agora"
        descricao="Anote na hora, com a palavra que ela tentou pedir. É o dado que decide quais cartões entram na próxima versão."
      >
        <Campo
          rotulo="O que ela quis pedir?"
          valor={texto}
          aoMudar={setTexto}
          exemplo="chupeta, vovó, desenho…"
          aoEnviar={anotar}
        />
        <BotaoAcao
          intencao="principal"
          largura="cheia"
          className="mt-3"
          onPress={anotar}
          desabilitado={texto.trim().length === 0}
        >
          Anotar
        </BotaoAcao>
      </Secao>

      <Secao titulo={`Anotadas (${lista.length})`}>
        {lista.length === 0 ? (
          <EstadoVazio
            titulo="Nada anotado ainda"
            descricao="Na próxima vez que ela pedir algo que não tem cartão, anote aqui."
          />
        ) : (
          <Superficie preenchimento="nenhum" className="overflow-hidden">
            {lista.map((palavra, indice) => (
              <LinhaDeLista
                key={palavra.id}
                primeira={indice === 0}
                titulo={palavra.texto}
                apoio={paraDataBR(palavra.data)}
                fim={
                  <View>
                    <BotaoAcao
                      intencao="fantasma"
                      onPress={() => {
                        faltouRepo.apagarPalavraQueFaltou(palavra.id);
                        carregar();
                      }}
                      rotuloAcessivel={`Apagar ${palavra.texto}`}
                    >
                      Apagar
                    </BotaoAcao>
                  </View>
                }
              />
            ))}
          </Superficie>
        )}
      </Secao>

      <Texto tom="apoio">
        Estas anotações ficam no aparelho e entram no CSV do registro.
      </Texto>
    </Pagina>
  );
}
