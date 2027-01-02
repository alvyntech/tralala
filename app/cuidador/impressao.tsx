/**
 * Imprimir a prancha (PRD v7, RF07).
 *
 * A folha serve para quando o celular está sem bateria, na escola ou na geladeira. Ela
 * usa a grade em vigor: cada palavra fica no papel onde a criança já a procura na tela.
 */

import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { BotaoAcao, Escolha, Secao, Superficie, Texto } from '@/design-system/components';
import { folhasDaPrancha } from '@/domain/folha';
import type { Cartao } from '@/domain/tipos';
import { Pagina } from '@/features/cuidador/components/Pagina';
import type { AparenciaDaFolha } from '@/features/impressao/FolhaDesenhada';
import { desenharFolha } from '@/features/impressao/documento';
import { compartilharPdf, gerarPdf } from '@/features/impressao/pdf';
import { useGradeAtual } from '@/features/prancha/useGradeAtual';
import { useApp } from '@/stores/app.store';

const fotoNaTela = ({ arte }: Cartao) => (arte.tipo === 'foto' ? arte.uri : null);

export default function TelaDeImpressao() {
  const pranchas = useApp((estado) => estado.pranchas);
  const { personagem, tamanhoDoTexto, altoContraste, visualDiscreto } = useApp(
    (estado) => estado.ajustes,
  );
  const grade = useGradeAtual();
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const [pretoEBranco, setPretoEBranco] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [falha, setFalha] = useState<string | null>(null);

  const prancha = pranchas.find(({ id }) => id === escolhida) ?? pranchas[0];
  const aparencia = useMemo<AparenciaDaFolha>(
    () => ({ personagem, tamanhoDoTexto, altoContraste, visualDiscreto, pretoEBranco }),
    [personagem, tamanhoDoTexto, altoContraste, visualDiscreto, pretoEBranco],
  );
  const folhas = useMemo(
    () => (prancha ? folhasDaPrancha(prancha, grade) : []),
    [prancha, grade],
  );
  const previas = useMemo(
    () => folhas.map((folha) => desenharFolha(folha, aparencia, fotoNaTela)),
    [folhas, aparencia],
  );
  const cartoes = folhas.flatMap(({ lugares }) => lugares.map(({ cartao }) => cartao));
  const temFotos = cartoes.some(({ arte }) => arte.tipo === 'foto');

  const gerar = useCallback(async () => {
    setFalha(null);
    setGerando(true);
    try {
      const uri = await gerarPdf(folhas, aparencia);
      // A tela se solta antes da folha do sistema: ela pode não avisar que fechou.
      setGerando(false);
      if (!(await compartilharPdf(uri))) {
        setFalha('Este aparelho não tem como compartilhar arquivos.');
      }
    } catch {
      setFalha('Não deu para gerar o PDF. Confira se há espaço livre no aparelho e tente de novo.');
    } finally {
      setGerando(false);
    }
  }, [folhas, aparencia]);

  if (!prancha) return null;

  return (
    <Pagina>
      <Secao
        titulo="Qual prancha"
        descricao="No papel, cada cartão fica na mesma linha e coluna da tela. Cartão oculto deixa o lugar vazio."
      >
        <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-2">
          {pranchas.map(({ id, nome }) => (
            <Escolha
              key={id}
              titulo={nome}
              escolhida={id === prancha.id}
              onPress={() => setEscolhida(id)}
              className="min-w-[46%] flex-1"
            />
          ))}
        </View>
      </Secao>

      <Secao titulo="Cor">
        <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-2">
          <Escolha
            titulo="Em cores"
            escolhida={!pretoEBranco}
            onPress={() => setPretoEBranco(false)}
            className="min-w-[46%] flex-1"
          />
          <Escolha
            titulo="Preto e branco"
            escolhida={pretoEBranco}
            onPress={() => setPretoEBranco(true)}
            className="min-w-[46%] flex-1"
          />
        </View>
      </Secao>

      <Secao
        titulo="Prévia"
        descricao={folhas.length > 1 ? `São ${folhas.length} folhas A4.` : 'É uma folha A4.'}
      >
        {/* O limite de largura fica por fora: na própria folha, a altura sairia da largura
            sem limite, e a proporção do A4 se perderia no tablet. */}
        <View className="w-full max-w-lg gap-4 self-center">
          {folhas.map(({ numero, largura, altura, lugares }, indice) => (
            <View
              key={numero}
              accessible
              accessibilityRole="image"
              accessibilityLabel={`Folha ${numero}: ${
                lugares.map(({ cartao }) => cartao.rotulo).join(', ') || 'sem cartões'
              }`}
              className="w-full overflow-hidden border border-linha bg-card"
              style={{ aspectRatio: largura / altura }}
            >
              {previas[indice]}
            </View>
          ))}
        </View>
      </Secao>

      <View className="gap-3">
        {temFotos ? (
          <Superficie destaque="atencao">
            <Texto tom="apoio">
              O arquivo leva as fotos da sua família que estão nesta prancha. Só mande para quem
              você confia.
            </Texto>
          </Superficie>
        ) : null}
        {falha ? (
          <Superficie destaque="perigo" accessibilityLiveRegion="polite">
            <Texto tom="corpo">{falha}</Texto>
          </Superficie>
        ) : null}
        <BotaoAcao
          intencao="principal"
          icone="imprimir"
          largura="cheia"
          onPress={() => void gerar()}
          carregando={gerando}
          desabilitado={gerando || cartoes.length === 0}
        >
          {gerando ? 'Gerando o PDF…' : 'Gerar o PDF'}
        </BotaoAcao>
        <Texto tom="apoio">
          {cartoes.length === 0
            ? 'Esta prancha não tem nenhum cartão à vista.'
            : 'Depois, escolha imprimir, salvar ou mandar para alguém. Na impressora, use papel A4 e tamanho real.'}
        </Texto>
      </View>
    </Pagina>
  );
}
