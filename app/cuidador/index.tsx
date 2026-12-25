/**
 * Hub do modo cuidador.
 *
 * O resumo de hoje vem primeiro, antes de qualquer menu: é a única informação
 * que o cuidador abre o app para ver. Acima dele só entra aviso, e só quando há.
 * O de cartão mudo vem antes de todos: sem som, a criança fica sem voz.
 * Logo depois vem o cartão novo com foto, que ele costuma fazer com pressa e uma
 * mão só. O resto é navegação.
 */

import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import {
  BotaoAcao,
  LinhaDeLista,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import { avisoDePalavrasNovas } from '@/domain/palavras-novas';
import { AvisoDeCartaoMudo, TesteDeSom } from '@/features/cuidador/components/ConferirSom';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { deixarFotoNova } from '@/features/cuidador/foto-nova';
import type { OrigemDaFoto } from '@/features/cuidador/midia';
import { useEscolhaDeFoto } from '@/features/cuidador/useEscolhaDeFoto';
import { useResumos } from '@/features/cuidador/useResumos';
import { useGradeAtual } from '@/features/prancha/useGradeAtual';
import { useApp } from '@/stores/app.store';
import { useSom } from '@/stores/som.store';

export default function TelaDoCuidador() {
  const router = useRouter();
  const perfil = useApp((estado) => estado.perfil);
  const pranchas = useApp((estado) => estado.pranchas);
  const palavrasNovas = useApp((estado) => estado.palavrasNovas);
  const dispensarPalavrasNovas = useApp((estado) => estado.dispensarPalavrasNovas);
  const { capacidade } = useGradeAtual();
  const aviso = avisoDePalavrasNovas(pranchas, palavrasNovas, capacidade);
  const resumos = useResumos();
  // Com um cartão mudo, o aviso dele já fala da voz que falta.
  const avisarFaltaDeVoz = useSom(
    (estado) => estado.semVozEmPortugues && estado.cartaoMudo === null,
  );
  const { escolher, emCurso } = useEscolhaDeFoto();

  // A tela do cartão só abre com a foto na mão: cancelar a câmera deixa o adulto
  // aqui, sem nada para desfazer.
  const novoCartao = useCallback(
    async (origem: OrigemDaFoto) => {
      const uri = await escolher(origem);
      if (!uri) return;
      deixarFotoNova(uri);
      router.push('/cuidador/cartao');
    },
    [escolher, router],
  );

  return (
    <Pagina>
      <AvisoDeCartaoMudo />

      {avisarFaltaDeVoz ? (
        <Superficie destaque="atencao">
          <Texto tom="corpo" className="font-bold">
            Não achamos voz em português neste aparelho
          </Texto>
          <Texto tom="apoio" className="mt-1">
            Os cartões originais falam assim mesmo. Cartões novos ou com o texto
            mudado dependem dessa voz e podem ficar mudos. Grave a sua voz nesses
            cartões ou instale uma voz em português nas configurações do aparelho.
            Depois de instalar, feche e abra o app.
          </Texto>
        </Superficie>
      ) : null}

      {aviso ? (
        <Superficie destaque="resumo">
          <Texto tom="corpo" className="font-bold">
            {aviso.titulo}
          </Texto>
          <Texto tom="apoio" className="mt-1">
            {aviso.texto}
          </Texto>
          <BotaoAcao intencao="contorno" className="mt-3" onPress={dispensarPalavrasNovas}>
            Entendi
          </BotaoAcao>
        </Superficie>
      ) : null}

      <Secao titulo="Hoje">
        <Superficie destaque="resumo">
          <Texto tom="corpo">{resumos.hoje.texto}</Texto>
          <View className="mt-3 flex-row gap-6 border-t border-linha pt-3">
            <View>
              <Texto tom="numero">{resumos.hoje.totalDeToques}</Texto>
              <Texto tom="legenda">toques</Texto>
            </View>
            <View>
              <Texto tom="numero">{resumos.hoje.cartoesDiferentes}</Texto>
              <Texto tom="legenda">cartões diferentes</Texto>
            </View>
            <View>
              <Texto tom="numero">{resumos.hoje.frasesMontadas}</Texto>
              <Texto tom="legenda">frases montadas</Texto>
            </View>
          </View>
        </Superficie>
        <BotaoAcao
          intencao="contorno"
          largura="cheia"
          className="mt-3"
          onPress={() => router.push('/cuidador/resumo')}
        >
          Ver resumos e últimos 7 dias
        </BotaoAcao>
      </Secao>

      <Secao titulo="Faltou uma palavra?">
        <View className="flex-row flex-wrap gap-2">
          <BotaoAcao
            intencao="principal"
            onPress={() => void novoCartao('camera')}
            carregando={emCurso === 'camera'}
            desabilitado={emCurso !== null}
          >
            Novo cartão com foto
          </BotaoAcao>
          <BotaoAcao
            onPress={() => void novoCartao('galeria')}
            carregando={emCurso === 'galeria'}
            desabilitado={emCurso !== null}
            rotuloAcessivel="Novo cartão com foto da galeria"
          >
            Da galeria
          </BotaoAcao>
        </View>
      </Secao>

      <Secao titulo="Acompanhar">
        <Superficie preenchimento="nenhum" className="overflow-hidden">
          <LinhaDeLista
            primeira
            titulo="Uso por cartão"
            apoio="Toques e dias de uso"
            onPress={() => router.push('/cuidador/uso')}
          />
          <LinhaDeLista
            titulo="Palavra que faltou"
            apoio="O que ela quis pedir e não tinha cartão"
            onPress={() => router.push('/cuidador/faltou')}
          />
          <LinhaDeLista
            titulo="Registro"
            apoio="Baixar em CSV, copiar ou apagar"
            onPress={() => router.push('/cuidador/registro')}
          />
        </Superficie>
      </Secao>

      <Secao titulo="Configurar">
        <Superficie preenchimento="nenhum" className="overflow-hidden">
          <LinhaDeLista
            primeira
            titulo="Pranchas e cartões"
            apoio="Criar com foto, editar, reordenar e ocultar"
            onPress={() => router.push('/cuidador/cartoes')}
          />
          <LinhaDeLista
            titulo="Ajustes"
            apoio="Grade, voz, movimento e PIN"
            onPress={() => router.push('/cuidador/ajustes')}
          />
          <LinhaDeLista
            titulo="Perfil da criança"
            apoio={perfil?.nome?.trim() || 'Sem nome ainda'}
            onPress={() => router.push('/cuidador/perfil')}
          />
          <LinhaDeLista
            titulo="Guardar e restaurar"
            apoio="Levar tudo para outro aparelho em um arquivo"
            onPress={() => router.push('/cuidador/copia')}
          />
        </Superficie>
      </Secao>

      <TesteDeSom />
    </Pagina>
  );
}
