/**
 * Criar e editar cartão — RF07, RF08 e RF09.
 *
 * A mesma tela serve para todos os casos: com `?id=` edita, sem ele cria. Duas
 * telas quase iguais divergem com o tempo, e divergência aqui vira cartão que
 * existe de um jeito e edita de outro.
 *
 * Quem vem do botão de foto do hub já traz a foto. Aí o rótulo sobe para o alto,
 * com o teclado aberto, e concluir a digitação cria o cartão: são três toques,
 * contando os da câmera (PRD v7, RF03). O resto da tela fica para quem quiser.
 *
 * O rótulo é o que o app FALA. Por isso a prévia mostra o cartão do tamanho
 * real — o cuidador precisa ver o que a criança vai ver antes de salvar.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  BotaoAcao,
  Campo,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import { estiloDaCategoria } from '@/design-system/categorias';
import { apagarMidia } from '@/data/midia';
import * as pranchaRepo from '@/data/repositorios/prancha.repo';
import { conceitoDoDesenho } from '@/domain/catalogo';
import { lugarDoCartao } from '@/domain/grade';
import type { Cartao, FonteDaArte, Voz } from '@/domain/tipos';
import { Ilustracao } from '@/features/ilustracoes/Ilustracao';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { receberFotoNova } from '@/features/cuidador/foto-nova';
import type { OrigemDaFoto } from '@/features/cuidador/midia';
import { criarRascunhoDeMidia, edicaoDoCartao } from '@/features/cuidador/rascunho-de-midia';
import { useEscolhaDeFoto } from '@/features/cuidador/useEscolhaDeFoto';
import { useGravacaoDeVoz } from '@/features/cuidador/useGravacaoDeVoz';
import { falarCartao, pararFala, reproduzirGravacao } from '@/features/fala/servico-de-fala';
import { molduraDoCartao } from '@/features/prancha/medidas';
import { useGradeAtual } from '@/features/prancha/useGradeAtual';
import { conceitoUnico, paraConceito } from '@/lib/id';
import { useApp } from '@/stores/app.store';
import { useSom } from '@/stores/som.store';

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

  const [fotoNova] = useState(() => (id ? null : receberFotoNova()));

  // Sem escolha feita, o cartão vai para a primeira prancha: é a que abre para a
  // criança, então a palavra nova fica mais perto dela.
  const [pranchaEscolhida, setPranchaEscolhida] = useState(pranchaId ?? pranchas[0]?.id);

  const prancha = useMemo(() => {
    if (cartaoExistente) {
      return pranchas.find((p) => p.cartoes.some((c) => c.id === cartaoExistente.id)) ?? null;
    }
    return pranchas.find((p) => p.id === pranchaEscolhida) ?? null;
  }, [pranchas, cartaoExistente, pranchaEscolhida]);

  const [rotulo, setRotulo] = useState(cartaoExistente?.rotulo ?? '');
  const [arte, setArte] = useState<FonteDaArte>(
    fotoNova
      ? { tipo: 'foto', uri: fotoNova }
      : (cartaoExistente?.arte ?? { tipo: 'ilustracao', conceito: '' }),
  );
  const [voz, setVoz] = useState<Voz>(cartaoExistente?.voz ?? { tipo: 'sintetizada' });
  const gravacao = useGravacaoDeVoz();
  const { escolher, emCurso } = useEscolhaDeFoto();

  // Nenhum arquivo é apagado durante a edição: quem decide é o rascunho, ao
  // salvar ou ao sair da tela.
  const [rascunho] = useState(() => {
    const novo = criarRascunhoDeMidia();
    if (fotoNova) novo.acrescentar(fotoNova);
    return novo;
  });
  useEffect(() => {
    rascunho.abrir();
    return () => rascunho.fechar();
  }, [rascunho]);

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

  const trocarFoto = useCallback(async (origem: OrigemDaFoto) => {
    const uri = await escolher(origem);
    if (uri && rascunho.acrescentar(uri)) setArte({ tipo: 'foto', uri });
  }, [escolher, rascunho]);

  const gravarOuParar = useCallback(async () => {
    if (gravacao.gravando) {
      const uri = await gravacao.parar();
      if (uri && rascunho.acrescentar(uri)) setVoz({ tipo: 'gravada', uri });
      return;
    }
    await gravacao.comecar();
  }, [gravacao, rascunho]);

  // Salvar no meio da gravação perderia o áudio sem avisar, e com a foto a caminho,
  // a foto.
  const podeSalvar = rotulo.trim().length > 0 && !gravacao.gravando && emCurso === null;
  const jaSalvou = useRef(false);

  const salvar = useCallback(() => {
    const texto = rotulo.trim();
    // O teclado e o botão chegam aqui. Os dois juntos criariam dois cartões.
    if (!podeSalvar || !prancha || jaSalvou.current) return;

    if (cartaoExistente) {
      pranchaRepo.editarCartao(
        cartaoExistente.id,
        edicaoDoCartao(cartaoExistente, { rotulo: texto, arte, voz }),
      );
      jaSalvou.current = true;
      rascunho.aoSalvar(cartaoExistente, { arte, voz });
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
      jaSalvou.current = true;
      rascunho.aoSalvar(null, { arte, voz });
      recarregarPranchas();

      // O cartão novo vai para o fim e pode cair numa página que não é a que
      // abre. Sem o aviso, o adulto acha que ele não foi salvo.
      const atual = useApp.getState().pranchas.find((p) => p.id === prancha.id);
      const lugar = lugarDoCartao(atual?.cartoes ?? [], novoId, capacidade);
      Alert.alert(
        'Cartão criado',
        lugar && lugar.pagina > 1
          ? `Ele está na página ${lugar.pagina} da prancha ${prancha.nome}. Para chegar lá, toque na seta para a direita.`
          : `Ele já aparece na prancha ${prancha.nome}, na página 1.`,
      );
    }

    router.back();
  }, [
    rotulo,
    podeSalvar,
    prancha,
    cartaoExistente,
    arte,
    voz,
    rascunho,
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
            pranchaRepo.apagarCartao(cartaoExistente.id);
            if (cartaoExistente.arte.tipo === 'foto') apagarMidia(cartaoExistente.arte.uri);
            if (cartaoExistente.voz.tipo === 'gravada') apagarMidia(cartaoExistente.voz.uri);
            // Nesta ordem: calar a voz pode acusar o cartão que ainda tentava falar.
            pararFala();
            useSom.getState().esquecerCartao(cartaoExistente);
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

  // Cartão novo é da família e, sem foto, mostra a inicial. A prévia não pode
  // prometer o desenho de uma palavra igual do catálogo.
  const conceitoDaPrevia = cartaoExistente ? conceitoDoDesenho(cartaoExistente) : '';
  const artePrevia: FonteDaArte =
    arte.tipo === 'foto' ? arte : { tipo: 'ilustracao', conceito: conceitoDaPrevia };

  const botaoDeSalvar = (
    <BotaoAcao
      intencao="principal"
      largura="cheia"
      onPress={salvar}
      desabilitado={!podeSalvar}
    >
      {cartaoExistente ? 'Salvar alterações' : 'Criar cartão'}
    </BotaoAcao>
  );

  const seletorDePrancha = (
    <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
      {pranchas.map((opcao) => {
        const escolhida = opcao.id === prancha.id;
        return (
          <Pressable
            key={opcao.id}
            onPress={() => setPranchaEscolhida(opcao.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: escolhida }}
            accessibilityLabel={`Prancha ${opcao.nome}`}
            className={`min-h-toque justify-center rounded-campo border-2 px-3 ${
              escolhida ? 'border-acao bg-acao-suave' : 'border-linha bg-card'
            }`}
          >
            <Texto tom="corpo" className={escolhida ? 'font-bold' : ''}>
              {escolhida ? `✓ ${opcao.nome}` : opcao.nome}
            </Texto>
          </Pressable>
        );
      })}
    </View>
  );

  const previa = (
    <Secao titulo="Como vai aparecer">
      <View className="items-center">
        <View
          className="w-44 items-center justify-end overflow-hidden bg-card"
          style={{
            aspectRatio: 0.82,
            ...molduraDoCartao({
              altoContraste: false,
              visualDiscreto: ajustes.visualDiscreto,
              destacado: false,
            }),
            borderColor: estiloDaCategoria(categoria).forte,
          }}
        >
          <View className="w-full flex-1 items-center justify-center">
            <Ilustracao
              arte={artePrevia}
              conceito={conceitoDaPrevia}
              categoria={categoria}
              rotulo={rotulo || '?'}
              comCirculo={!ajustes.visualDiscreto}
              personagem={ajustes.personagem}
            />
          </View>
          <Texto tom="rotulo" numberOfLines={2} className="-mt-0.5 px-1 pb-1 pt-0.5 text-rotulo-p">
            {rotulo.trim() || 'SEM RÓTULO'}
          </Texto>
        </View>
        <Texto tom="legenda" cor="tenue" className="mt-2">
          Prancha {prancha.nome}
        </Texto>
      </View>
    </Secao>
  );

  const secaoDoRotulo = (
    <Secao titulo="Rótulo">
      <Campo
        rotulo="O que o app fala ao tocar"
        valor={rotulo}
        aoMudar={setRotulo}
        exemplo="QUERO CHUPETA"
        maiusculas
        maximoDeCaracteres={30}
        autoFoco={fotoNova !== null}
        aoEnviar={fotoNova ? salvar : undefined}
        dica={
          fotoNova
            ? 'Em caixa alta e curto. Concluir no teclado já cria o cartão.'
            : 'Em caixa alta e curto. É este texto que a voz lê em voz alta.'
        }
      />
      {fotoNova ? (
        <View className="mt-3 gap-3">
          <Texto tom="secao">Prancha</Texto>
          {seletorDePrancha}
          {botaoDeSalvar}
        </View>
      ) : null}
      <BotaoAcao
        intencao="contorno"
        className="mt-3"
        desabilitado={rotulo.trim().length === 0}
        onPress={() =>
          falarCartao(
            {
              id: cartaoExistente?.id,
              conceito: cartaoExistente?.conceito ?? '',
              rotulo: rotulo.trim(),
              personalizado: cartaoExistente?.personalizado ?? true,
              voz,
            },
            { velocidade: ajustes.velocidadeVoz, tom: ajustes.tomVoz },
          )
        }
      >
        Ouvir como fica
      </BotaoAcao>
    </Secao>
  );

  return (
    <Pagina>
      {fotoNova ? (
        <>
          {secaoDoRotulo}
          {previa}
        </>
      ) : (
        <>
          {previa}
          {cartaoExistente ? null : <Secao titulo="Prancha">{seletorDePrancha}</Secao>}
          {secaoDoRotulo}
        </>
      )}

      <Secao
        titulo="Imagem"
        descricao="Foto do objeto de verdade da criança funciona melhor que desenho genérico — ela reconhece a mamadeira dela, não uma mamadeira."
      >
        <View className="flex-row flex-wrap gap-2">
          <BotaoAcao
            intencao="contorno"
            onPress={() => void trocarFoto('camera')}
            carregando={emCurso === 'camera'}
            desabilitado={emCurso !== null}
          >
            Tirar foto
          </BotaoAcao>
          <BotaoAcao
            intencao="contorno"
            onPress={() => void trocarFoto('galeria')}
            carregando={emCurso === 'galeria'}
            desabilitado={emCurso !== null}
          >
            Escolher da galeria
          </BotaoAcao>
          {arte.tipo === 'foto' ? (
            <BotaoAcao
              intencao="fantasma"
              onPress={() =>
                setArte({ tipo: 'ilustracao', conceito: cartaoExistente?.conceito ?? '' })
              }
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
                onPress={() => setVoz({ tipo: 'sintetizada' })}
              >
                Não usar a gravação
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
        {botaoDeSalvar}

        {cartaoExistente?.personalizado ? (
          <BotaoAcao intencao="perigo" largura="cheia" onPress={apagar}>
            Apagar cartão
          </BotaoAcao>
        ) : null}
      </View>
    </Pagina>
  );
}
