/**
 * Quem aparece nos desenhos: Téo, Lia, Dani ou o original.
 *
 * A criança reconhece a palavra pelo desenho, então tocar num personagem só muda a
 * prévia desta tela. A prancha muda no botão de baixo, e em nenhum outro lugar.
 */

import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { estiloDaCategoria } from '@/design-system/categorias';
import { BotaoAcao, Secao, Texto } from '@/design-system/components';
import { borda, raio } from '@/design-system/tokens';
import { DEFINICAO_POR_CONCEITO } from '@/domain/catalogo';
import { NOME_DO_PERSONAGEM, PERSONAGENS, paraPersonagem } from '@/domain/personagem';
import type { Categoria, Personagem } from '@/domain/tipos';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { Ilustracao } from '@/features/ilustracoes/Ilustracao';
import { useApp } from '@/stores/app.store';

/** Uma necessidade, uma emoção e uma resposta: gestos e rostos bem diferentes. */
const PREVIA: readonly { readonly conceito: string; readonly categoria: Categoria }[] = [
  { conceito: 'agua', categoria: 'necessidades' },
  { conceito: 'triste', categoria: 'emocoes' },
  { conceito: 'gostei', categoria: 'nucleo' },
];

function Opcao({
  personagem,
  escolhida,
  emUso,
  onPress,
}: {
  personagem: Personagem;
  escolhida: boolean;
  emUso: boolean;
  onPress: () => void;
}) {
  const nome = NOME_DO_PERSONAGEM[personagem];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: escolhida }}
      accessibilityLabel={emUso ? `${nome}, em uso na prancha` : nome}
      className={`min-w-[132px] flex-1 items-center rounded-painel border-2 p-2 ${
        escolhida ? 'border-acao bg-acao-suave' : 'border-linha bg-card'
      }`}
    >
      <View className="aspect-square w-full max-w-[150px]">
        <Ilustracao
          arte={{ tipo: 'ilustracao', conceito: 'ola' }}
          categoria="emocoes"
          personagem={personagem}
        />
      </View>
      <Texto tom="corpo" centralizado className="font-extrabold">
        {nome}
      </Texto>
      <Texto tom="legenda" cor="fraca" centralizado>
        {emUso ? 'Em uso' : ' '}
      </Texto>
    </Pressable>
  );
}

export default function TelaDoPersonagem() {
  const router = useRouter();
  const { sugestao } = useLocalSearchParams<{ sugestao?: string }>();
  const emUso = useApp((estado) => estado.ajustes.personagem);
  const escolherPersonagem = useApp((estado) => estado.escolherPersonagem);
  const [escolhido, setEscolhido] = useState<Personagem>(
    sugestao ? paraPersonagem(sugestao) : emUso,
  );

  const confirmar = useCallback(() => {
    escolherPersonagem(escolhido);
    router.back();
  }, [escolherPersonagem, escolhido, router]);

  return (
    <Pagina>
      <Secao
        titulo="Quem aparece nos desenhos"
        descricao="Toque para ver como fica. A prancha só muda quando você confirmar."
      >
        <View className="flex-row flex-wrap gap-3" accessibilityRole="radiogroup">
          {PERSONAGENS.map((personagem) => (
            <Opcao
              key={personagem}
              personagem={personagem}
              escolhida={personagem === escolhido}
              emUso={personagem === emUso}
              onPress={() => setEscolhido(personagem)}
            />
          ))}
        </View>
      </Secao>

      <Secao titulo="Como fica na prancha">
        <View className="flex-row gap-2">
          {PREVIA.map(({ conceito, categoria }) => {
            const rotulo = DEFINICAO_POR_CONCEITO.get(conceito)?.rotulo ?? '';
            return (
              <View
                key={conceito}
                accessible
                accessibilityLabel={`${rotulo}, com ${NOME_DO_PERSONAGEM[escolhido]}`}
                className="flex-1 items-center overflow-hidden bg-card p-1"
                style={{
                  borderRadius: raio.cartao,
                  borderWidth: borda.cartao,
                  borderColor: estiloDaCategoria(categoria).forte,
                }}
              >
                <View className="aspect-square w-full">
                  <Ilustracao
                    arte={{ tipo: 'ilustracao', conceito }}
                    categoria={categoria}
                    personagem={escolhido}
                  />
                </View>
                <Texto
                  tom="rotulo"
                  numberOfLines={2}
                  adjustsFontSizeToFit
                  className="px-0.5 pb-1 text-rotulo-p"
                >
                  {rotulo}
                </Texto>
              </View>
            );
          })}
        </View>
        <Texto tom="apoio" className="mt-3">
          As fotos, as vozes, as palavras e o lugar de cada cartão ficam como estão.
        </Texto>
      </Secao>

      <View className="gap-2">
        <BotaoAcao intencao="principal" largura="cheia" onPress={confirmar}>
          {escolhido === emUso
            ? `Manter ${NOME_DO_PERSONAGEM[escolhido]}`
            : `Usar ${NOME_DO_PERSONAGEM[escolhido]} na prancha`}
        </BotaoAcao>
        <BotaoAcao intencao="fantasma" largura="cheia" onPress={() => router.back()}>
          Cancelar
        </BotaoAcao>
      </View>
    </Pagina>
  );
}
