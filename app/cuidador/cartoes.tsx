/**
 * Pranchas e cartões — RF07 e RF08.
 *
 * Reordenar é por seta, não por arrastar. Arrastar exige precisão que o
 * cuidador não tem com a criança no colo, e o §8 já proíbe gesto complexo para
 * função essencial — aqui a regra vale por coerência, não por obrigação.
 *
 * Mover troca dois vizinhos de lugar, depois de o adulto confirmar: a criança
 * aprendeu onde cada um fica.
 *
 * Ocultar não apaga: o cartão some da prancha da criança, mas o lugar e o
 * histórico de uso dele continuam guardados.
 */

import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Alert, Pressable, View } from 'react-native';

import {
  BotaoAcao,
  Etiqueta,
  Icone,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import { estiloDaCategoria } from '@/design-system/categorias';
import { superficie } from '@/design-system/tokens';
import * as pranchaRepo from '@/data/repositorios/prancha.repo';
import { conceitoDoDesenho } from '@/domain/catalogo';
import { lugarDoCartao, type LugarDoCartao } from '@/domain/grade';
import type { Cartao, Prancha } from '@/domain/tipos';
import { fontesDaVoz, type FonteDaVoz } from '@/domain/voz';
import { Ilustracao } from '@/features/ilustracoes/Ilustracao';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { useGradeAtual } from '@/features/prancha/useGradeAtual';
import { useApp } from '@/stores/app.store';

/** Mostra ao adulto quais cartões ainda dependem da voz instalada no aparelho. */
const COMO_FALA: Readonly<Record<FonteDaVoz['tipo'], string>> = {
  gravada: 'Fala com a voz gravada',
  embarcada: 'Fala com a voz do app',
  sistema: 'Fala com a voz do aparelho',
};

function BotaoDeMover({
  icone,
  rotulo,
  desabilitado,
  onPress,
}: {
  icone: 'cima' | 'baixo';
  rotulo: string;
  desabilitado: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: desabilitado }}
      className={`h-toque w-toque items-center justify-center rounded-campo active:bg-muted ${
        desabilitado ? 'opacity-25' : ''
      }`}
    >
      <Icone nome={icone} />
    </Pressable>
  );
}

function LinhaDeCartao({
  cartao,
  lugar,
  primeira,
  ultima,
  aoSubir,
  aoDescer,
  aoAlternarVisibilidade,
  aoEditar,
}: {
  cartao: Cartao;
  lugar: LugarDoCartao | null;
  primeira: boolean;
  ultima: boolean;
  aoSubir: () => void;
  aoDescer: () => void;
  aoAlternarVisibilidade: () => void;
  aoEditar: () => void;
}) {
  const personagem = useApp((estado) => estado.ajustes.personagem);
  const comoFala = COMO_FALA[fontesDaVoz(cartao)[0]?.tipo ?? 'sistema'];
  // Com uma página só, o número não ajuda a achar nada.
  const pagina = lugar && lugar.total > 1 ? ` · Página ${lugar.pagina}` : '';
  const situacao = cartao.oculto ? 'Oculto no modo criança' : `${comoFala}${pagina}`;

  return (
    // Sem largura para tudo, as ações descem para baixo do nome: nenhum alvo encolhe.
    <View
      className={`flex-row flex-wrap items-center justify-end gap-x-3 gap-y-1 px-3 py-2.5 ${
        primeira ? '' : 'border-t border-linha-fraca'
      }`}
    >
      <Pressable
        className="min-h-toque min-w-[220px] flex-1 flex-row items-center gap-3 rounded-campo active:bg-muted"
        onPress={aoEditar}
        accessibilityRole="button"
        accessibilityLabel={`Editar ${cartao.rotulo}. ${situacao}`}
      >
        <View
          className="h-14 w-14 items-center justify-center overflow-hidden rounded-campo border-2"
          style={{ borderColor: estiloDaCategoria(cartao.categoria).forte }}
        >
          <Ilustracao
            arte={cartao.arte}
            conceito={conceitoDoDesenho(cartao)}
            categoria={cartao.categoria}
            rotulo={cartao.rotulo}
            comCirculo={false}
            esmaecida={cartao.oculto}
            personagem={personagem}
          />
        </View>
        <View className="flex-1">
          <Texto
            tom="corpo"
            cor={cartao.oculto ? 'tenue' : 'padrao'}
            className="font-extrabold"
          >
            {cartao.rotulo}
          </Texto>
          <Texto tom="legenda" cor="fraca">
            {situacao}
          </Texto>
        </View>
        <Icone nome="direita" tamanho={19} cor={superficie.tintaFraca} />
      </Pressable>

      <View className="flex-row items-center gap-1">
        <BotaoDeMover
          icone="cima"
          rotulo={`Mover ${cartao.rotulo} para cima`}
          desabilitado={primeira}
          onPress={aoSubir}
        />
        <BotaoDeMover
          icone="baixo"
          rotulo={`Mover ${cartao.rotulo} para baixo`}
          desabilitado={ultima}
          onPress={aoDescer}
        />
        <BotaoAcao
          intencao="fantasma"
          icone={cartao.oculto ? 'olhoFechado' : 'olho'}
          onPress={aoAlternarVisibilidade}
          rotuloAcessivel={
            cartao.oculto ? `Mostrar ${cartao.rotulo}` : `Ocultar ${cartao.rotulo}`
          }
        >
          {cartao.oculto ? 'Mostrar' : 'Ocultar'}
        </BotaoAcao>
      </View>
    </View>
  );
}

