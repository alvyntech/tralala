/**
 * A pergunta que escolhe o personagem do começo (ADR 0003).
 *
 * A resposta vira um personagem na hora e é esquecida. Não responder é uma opção como
 * as outras: a prancha fica com o desenho original.
 */

import { Pressable, View } from 'react-native';

import { Texto } from '@/design-system/components';
import { NOME_DO_PERSONAGEM, personagemInicial, type Genero } from '@/domain/personagem';

const RESPOSTAS: readonly { readonly genero: Genero | null; readonly nome: string }[] = [
  { genero: 'menino', nome: 'Menino' },
  { genero: 'menina', nome: 'Menina' },
  { genero: null, nome: 'Prefiro não dizer' },
];

export const SEM_GUARDAR =
  'O Tralalá não guarda esta resposta. Ela só escolhe o desenho, e você pode trocar depois em Personagem.';

export interface PerguntaDoPersonagemProps {
  readonly genero: Genero | null;
  readonly aoResponder: (genero: Genero | null) => void;
}

/** As três respostas, para o formulário de perfil novo. */
export function PerguntaDoPersonagem({ genero, aoResponder }: PerguntaDoPersonagemProps) {
  return (
    <View>
      <Texto tom="secao" className="mb-2">
        A criança é menino ou menina?
      </Texto>
      <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
        {RESPOSTAS.map((resposta) => {
          const escolhida = resposta.genero === genero;
          return (
            <Pressable
              key={resposta.nome}
              onPress={() => aoResponder(resposta.genero)}
              accessibilityRole="radio"
              accessibilityState={{ checked: escolhida }}
              accessibilityLabel={resposta.nome}
              className={`min-h-toque justify-center rounded-campo border-2 px-3 ${
                escolhida ? 'border-acao bg-acao-suave' : 'border-linha bg-card'
              }`}
            >
              <Texto tom="corpo" className={escolhida ? 'font-bold' : ''}>
                {resposta.nome}
              </Texto>
            </Pressable>
          );
        })}
      </View>
      <Texto tom="apoio" className="mt-2">
        {`A prancha começa com ${
          genero ? NOME_DO_PERSONAGEM[personagemInicial(genero)] : 'o desenho original'
        }. ${SEM_GUARDAR}`}
      </Texto>
    </View>
  );
}
