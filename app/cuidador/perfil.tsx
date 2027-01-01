/**
 * Perfis das crianças que usam este aparelho. Qualquer família cria mais de um.
 *
 * O nome não é enfeite: ele entra nos resumos. "A criança, hoje: pediu água" vira
 * "Bento, hoje: pediu água", e é assim que o cuidador manda para a fonoaudióloga.
 *
 * Cada perfil tem o próprio registro de uso e o próprio conjunto de cartões.
 * Apagar um leva tudo isso junto.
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
import { personagemInicial, type Genero } from '@/domain/personagem';
import { BACKUP_DO_APARELHO } from '@/domain/sobre';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { PerguntaDoPersonagem } from '@/features/cuidador/components/PerguntaDoPersonagem';
import { pararFala } from '@/features/fala/servico-de-fala';
import { useApp } from '@/stores/app.store';

/** A voz de uma criança não continua falando no perfil da outra. */
function trocarPerfil(perfilId: string): void {
  pararFala();
  useApp.getState().trocarPerfil(perfilId);
}

export default function TelaDePerfil() {
  const perfil = useApp((estado) => estado.perfil);
  const perfilId = useApp((estado) => estado.perfilId);
  const perfis = useApp((estado) => estado.perfis);
  const recarregarPerfis = useApp((estado) => estado.recarregarPerfis);
  const apagarPerfil = useApp((estado) => estado.apagarPerfil);

  const [nome, setNome] = useState(perfil?.nome ?? '');
  const [nomeNovo, setNomeNovo] = useState('');
  const [genero, setGenero] = useState<Genero | null>(null);

  // Trocou o perfil em uso, o campo acompanha. Sem isto, "Salvar nome" daria a
  // uma criança o nome da outra.
  const [perfilDoCampo, setPerfilDoCampo] = useState(perfilId);
  if (perfilDoCampo !== perfilId) {
    setPerfilDoCampo(perfilId);
    setNome(perfil?.nome ?? '');
  }

  const salvarNome = useCallback(() => {
    perfilRepo.renomearPerfil(perfilId, nome.trim());
    recarregarPerfis();
  }, [perfilId, nome, recarregarPerfis]);

  const criar = useCallback(() => {
    const texto = nomeNovo.trim();
    if (texto.length === 0) return;
    const novoPerfilId = criarPerfilComCatalogo(texto, personagemInicial(genero));
    setNomeNovo('');
    setGenero(null);
    trocarPerfil(novoPerfilId);
  }, [nomeNovo, genero]);

  const apagar = useCallback(
    (id: string, nomeDoPerfil: string) => {
      Alert.alert(
        `Apagar o perfil ${nomeDoPerfil || 'sem nome'}?`,
        'Isto apaga os cartões, as fotos, as gravações e todo o registro de uso deste perfil. Não dá para desfazer.',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Apagar',
            style: 'destructive',
            onPress: () => apagarPerfil(id),
          },
        ],
      );
    },
    [apagarPerfil],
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
          dica="Aparece nos resumos, no CSV e na cópia que você guardar. O Tralalá não envia para ninguém."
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
        descricao="Cada perfil tem cartões e registro próprios."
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

        <View className="mt-3">
          <Campo
            rotulo="Criar outro perfil"
            valor={nomeNovo}
            aoMudar={setNomeNovo}
            exemplo="Nome da criança"
          />
          <View className="mt-4">
            <PerguntaDoPersonagem genero={genero} aoResponder={setGenero} />
          </View>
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
      </Secao>

      <Superficie destaque="resumo">
        <Texto tom="apoio">
          O Tralalá não rastreia ninguém e não envia nada para nós. {BACKUP_DO_APARELHO}
        </Texto>
      </Superficie>
    </Pagina>
  );
}
