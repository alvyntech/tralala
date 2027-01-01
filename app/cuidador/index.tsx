/**
 * Hub do modo cuidador.
 *
 * As palavras de hoje vêm primeiro, antes de qualquer menu: é o que o cuidador abre
 * o app para ver. São palavras, e não totais: número em destaque convida a medir a
 * criança (PRD v7 §8.2). Acima delas só entra aviso, e só quando há.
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
import { NOME_DO_PERSONAGEM, personagemInicial, type Genero } from '@/domain/personagem';
import { avisoDePalavrasNovas } from '@/domain/palavras-novas';
import { AvisoDeCartaoMudo, TesteDeSom } from '@/features/cuidador/components/ConferirSom';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { SEM_GUARDAR } from '@/features/cuidador/components/PerguntaDoPersonagem';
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
  const personagem = useApp((estado) => estado.ajustes.personagem);
  const faltaPersonagem = useApp((estado) => estado.faltaPersonagem);
  const dispensarPersonagem = useApp((estado) => estado.dispensarPersonagem);
  const { capacidade } = useGradeAtual();
  const aviso = avisoDePalavrasNovas(pranchas, palavrasNovas, capacidade);
  const { palavrasDeHoje } = useResumos();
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

  // A resposta só abre a tela com a prévia: quem muda a prancha é a confirmação lá.
  const sugerir = (genero: Genero) =>
    router.push({
      pathname: '/cuidador/personagem',
      params: { sugestao: personagemInicial(genero) },
    });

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

      {faltaPersonagem ? (
        <Superficie destaque="resumo">
          <Texto tom="corpo" className="font-bold">
            A criança é menino ou menina?
          </Texto>
          <Texto tom="apoio" className="mt-1">
            {`Os desenhos podem ter um personagem parecido com ela. ${SEM_GUARDAR}`}
          </Texto>
          <View className="mt-3 flex-row flex-wrap gap-2">
            <BotaoAcao onPress={() => sugerir('menino')}>Menino</BotaoAcao>
            <BotaoAcao onPress={() => sugerir('menina')}>Menina</BotaoAcao>
            <BotaoAcao intencao="fantasma" onPress={dispensarPersonagem}>
              Deixar como está
            </BotaoAcao>
          </View>
        </Superficie>
      ) : null}

      <Secao titulo="Hoje">
        <Superficie destaque="resumo">
          <Texto tom="corpo">{palavrasDeHoje}</Texto>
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
            apoio="Os dias em que cada palavra apareceu"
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
            titulo="Personagem"
            apoio={`Quem aparece nos desenhos: ${NOME_DO_PERSONAGEM[personagem]}`}
            onPress={() => router.push('/cuidador/personagem')}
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

      <Superficie preenchimento="nenhum" className="overflow-hidden">
        <LinhaDeLista
          primeira
          titulo="Sobre o Tralalá"
          apoio="O que ele não coleta, versão, créditos e contato"
          onPress={() => router.push('/cuidador/sobre')}
        />
      </Superficie>
    </Pagina>
  );
}
