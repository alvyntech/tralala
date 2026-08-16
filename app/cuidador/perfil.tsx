/**
 * Perfil da criança — RF15 e múltiplos perfis (MO4).
 *
 * O nome não é enfeite: ele entra nos resumos. "Pediu água 40 vezes" vira
 * "O Bento pediu água 40 vezes", e é assim que o cuidador manda para a
 * fonoaudióloga.
 *
 * Cada perfil tem o próprio registro de uso, o próprio conjunto de cartões e o
 * próprio vocabulário conquistado. Apagar um leva tudo isso junto.
 */

import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';

import {
  BotaoAcao,
  Campo,
  Etiqueta,
  LinhaDeLista,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import * as perfilRepo from '@/data/repositorios/perfil.repo';
import { criarPerfilComCatalogo } from '@/data/seed';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { useApp } from '@/stores/app.store';

export default function TelaDePerfil() {
  const perfil = useApp((estado) => estado.perfil);
  const perfilId = useApp((estado) => estado.perfilId);
  const perfis = useApp((estado) => estado.perfis);
  const plano = useApp((estado) => estado.plano);
  const recarregarPerfis = useApp((estado) => estado.recarregarPerfis);
  const trocarPerfil = useApp((estado) => estado.trocarPerfil);

  const [nome, setNome] = useState(perfil?.nome ?? '');
  const [nomeNovo, setNomeNovo] = useState('');

  const podeTerVariosPerfis = plano.tipo === 'assinante';

  const salvarNome = useCallback(() => {
    perfilRepo.renomearPerfil(perfilId, nome.trim());
    recarregarPerfis();
  }, [perfilId, nome, recarregarPerfis]);

  const criar = useCallback(() => {
    const texto = nomeNovo.trim();
    if (texto.length === 0) return;
    const novoPerfilId = criarPerfilComCatalogo(texto);
    setNomeNovo('');
    trocarPerfil(novoPerfilId);
  }, [nomeNovo, trocarPerfil]);

  const apagar = useCallback(
    (id: string, nomeDoPerfil: string) => {
      Alert.alert(
        `Apagar o perfil ${nomeDoPerfil || 'sem nome'}?`,
        'Isto apaga os cartões, as fotos e todo o registro de uso deste perfil, inclusive o vocabulário já conquistado. Não dá para desfazer.',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Apagar',
            style: 'destructive',
            onPress: () => {
              perfilRepo.apagarPerfil(id);
              const restantes = perfilRepo.listarPerfis();
              if (restantes[0]) trocarPerfil(restantes[0].id);
            },
          },
        ],
      );
    },
    [trocarPerfil],
  );

  return (
    <Pagina>
      <Secao titulo="Nome da criança">
        <Campo
          rotulo="Como aparece nos resumos"
          valor={nome}
          aoMudar={setNome}
          exemplo="Bento"
          maximoDeCaracteres={40}
          aoEnviar={salvarNome}
          dica="Fica só neste aparelho. Não vai para lugar nenhum sem conta e consentimento."
        />
        <BotaoAcao
          intencao="principal"
          largura="cheia"
          className="mt-3"
          onPress={salvarNome}
          desabilitado={nome.trim() === (perfil?.nome ?? '').trim()}
        >
          Salvar nome
        </BotaoAcao>
      </Secao>

      <Secao
        titulo="Perfis"
        acessorio={
          podeTerVariosPerfis ? null : <Etiqueta intencao="informacao">assinatura</Etiqueta>
        }
        descricao={
          podeTerVariosPerfis
            ? 'Cada perfil tem cartões e registro próprios.'
            : 'Mais de um perfil faz parte do plano completo. Útil quando há mais de uma criança usando o mesmo aparelho.'
        }
      >
        <Superficie preenchimento="nenhum" className="overflow-hidden">
          {perfis.map((item, indice) => (
            <LinhaDeLista
              key={item.id}
              primeira={indice === 0}
              titulo={item.nome.trim() || 'Sem nome'}
              apoio={item.id === perfilId ? 'Perfil em uso' : 'Toque para usar este perfil'}
              onPress={item.id === perfilId ? undefined : () => trocarPerfil(item.id)}
              fim={
                item.id === perfilId ? (
                  <Etiqueta intencao="sucesso">em uso</Etiqueta>
                ) : (
                  <BotaoAcao
                    intencao="fantasma"
                    onPress={() => apagar(item.id, item.nome)}
                    rotuloAcessivel={`Apagar perfil ${item.nome || 'sem nome'}`}
                  >
                    Apagar
                  </BotaoAcao>
                )
              }
            />
          ))}
        </Superficie>

        {podeTerVariosPerfis ? (
          <View className="mt-3">
            <Campo
              rotulo="Criar outro perfil"
              valor={nomeNovo}
              aoMudar={setNomeNovo}
              exemplo="Nome da criança"
              aoEnviar={criar}
            />
            <BotaoAcao
              intencao="contorno"
              largura="cheia"
              className="mt-3"
              onPress={criar}
              desabilitado={nomeNovo.trim().length === 0}
            >
              Criar perfil com as 4 pranchas
            </BotaoAcao>
          </View>
        ) : null}
      </Secao>

      <Superficie destaque="resumo">
        <Texto tom="apoio">
          O Tralalá não usa nenhum rastreamento de terceiros e não manda dado de criança
          para lugar nenhum. Fotos, áudios e registro ficam no aparelho.
        </Texto>
      </Superficie>
    </Pagina>
  );
}
