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
  Aviso,
  BotaoAcao,
  GradeDeOpcoes,
  OpcaoDeMenu,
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
import { Ilustracao } from '@/features/ilustracoes/Ilustracao';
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
        <Aviso
          intencao="atencao"
          titulo="Não achamos voz em português neste aparelho"
          texto="Os cartões originais falam assim mesmo. Cartões novos ou com o texto mudado dependem dessa voz e podem ficar mudos. Grave a sua voz nesses cartões ou instale uma voz em português nas configurações do aparelho. Depois de instalar, feche e abra o app."
        />
      ) : null}

      {aviso ? (
        <Aviso
          titulo={aviso.titulo}
          texto={aviso.texto}
          acoes={<BotaoAcao onPress={dispensarPalavrasNovas}>Entendi</BotaoAcao>}
        />
      ) : null}

      {faltaPersonagem ? (
        <Aviso
          titulo="A criança é menino ou menina?"
          texto={`Os desenhos podem ter um personagem parecido com ela. ${SEM_GUARDAR}`}
          acoes={
            <>
              <BotaoAcao onPress={() => sugerir('menino')}>Menino</BotaoAcao>
              <BotaoAcao onPress={() => sugerir('menina')}>Menina</BotaoAcao>
              <BotaoAcao intencao="fantasma" onPress={dispensarPersonagem}>
                Deixar como está
              </BotaoAcao>
            </>
          }
        />
      ) : null}

      <Secao titulo="Hoje">
        <Superficie className="mb-3">
          <Texto tom="corpo">{palavrasDeHoje}</Texto>
        </Superficie>
        <OpcaoDeMenu
          icone="calendario"
          titulo="Resumos e últimos 7 dias"
          apoio="As palavras de cada dia, prontas para copiar"
          onPress={() => router.push('/cuidador/resumo')}
        />
      </Secao>

      <Secao titulo="Faltou uma palavra?">
        <View className="flex-row flex-wrap gap-2">
          <BotaoAcao
            intencao="principal"
            icone="foto"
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
        <GradeDeOpcoes>
          <OpcaoDeMenu
            icone="lista"
            titulo="Uso por cartão"
            apoio="Os dias em que cada palavra apareceu"
            onPress={() => router.push('/cuidador/uso')}
          />
          <OpcaoDeMenu
            icone="nucleo"
            titulo="Palavra que faltou"
            apoio="O que ela quis pedir e não tinha cartão"
            onPress={() => router.push('/cuidador/faltou')}
          />
          <OpcaoDeMenu
            icone="baixar"
            titulo="Registro"
            apoio="Baixar em CSV, copiar ou apagar"
            onPress={() => router.push('/cuidador/registro')}
          />
        </GradeDeOpcoes>
      </Secao>

      <Secao titulo="Configurar">
        <GradeDeOpcoes>
          <OpcaoDeMenu
            icone="pessoa"
            amostra={
              <Ilustracao
                arte={{ tipo: 'ilustracao', conceito: 'ola' }}
                categoria="emocoes"
                personagem={personagem}
              />
            }
            titulo="Personagem"
            apoio={`Quem aparece nos desenhos: ${NOME_DO_PERSONAGEM[personagem]}`}
            onPress={() => router.push('/cuidador/personagem')}
          />
          <OpcaoDeMenu
            icone="cartoes"
            titulo="Pranchas e cartões"
            apoio="Criar com foto, editar, reordenar e ocultar"
            onPress={() => router.push('/cuidador/cartoes')}
          />
          <OpcaoDeMenu
            icone="imprimir"
            titulo="Imprimir a prancha"
            apoio="Folha A4 em cores ou em preto e branco"
            onPress={() => router.push('/cuidador/impressao')}
          />
          <OpcaoDeMenu
            icone="ajustes"
            titulo="Ajustes"
            apoio="Grade, voz, tela e PIN"
            onPress={() => router.push('/cuidador/ajustes')}
          />
          <OpcaoDeMenu
            icone="pessoa"
            titulo="Perfil da criança"
            apoio={perfil?.nome?.trim() || 'Sem nome ainda'}
            onPress={() => router.push('/cuidador/perfil')}
          />
          <OpcaoDeMenu
            icone="arquivo"
            titulo="Guardar e restaurar"
            apoio="Levar tudo para outro aparelho em um arquivo"
            onPress={() => router.push('/cuidador/copia')}
          />
        </GradeDeOpcoes>
      </Secao>

      <TesteDeSom />

      <Secao titulo="Ajuda">
        <GradeDeOpcoes>
          <OpcaoDeMenu
            icone="livro"
            titulo="Primeiros passos"
            apoio="Como usar a prancha com a criança, em três telas"
            onPress={() => router.push('/cuidador/guia')}
          />
          <OpcaoDeMenu
            icone="info"
            titulo="Sobre o Tralalá"
            apoio="O que ele não coleta, versão, créditos e contato"
            onPress={() => router.push('/cuidador/sobre')}
          />
        </GradeDeOpcoes>
      </Secao>
    </Pagina>
  );
}
