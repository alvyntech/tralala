/**
 * Criar e editar cartão — RF07, RF08 e RF09.
 *
 * A mesma tela serve para os dois casos: com `?id=` edita, com `?pranchaId=`
 * cria. Duas telas quase iguais divergem com o tempo, e divergência aqui vira
 * cartão que existe de um jeito e edita de outro.
 *
 * O rótulo é o que o app FALA. Por isso a prévia mostra o cartão do tamanho
 * real — o cuidador precisa ver o que a criança vai ver antes de salvar.
 */

import { useCallback, useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  BotaoAcao,
  Campo,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import { estiloDaCategoria } from '@/design-system/categorias';
import { borda, raio } from '@/design-system/tokens';
import * as pranchaRepo from '@/data/repositorios/prancha.repo';
import { lugarDoCartao } from '@/domain/grade';
import type { Cartao, FonteDaArte, Voz } from '@/domain/tipos';
import { Ilustracao } from '@/features/ilustracoes/Ilustracao';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { apagarMidia, escolherFoto } from '@/features/cuidador/midia';
import { useGravacaoDeVoz } from '@/features/cuidador/useGravacaoDeVoz';
import { falar, reproduzirGravacao } from '@/features/fala/servico-de-fala';
import { useGradeAtual } from '@/features/prancha/useGradeAtual';
import { conceitoUnico, paraConceito } from '@/lib/id';
import { useApp } from '@/stores/app.store';

export default function TelaDeCartao() {
  const router = useRouter();
  const { id, pranchaId } = useLocalSearchParams<{ id?: string; pranchaId?: string }>();

  const pranchas = useApp((estado) => estado.pranchas);
  const ajustes = useApp((estado) => estado.ajustes);
  const recarregarPranchas = useApp((estado) => estado.recarregarPranchas);
  const { capacidade } = useGradeAtual();

  const cartaoExistente: Cartao | null = useMemo(
    () => (id ? pranchaRepo.buscarCartao(id) : null),
    [id],
  );

  const prancha = useMemo(() => {
    if (cartaoExistente) {
      return pranchas.find((p) => p.cartoes.some((c) => c.id === cartaoExistente.id)) ?? null;
    }
    return pranchas.find((p) => p.id === pranchaId) ?? null;
  }, [pranchas, cartaoExistente, pranchaId]);

  const [rotulo, setRotulo] = useState(cartaoExistente?.rotulo ?? '');
  const [arte, setArte] = useState<FonteDaArte>(
    cartaoExistente?.arte ?? { tipo: 'ilustracao', conceito: '' },
  );
  const [voz, setVoz] = useState<Voz>(cartaoExistente?.voz ?? { tipo: 'sintetizada' });
  const gravacao = useGravacaoDeVoz();

  // A gravação que o cartão da criança usa agora só é apagada depois de salvar.
  // Apagar antes deixaria o cartão mudo se o cuidador saísse sem salvar.
  const gravacaoSalva = cartaoExistente?.voz.tipo === 'gravada' ? cartaoExistente.voz.uri : null;
  const descartarGravacao = useCallback(
    (anterior: Voz) => {
      if (anterior.tipo === 'gravada' && anterior.uri !== gravacaoSalva) apagarMidia(anterior.uri);
    },
    [gravacaoSalva],
  );

  const categoria = cartaoExistente?.categoria ?? prancha?.categoria ?? 'personalizados';
  const editandoDoCatalogo = Boolean(cartaoExistente && !cartaoExistente.personalizado);

  const conceitosEmUso = useMemo(
    () =>
      new Set(
        pranchas.flatMap((p) =>
          p.cartoes.filter((c) => c.id !== cartaoExistente?.id).map((c) => c.conceito),
        ),
      ),
    [pranchas, cartaoExistente],
  );

  const trocarFoto = useCallback(async (origem: 'camera' | 'galeria') => {
    const uri = await escolherFoto(origem);
    if (!uri) return;
    setArte((atual) => {
      if (atual.tipo === 'foto') apagarMidia(atual.uri);
      return { tipo: 'foto', uri };
    });
  }, []);

  const gravarOuParar = useCallback(async () => {
    if (gravacao.gravando) {
      const uri = await gravacao.parar();
      if (uri) {
        setVoz((atual) => {
          descartarGravacao(atual);
          return { tipo: 'gravada', uri };
        });
      }
      return;
    }
    await gravacao.comecar();
  }, [gravacao, descartarGravacao]);

  const salvar = useCallback(() => {
    const texto = rotulo.trim();
    if (texto.length === 0 || !prancha) return;

    if (cartaoExistente) {
      pranchaRepo.editarCartao(cartaoExistente.id, { rotulo: texto, arte, voz });
      if (gravacaoSalva && (voz.tipo !== 'gravada' || voz.uri !== gravacaoSalva)) {
        apagarMidia(gravacaoSalva);
      }
      recarregarPranchas();
    } else {
      const novoId = pranchaRepo.criarCartao({
        pranchaId: prancha.id,
        conceito: conceitoUnico(paraConceito(texto), conceitosEmUso),
        rotulo: texto,
        categoria: prancha.categoria,
        arte,
        voz,
        personalizado: true,
      });
      recarregarPranchas();

      // O cartão novo vai para o fim e pode cair numa página que não é a que
      // abre. Sem o aviso, o adulto acha que ele não foi salvo.
      const atual = useApp.getState().pranchas.find((p) => p.id === prancha.id);
      const lugar = lugarDoCartao(atual?.cartoes ?? [], novoId, capacidade);
      Alert.alert(
        'Cartão criado',
        lugar && lugar.pagina > 1
          ? `Ele está na página ${lugar.pagina} da prancha ${prancha.nome}. Para chegar lá, toque na seta → no alto da prancha.`
          : `Ele já aparece na prancha ${prancha.nome}, na página 1.`,
      );
    }

    router.back();
  }, [
    rotulo,
    prancha,
    cartaoExistente,
    arte,
    voz,
    gravacaoSalva,
    conceitosEmUso,
    capacidade,
    recarregarPranchas,
    router,
  ]);

  const apagar = useCallback(() => {
    if (!cartaoExistente) return;

    Alert.alert(
      'Apagar este cartão?',
      'O histórico de uso dele continua no registro, mas o cartão some da prancha. O lugar dele fica vazio e os outros não mudam.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: () => {
            if (cartaoExistente.arte.tipo === 'foto') apagarMidia(cartaoExistente.arte.uri);
            if (cartaoExistente.voz.tipo === 'gravada') apagarMidia(cartaoExistente.voz.uri);
            pranchaRepo.apagarCartao(cartaoExistente.id);
            recarregarPranchas();
            router.back();
          },
        },
      ],
    );
  }, [cartaoExistente, recarregarPranchas, router]);

  if (!prancha) {
    return (
      <Pagina>
        <Texto tom="corpo">Prancha não encontrada.</Texto>
      </Pagina>
    );
  }

  const artePrevia: FonteDaArte =
    arte.tipo === 'foto'
      ? arte
      : { tipo: 'ilustracao', conceito: cartaoExistente?.conceito ?? paraConceito(rotulo) };

  return (
    <Pagina>
      <Secao titulo="Como vai aparecer">
        <View className="items-center">
          <View
            className="w-44 items-center justify-end overflow-hidden bg-card p-1"
            style={{
              aspectRatio: 0.82,
              borderRadius: raio.cartao,
              borderWidth: borda.cartao,
              borderColor: estiloDaCategoria(categoria).forte,
            }}
          >
            <View className="w-full flex-1 items-center justify-center">
              <Ilustracao
                arte={artePrevia}
                categoria={categoria}
                rotulo={rotulo || '?'}
              />
            </View>
            <Texto tom="rotulo" numberOfLines={2} className="px-1 pb-1 text-rotulo-p">
              {rotulo.trim() || 'SEM RÓTULO'}
            </Texto>
          </View>
          <Texto tom="legenda" cor="tenue" className="mt-2">
            Prancha {prancha.nome}
          </Texto>
        </View>
      </Secao>

      <Secao titulo="Rótulo">
        <Campo
          rotulo="O que o app fala ao tocar"
          valor={rotulo}
          aoMudar={setRotulo}
          exemplo="QUERO CHUPETA"
          maiusculas
          maximoDeCaracteres={30}
          dica="Em caixa alta e curto. É este texto que a voz lê em voz alta."
        />
        <BotaoAcao
          intencao="contorno"
          className="mt-3"
          desabilitado={rotulo.trim().length === 0}
          onPress={() =>
            falar(rotulo, { velocidade: ajustes.velocidadeVoz, tom: ajustes.tomVoz })
          }
        >
          Ouvir como fica
        </BotaoAcao>
      </Secao>

      <Secao
        titulo="Imagem"
        descricao="Foto do objeto de verdade da criança funciona melhor que desenho genérico — ela reconhece a mamadeira dela, não uma mamadeira."
      >
        <View className="flex-row flex-wrap gap-2">
          <BotaoAcao intencao="contorno" onPress={() => void trocarFoto('camera')}>
            Tirar foto
          </BotaoAcao>
          <BotaoAcao intencao="contorno" onPress={() => void trocarFoto('galeria')}>
            Escolher da galeria
          </BotaoAcao>
          {arte.tipo === 'foto' ? (
            <BotaoAcao
              intencao="fantasma"
              onPress={() => {
                apagarMidia(arte.uri);
                setArte({ tipo: 'ilustracao', conceito: cartaoExistente?.conceito ?? '' });
              }}
            >
              Remover foto
            </BotaoAcao>
          ) : null}
        </View>
      </Secao>

      <Secao
        titulo="Voz"
        descricao="Gravar a sua própria voz costuma funcionar melhor que a voz sintetizada, principalmente para nomes de pessoas."
      >
        <View className="flex-row flex-wrap gap-2">
          <BotaoAcao
            intencao={gravacao.gravando ? 'perigo' : 'contorno'}
            onPress={() => void gravarOuParar()}
          >
            {gravacao.gravando ? `Parar (${gravacao.duracaoEmSegundos}s)` : 'Gravar minha voz'}
          </BotaoAcao>
          {voz.tipo === 'gravada' ? (
            <>
              <BotaoAcao intencao="contorno" onPress={() => reproduzirGravacao(voz.uri)}>
                Ouvir gravação
              </BotaoAcao>
              <BotaoAcao
                intencao="fantasma"
                onPress={() => {
                  descartarGravacao(voz);
                  setVoz({ tipo: 'sintetizada' });
                }}
              >
                Usar a voz do aparelho
              </BotaoAcao>
            </>
          ) : null}
        </View>

        {gravacao.semPermissao ? (
          <Superficie destaque="atencao" className="mt-3">
            <Texto tom="apoio">
              O microfone não foi liberado. Autorize nas configurações do aparelho para
              gravar a sua voz.
            </Texto>
          </Superficie>
        ) : null}
      </Secao>

      {editandoDoCatalogo ? (
        <Superficie destaque="resumo">
          <Texto tom="apoio">
            Este é um cartão do catálogo. Dá para trocar o rótulo, a imagem e a voz;
            para tirá-lo da prancha, use o ☑ na lista de cartões.
          </Texto>
        </Superficie>
      ) : null}

      <View className="gap-2">
        <BotaoAcao
          intencao="principal"
          largura="cheia"
          onPress={salvar}
          // Salvar no meio da gravação perderia o áudio sem avisar.
          desabilitado={rotulo.trim().length === 0 || gravacao.gravando}
        >
          {cartaoExistente ? 'Salvar alterações' : 'Criar cartão'}
        </BotaoAcao>

        {cartaoExistente?.personalizado ? (
          <BotaoAcao intencao="perigo" largura="cheia" onPress={apagar}>
            Apagar cartão
          </BotaoAcao>
        ) : null}
      </View>
    </Pagina>
  );
}
