/**
 * Guardar e restaurar (PRD v7, RF04).
 *
 * Restaurar apaga o que está no aparelho. Por isso a tela mostra o que vai entrar e
 * o que vai sair antes de oferecer o botão, e fica presa enquanto troca: voltar no
 * meio deixaria o adulto mexer em cartões que estão para sumir.
 */

import { useCallback, useEffect, useState } from 'react';
import { useNavigation } from 'expo-router';
import { View } from 'react-native';

import { BotaoAcao, Secao, Superficie, Texto } from '@/design-system/components';
import {
  descreverAusentes,
  descreverContagens,
  descreverGradesApertadas,
  descreverGradesFixadas,
  nomeParaLer,
} from '@/domain/copia/previa';
import {
  abrirCopia,
  compartilharCopia,
  contarAparelho,
  descartarCopia,
  escolherCopia,
  explicarFalha,
  prepararCopia,
  restaurarCopia,
  type CopiaConferida,
} from '@/features/cuidador/copia';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { useFormatosDoAparelho, useLadoMenorDaTela } from '@/features/prancha/useGradeAtual';
import { paraDataBR, paraDataISO } from '@/lib/datas';

type Fase = 'parada' | 'guardando' | 'escolhendo' | 'conferindo' | 'restaurando';

interface Recado {
  readonly texto: string;
  readonly destaque: 'sucesso' | 'atencao' | 'perigo';
}

const listarNomes = (nomes: readonly string[]) => nomes.map(nomeParaLer).join(', ');

export default function TelaDeCopia() {
  const navegacao = useNavigation();
  const ladoMenorDaTela = useLadoMenorDaTela();
  const [fase, setFase] = useState<Fase>('parada');
  const [conferida, setConferida] = useState<CopiaConferida | null>(null);
  const [recado, setRecado] = useState<Recado | null>(null);
  const ocupada = fase !== 'parada';
  // Com o seletor do sistema aberto, não: se ele não responder, o adulto precisa sair.
  const presa = ocupada && fase !== 'escolhendo';

  useEffect(() => {
    navegacao.setOptions({ gestureEnabled: !presa, headerBackVisible: !presa });
    if (!presa) return;
    // O botão de voltar do Android.
    return navegacao.addListener('beforeRemove', (evento) => evento.preventDefault());
  }, [navegacao, presa]);

  // Saiu sem restaurar: a cópia recebida não fica esquecida no aparelho.
  useEffect(() => {
    if (conferida) return descartarCopia;
  }, [conferida]);

  /** Roda um passo por vez. Toda falha deixa os dados como estavam. */
  const executar = useCallback(async (nova: Fase, passo: () => Promise<void>) => {
    setRecado(null);
    setFase(nova);
    try {
      await passo();
    } catch (erro) {
      setRecado({ texto: `${explicarFalha(erro)} Seus cartões não mudaram.`, destaque: 'perigo' });
    } finally {
      setFase('parada');
    }
  }, []);

  const guardar = () =>
    executar('guardando', async () => {
      const { uri, aviso } = await prepararCopia(ladoMenorDaTela);
      if (aviso) setRecado({ texto: aviso, destaque: 'atencao' });
      // A tela se solta antes da folha do sistema: ela pode não avisar que fechou.
      setFase('parada');
      if (!(await compartilharCopia(uri))) {
        setRecado({
          texto: 'Este aparelho não tem como compartilhar arquivos.',
          destaque: 'perigo',
        });
      }
    });

  const escolher = () =>
    executar('escolhendo', async () => {
      const uri = await escolherCopia();
      if (!uri) return;
      setFase('conferindo');
      setConferida(await abrirCopia(uri, ladoMenorDaTela));
    });

  const restaurar = (escolhida: CopiaConferida) =>
    executar('restaurando', async () => {
      try {
        const naTela = await restaurarCopia(escolhida);
        setRecado({
          texto: naTela
            ? 'Pronto. Os cartões da cópia já estão neste aparelho.'
            : 'Os cartões foram trocados. Feche e abra o Tralalá para ver.',
          destaque: naTela ? 'sucesso' : 'atencao',
        });
      } finally {
        setConferida(null);
      }
    });

  const aviso = recado ? (
    <Superficie destaque={recado.destaque} accessibilityLiveRegion="polite">
      <Texto tom="corpo">{recado.texto}</Texto>
    </Superficie>
  ) : null;

  if (conferida) {
    return (
      <Pagina>
        <Previa conferida={conferida} />
        <View className="gap-2">
          <BotaoAcao
            intencao="perigo"
            largura="cheia"
            onPress={() => void restaurar(conferida)}
            carregando={ocupada}
          >
            {ocupada ? 'Trocando… não feche o app' : 'Trocar tudo por esta cópia'}
          </BotaoAcao>
          <BotaoAcao
            intencao="contorno"
            largura="cheia"
            onPress={() => setConferida(null)}
            desabilitado={ocupada}
          >
            Cancelar
          </BotaoAcao>
        </View>
      </Pagina>
    );
  }

  return (
    <Pagina>
      {aviso}

      <Secao
        titulo="Guardar uma cópia"
        descricao="Um arquivo com tudo: perfis, cartões, fotos, gravações, ajustes e registro. Serve para trocar de celular ou recuperar os cartões. O PIN não vai junto."
      >
        <Superficie destaque="atencao" className="mb-3">
          <Texto tom="apoio">
            O arquivo tem fotos e vozes da sua família. Guarde em um lugar seu e só mande
            para quem você confia.
          </Texto>
        </Superficie>
        <BotaoAcao
          intencao="principal"
          icone="arquivo"
          largura="cheia"
          onPress={() => void guardar()}
          carregando={fase === 'guardando'}
          desabilitado={ocupada}
        >
          {fase === 'guardando' ? 'Montando o arquivo…' : 'Guardar uma cópia'}
        </BotaoAcao>
      </Secao>

      <Secao
        titulo="Restaurar uma cópia"
        descricao="Escolha um arquivo .tralala. Você vê o que tem nele antes de trocar qualquer coisa."
      >
        <BotaoAcao
          intencao="contorno"
          largura="cheia"
          onPress={() => void escolher()}
          carregando={fase === 'conferindo'}
          desabilitado={ocupada}
        >
          {fase === 'conferindo' ? 'Conferindo o arquivo…' : 'Escolher o arquivo'}
        </BotaoAcao>
      </Secao>
    </Pagina>
  );
}

