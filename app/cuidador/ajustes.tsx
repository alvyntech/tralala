/**
 * Ajustes — PRD v7, RF06: grade, voz, tela e o PIN do modo cuidador.
 *
 * Cada controle testa o efeito na hora: mudar a velocidade da voz fala uma
 * frase, mudar a grade mostra o resultado. Ajuste que só faz efeito depois de
 * sair da tela é ajuste que ninguém encosta.
 *
 * A exceção é a grade: ela pode mudar cartões de lugar, então pergunta antes.
 */

import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';

import {
  BotaoAcao,
  Escolha,
  Etiqueta,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import * as ajustesRepo from '@/data/repositorios/ajustes.repo';
import * as pranchaRepo from '@/data/repositorios/prancha.repo';
import {
  FORMATOS_DISPONIVEIS,
  descreverFormato,
  descreverMudanca,
  remapearCartoes,
  resolverGrade,
} from '@/domain/grade';
import type { PreferenciaGrade } from '@/domain/tipos';
import { AjustesSensoriais } from '@/features/cuidador/components/AjustesSensoriais';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { APAGAR, TECLAS, TeclaDoPin } from '@/features/cuidador/components/TeclaDoPin';
import { falarCartao } from '@/features/fala/servico-de-fala';
import { CARTAO_DE_TESTE } from '@/features/fala/teste-de-som';
import {
  useFormatosDoAparelho,
  useGradeAtual,
  useLadoMenorDaTela,
} from '@/features/prancha/useGradeAtual';
import { useApp } from '@/stores/app.store';

export default function TelaDeAjustes() {
  const perfilId = useApp((estado) => estado.perfilId);
  const ajustes = useApp((estado) => estado.ajustes);
  const pranchas = useApp((estado) => estado.pranchas);
  const recarregarAjustes = useApp((estado) => estado.recarregarAjustes);
  const recarregarPranchas = useApp((estado) => estado.recarregarPranchas);
  const gradeAtual = useGradeAtual();
  const ladoMenorDaTela = useLadoMenorDaTela();
  const formatosDoAparelho = useFormatosDoAparelho();
  const [pinNovo, setPinNovo] = useState('');

  // Quem já usa um tamanho que não cabe mais aqui continua com ele: trocar
  // sozinho mudaria os cartões de lugar.
  const opcoesDeGrade: readonly PreferenciaGrade[] = [
    'auto',
    ...FORMATOS_DISPONIVEIS.filter(
      (formato) => formatosDoAparelho.includes(formato) || formato === ajustes.grade,
    ),
  ];

  // O automático e o tamanho já em uso ficam na lista mesmo sem caber: aí o
  // adulto precisa saber que o cartão pode ficar menor que o recomendado. "Pode"
  // porque, na tela pequena, isso depende de a prancha ter mais de uma página.
  const descreverOpcao = (opcao: PreferenciaGrade): string => {
    const cabe = formatosDoAparelho.includes(resolverGrade(opcao, ladoMenorDaTela).formato);
    const aviso = cabe ? '' : '. Neste aparelho, o cartão pode ficar com menos de 2 cm.';
    return `${descreverFormato(opcao)}${aviso}`;
  };

  const aplicar = useCallback(
    (acao: () => void) => {
      acao();
      recarregarAjustes();
    },
    [recarregarAjustes],
  );

  const mudarGrade = useCallback(
    (preferencia: PreferenciaGrade) => {
      const definir = () =>
        aplicar(() => {
          pranchaRepo.mudarGrade(perfilId, preferencia, ladoMenorDaTela);
          recarregarPranchas();
        });
      const nova = resolverGrade(preferencia, ladoMenorDaTela);

      // "Automático" e o formato que ele já usa dão a mesma prancha: ninguém sai
      // do lugar, e não há o que confirmar.
      if (nova.formato === gradeAtual.formato) {
        definir();
        return;
      }

      const deslocados = pranchas.reduce(
        (soma, { cartoes }) => soma + remapearCartoes(cartoes, gradeAtual, nova).deslocados,
        0,
      );

      Alert.alert('Mudar a grade?', descreverMudanca(gradeAtual, nova, deslocados), [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Mudar', onPress: definir },
      ]);
    },
    [aplicar, perfilId, ladoMenorDaTela, gradeAtual, pranchas, recarregarPranchas],
  );

  const mudarVelocidade = useCallback(
    (delta: number) => {
      const nova = Math.round((ajustes.velocidadeVoz + delta) * 100) / 100;
      aplicar(() => ajustesRepo.definirVelocidadeVoz(perfilId, nova));
      falarCartao(CARTAO_DE_TESTE, {
        velocidade: Math.min(1.4, Math.max(0.5, nova)),
        tom: ajustes.tomVoz,
      });
    },
    [ajustes, perfilId, aplicar],
  );

  const definirPin = useCallback(() => {
    if (pinNovo.length !== 4) return;
    void ajustesRepo.definirPin(pinNovo).then(() => {
      void ajustesRepo.sincronizarEstadoDoPin().then(recarregarAjustes);
      setPinNovo('');
      Alert.alert('PIN definido', 'A partir de agora o modo cuidador pede este PIN.');
    });
  }, [pinNovo, recarregarAjustes]);

  const removerPin = useCallback(() => {
    Alert.alert(
      'Remover o PIN?',
      'O modo cuidador volta a usar só a pergunta de número, que segura uma criança pequena mas não um adulto.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            void ajustesRepo.removerPin().then(() => {
              void ajustesRepo.sincronizarEstadoDoPin().then(recarregarAjustes);
            });
          },
        },
      ],
    );
  }, [recarregarAjustes]);

  return (
    <Pagina>
      <Secao
        titulo="Grade de cartões"
        descricao="Quantos cartões aparecem por vez. A lista mostra os tamanhos que cabem neste aparelho com cartões de pelo menos 2 cm. Com o celular deitado, eles ficam menores."
      >
        <View className="gap-2" accessibilityRole="radiogroup">
          {opcoesDeGrade.map((formato) => (
            <Escolha
              key={formato}
              titulo={formato === 'auto' ? 'Automático' : formato}
              descricao={descreverOpcao(formato)}
              escolhida={ajustes.grade === formato}
              onPress={() => mudarGrade(formato)}
            />
          ))}
        </View>
      </Secao>

      <AjustesSensoriais aplicar={aplicar} />

      <Secao
        titulo="Velocidade da voz"
        descricao="Mais devagar ajuda quem está começando a associar o som ao cartão. A sua gravação toca sempre como você gravou."
        acessorio={<Etiqueta>{ajustes.velocidadeVoz.toFixed(2)}</Etiqueta>}
      >
        <View className="flex-row flex-wrap gap-2">
          <BotaoAcao
            intencao="contorno"
            onPress={() => mudarVelocidade(-0.1)}
            desabilitado={ajustes.velocidadeVoz <= 0.5}
          >
            Mais devagar
          </BotaoAcao>
          <BotaoAcao
            intencao="contorno"
            onPress={() => mudarVelocidade(0.1)}
            desabilitado={ajustes.velocidadeVoz >= 1.4}
          >
            Mais rápido
          </BotaoAcao>
          <BotaoAcao
            intencao="secundario"
            icone="som"
            onPress={() =>
              falarCartao(CARTAO_DE_TESTE, {
                velocidade: ajustes.velocidadeVoz,
                tom: ajustes.tomVoz,
              })
            }
          >
            Testar
          </BotaoAcao>
        </View>
      </Secao>

      <Secao
        titulo="Tamanho da frase"
        descricao="Quantos cartões cabem na tira do topo antes de parar de aceitar."
        acessorio={<Etiqueta>{`${ajustes.tamanhoDaFrase} cartões`}</Etiqueta>}
      >
        <View className="flex-row flex-wrap gap-2">
          <BotaoAcao
            intencao="contorno"
            onPress={() =>
              aplicar(() =>
                ajustesRepo.definirTamanhoDaFrase(perfilId, ajustes.tamanhoDaFrase - 1),
              )
            }
            desabilitado={ajustes.tamanhoDaFrase <= 2}
          >
            Menos
          </BotaoAcao>
          <BotaoAcao
            intencao="contorno"
            onPress={() =>
              aplicar(() =>
                ajustesRepo.definirTamanhoDaFrase(perfilId, ajustes.tamanhoDaFrase + 1),
              )
            }
            desabilitado={ajustes.tamanhoDaFrase >= 8}
          >
            Mais
          </BotaoAcao>
        </View>
      </Secao>

      <Secao
        titulo="PIN do modo cuidador"
        descricao="Sem PIN, o modo cuidador é protegido só pela pergunta de número."
        acessorio={
          ajustes.pinDefinido ? (
            <Etiqueta intencao="sucesso">definido</Etiqueta>
          ) : (
            <Etiqueta intencao="atencao">sem PIN</Etiqueta>
          )
        }
      >
        <Superficie>
          <Texto tom="campo" className="mb-3">
            {ajustes.pinDefinido ? 'Trocar o PIN' : 'Definir um PIN de 4 dígitos'}
          </Texto>

          <View className="flex-row justify-center gap-2">
            {Array.from({ length: 4 }, (_, i) => (
              <View
                key={i}
                className={`h-12 w-12 items-center justify-center rounded-campo border-2 ${
                  i < pinNovo.length ? 'border-acao bg-acao-suave' : 'border-tinta-tenue'
                }`}
              >
                <Texto className="text-xl font-bold">{pinNovo[i] ? '•' : ''}</Texto>
              </View>
            ))}
          </View>

          <View className="mt-4 w-full max-w-sm flex-row flex-wrap justify-center gap-2 self-center">
            {TECLAS.map((tecla, indice) =>
              tecla === '' ? (
                <View key={`vazio-${indice}`} className="w-[30%]" />
              ) : (
                <TeclaDoPin
                  key={tecla}
                  tecla={tecla}
                  baixa
                  onPress={() =>
                    setPinNovo((atual) =>
                      tecla === APAGAR ? atual.slice(0, -1) : (atual + tecla).slice(0, 4),
                    )
                  }
                />
              ),
            )}
          </View>

          <BotaoAcao
            intencao="principal"
            largura="cheia"
            className="mt-4"
            desabilitado={pinNovo.length !== 4}
            onPress={definirPin}
          >
            {ajustes.pinDefinido ? 'Trocar PIN' : 'Definir PIN'}
          </BotaoAcao>

          {ajustes.pinDefinido ? (
            <BotaoAcao
              intencao="fantasma"
              largura="cheia"
              className="mt-2"
              onPress={removerPin}
            >
              Remover o PIN
            </BotaoAcao>
          ) : null}
        </Superficie>
      </Secao>
    </Pagina>
  );
}