export default function TelaDeCartoes() {
  const router = useRouter();
  const pranchas = useApp((estado) => estado.pranchas);
  const recarregarPranchas = useApp((estado) => estado.recarregarPranchas);
  const { capacidade } = useGradeAtual();
  const [, forcar] = useState(0);

  useFocusEffect(
    useCallback(() => {
      recarregarPranchas();
    }, [recarregarPranchas]),
  );

  const atualizar = useCallback(() => {
    recarregarPranchas();
    forcar((n) => n + 1);
  }, [recarregarPranchas]);

  const mover = useCallback(
    (prancha: Prancha, de: number, para: number) => {
      const cartao = prancha.cartoes[de];
      const vizinho = prancha.cartoes[para];
      if (!cartao || !vizinho) return;

      Alert.alert(
        'Trocar de lugar?',
        `${cartao.rotulo} e ${vizinho.rotulo} trocam de lugar na prancha ${prancha.nome}. A criança vai precisar reaprender onde eles ficam. Os outros não mudam.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Trocar',
            onPress: () => {
              pranchaRepo.trocarDeLugar(prancha.id, cartao.id, vizinho.id);
              atualizar();
            },
          },
        ],
      );
    },
    [atualizar],
  );

  const total = useMemo(
    () => pranchas.reduce((soma, prancha) => soma + prancha.cartoes.length, 0),
    [pranchas],
  );

  return (
    <Pagina>
      <Texto tom="apoio">
        {total} cartões em {pranchas.length} pranchas. Toque no nome para editar. Ocultar
        tira o cartão do modo criança: o lugar dele fica vazio e o histórico de uso
        continua guardado.
      </Texto>

      {pranchas.map((prancha) => (
        <Secao
          key={prancha.id}
          titulo={prancha.nome}
          acessorio={
            <Etiqueta intencao="informacao">{`${prancha.cartoes.length} cartões`}</Etiqueta>
          }
        >
          <Superficie preenchimento="nenhum" className="overflow-hidden">
            {prancha.cartoes.map((cartao, indice) => (
              <LinhaDeCartao
                key={cartao.id}
                cartao={cartao}
                lugar={lugarDoCartao(prancha.cartoes, cartao.id, capacidade)}
                primeira={indice === 0}
                ultima={indice === prancha.cartoes.length - 1}
                aoSubir={() => mover(prancha, indice, indice - 1)}
                aoDescer={() => mover(prancha, indice, indice + 1)}
                aoAlternarVisibilidade={() => {
                  pranchaRepo.editarCartao(cartao.id, { oculto: !cartao.oculto });
                  atualizar();
                }}
                aoEditar={() => router.push(`/cuidador/cartao?id=${cartao.id}`)}
              />
            ))}
          </Superficie>

          <BotaoAcao
            intencao="contorno"
            icone="novo"
            largura="cheia"
            className="mt-3"
            onPress={() => router.push(`/cuidador/cartao?pranchaId=${prancha.id}`)}
          >
            Criar cartão em {prancha.nome}
          </BotaoAcao>
        </Secao>
      ))}
    </Pagina>
  );
}