/** O que entra e o que sai, lado a lado, antes do botão que não tem volta. */
function Previa({ conferida }: { conferida: CopiaConferida }) {
  const { manifesto } = conferida;
  const [atual] = useState(contarAparelho);
  const ausentes = descreverAusentes(manifesto.midiasAusentes);
  const grades = descreverGradesFixadas(conferida);
  const apertadas = descreverGradesApertadas(conferida, useFormatosDoAparelho());

  return (
    <>
      <Secao titulo="O que tem na cópia">
        <Superficie destaque="resumo">
          <Texto tom="corpo" className="font-extrabold">
            {`Guardada em ${paraDataBR(paraDataISO(new Date(manifesto.criadaEm)))}`}
          </Texto>
          <Texto tom="corpo" className="mt-1">
            {listarNomes(manifesto.tabelas.perfis.map(({ nome }) => nome))}
          </Texto>
          <Texto tom="apoio" className="mt-1">
            {`${descreverContagens(manifesto.contagens)}.`}
          </Texto>
          {ausentes ? (
            <Texto tom="apoio" className="mt-3">
              {ausentes}
            </Texto>
          ) : null}
          {grades ? (
            <Texto tom="apoio" className="mt-3">
              {grades}
            </Texto>
          ) : null}
          {apertadas ? (
            <Texto tom="apoio" cor="atencao" className="mt-3">
              {apertadas}
            </Texto>
          ) : null}
        </Superficie>
      </Secao>

      <Secao titulo="O que sai deste aparelho">
        <Superficie destaque="perigo">
          <Texto tom="corpo" className="font-extrabold">
            {listarNomes(atual.nomes)}
          </Texto>
          <Texto tom="apoio" className="mt-1">
            {`${descreverContagens(atual)}, com os ajustes e o registro de uso. Não dá para desfazer. Se quiser ficar com eles, cancele e guarde uma cópia antes.`}
          </Texto>
          <Texto tom="apoio" className="mt-1">
            O PIN deste aparelho continua o mesmo.
          </Texto>
        </Superficie>
      </Secao>
    </>
  );
}
