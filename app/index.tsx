/**
 * Modo criança — a única tela que a criança vê.
 *
 * V0-1/RF14: abre direto na prancha. Sem login, sem onboarding, sem spinner.
 * RF13: toque simples só fala; qualquer edição exige passar pela barreira.
 * MO7: nenhuma tela de venda existe deste lado.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Texto } from '@/design-system/components';
import { contraste, discreto, superficie } from '@/design-system/tokens';
import { limitarPagina, paginasDaPrancha } from '@/domain/grade';
import { BarreiraParental } from '@/features/cuidador/BarreiraParental';
import { entrar, pedirParaEntrar } from '@/features/cuidador/entrada';
import { TiraDeFrase } from '@/features/frase/TiraDeFrase';
import { BarraDePaginas } from '@/features/prancha/components/BarraDePaginas';
import { BotaoDoCuidador } from '@/features/prancha/components/BotaoDoCuidador';
import { GradeDeCartoes } from '@/features/prancha/components/GradeDeCartoes';
import { SeletorDePranchas } from '@/features/prancha/components/SeletorDePranchas';
import {
  TABLET_LARGO,
  TopoDoCelular,
  TopoDoTablet,
} from '@/features/prancha/components/Topo';
import { TralalaWordmark } from '@/components/brand/TralalaWordmark';
import { LARGURA_DA_COLUNA } from '@/features/prancha/medidas';
import { useArranjoDaTela } from '@/features/prancha/useArranjoDaTela';
import { useGradeAtual } from '@/features/prancha/useGradeAtual';
import {
  falarFraseInteira,
  limparFrase,
  ouvirForaDaFrase,
  useToqueNoCartao,
} from '@/features/prancha/useToqueNoCartao';
import { useAltoContraste } from '@/lib/contraste';
import { useVisualDiscreto } from '@/lib/discreto';
import { useApp } from '@/stores/app.store';
import { useFrase } from '@/stores/frase.store';
import { usePorta } from '@/stores/porta.store';

/** Onde a criança está. A página vale só para a prancha em que foi aberta. */
interface Lugar {
  readonly pranchaId: string;
  readonly pagina: number;
  /** Chegou virando a página, e não trocando de prancha. */
  readonly virouPagina: boolean;
}

export default function TelaDaPrancha() {
  const router = useRouter();
  const grade = useGradeAtual();
  const arranjo = useArranjoDaTela();
  const comColuna = arranjo === 'com-coluna';
  const janelaPequena = arranjo === 'janela-pequena';
  const noTablet = arranjo === 'tablet';
  const telaBaixa = comColuna || janelaPequena;
  const { width: larguraDaJanela } = useWindowDimensions();
  const altoContraste = useAltoContraste();
  const visualDiscreto = useVisualDiscreto();

  const pronto = useApp((estado) => estado.pronto);
  const pranchas = useApp((estado) => estado.pranchas);
  const tamanhoDaFrase = useApp((estado) => estado.ajustes.tamanhoDaFrase);

  const definirLimiteDaFrase = useFrase((estado) => estado.definirLimite);

  const { aoTocarCartao } = useToqueNoCartao();
  const [lugar, setLugar] = useState<Lugar | null>(null);
  const barreiraAberta = usePorta((estado) => estado.porta === 'perguntando');
  const avisarPorta = usePorta((estado) => estado.avisar);

  // A criança está na prancha: a área do adulto volta a pedir a barreira.
  useFocusEffect(useCallback(() => avisarPorta('chegou-a-prancha'), [avisarPorta]));

  useEffect(() => {
    definirLimiteDaFrase(tamanhoDaFrase);
  }, [tamanhoDaFrase, definirLimiteDaFrase]);

  // A primeira prancha do banco é a de partida. Se a ativa sumir (o cuidador
  // apagou), volta para a primeira em vez de ficar com a tela vazia.
  const pranchaAtiva = useMemo(() => {
    if (pranchas.length === 0) return null;
    return pranchas.find((prancha) => prancha.id === lugar?.pranchaId) ?? pranchas[0]!;
  }, [pranchas, lugar?.pranchaId]);

  const paginas = useMemo(
    () => paginasDaPrancha(pranchaAtiva?.cartoes ?? [], grade.capacidade),
    [pranchaAtiva, grade.capacidade],
  );

  const lugarNaPrancha = lugar?.pranchaId === pranchaAtiva?.id ? lugar : null;
  const pagina = limitarPagina(lugarNaPrancha?.pagina ?? 0, paginas.length);
  const cartoesDaPagina = paginas[pagina] ?? [];
  const paginaVazia = cartoesDaPagina.every((cartao) => cartao === null);

  const trocarPrancha = useCallback(
    (pranchaId: string) => setLugar({ pranchaId, pagina: 0, virouPagina: false }),
    [],
  );

  const entrarNoCuidador = useCallback(() => {
    if (entrar()) router.push('/cuidador');
  }, [router]);

  if (!pronto || !pranchaAtiva) {
    return <View className="flex-1 bg-papel" />;
  }

  const barraDePaginas =
    paginas.length > 1 ? (
      <BarraDePaginas
        pagina={pagina}
        total={paginas.length}
        aoIrPara={(destino) =>
          setLugar({ pranchaId: pranchaAtiva.id, pagina: destino, virouPagina: true })
        }
        forma={
          janelaPequena ? 'em-pe' : comColuna || arranjo === 'compacto' ? 'linha' : 'no-topo'
        }
      />
    ) : null;

  const seletorDePranchas = (
    <SeletorDePranchas
      pranchas={pranchas}
      pranchaAtivaId={pranchaAtiva.id}
      aoTrocarPrancha={trocarPrancha}
      emColuna={comColuna}
      nomeAoLado={noTablet && larguraDaJanela >= TABLET_LARGO}
    >
      {/* Sem topo nem coluna, a entrada do adulto fica no canto de baixo. */}
      {arranjo === 'compacto' || janelaPequena ? (
        <BotaoDoCuidador aoAbrir={pedirParaEntrar} />
      ) : null}
    </SeletorDePranchas>
  );

  return (
    // `style`, não `className`: o plugin do react-native-css só reescreve
    // imports de 'react-native'. SafeAreaView vem do safe-area-context, então
    // className nele é descartado em silêncio — e sem `flex: 1` a tela encolhe
    // até o conteúdo e a grade colapsa.
    <SafeAreaView
      style={{ flex: 1, backgroundColor: (altoContraste ? contraste : visualDiscreto ? discreto : superficie).papel }}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <View className={comColuna ? 'flex-1 flex-row' : 'flex-1'}>
        <View className="flex-1">
          {arranjo === 'celular' ? (
            <TopoDoCelular
              largura={larguraDaJanela}
              aoAbrirCuidador={pedirParaEntrar}
              paginas={barraDePaginas}
            />
          ) : noTablet ? (
            <TopoDoTablet
              largura={larguraDaJanela}
              aoAbrirCuidador={pedirParaEntrar}
              paginas={barraDePaginas}
            >
              {seletorDePranchas}
            </TopoDoTablet>
          ) : null}

          <TiraDeFrase
            aoFalarFrase={falarFraseInteira}
            aoLimparFrase={limparFrase}
            aoOuvirAvulso={ouvirForaDaFrase}
            larga={noTablet}
          />

          {arranjo === 'compacto' ? barraDePaginas : null}

          <View className="flex-1 flex-row">
            {paginaVazia ? (
              <View className="flex-1 items-center justify-center px-8">
                <Texto tom="corpo" cor="fraca" centralizado>
                  {paginas.length > 1
                    ? 'Esta página está sem cartões visíveis.'
                    : 'Esta prancha está sem cartões visíveis.'}
                </Texto>
                <Texto tom="apoio" centralizado className="mt-2">
                  {paginas.length > 1
                    ? 'Toque na seta para a direita para ver os próximos.'
                    : 'Toque no cadeado para mostrar cartões ou criar um novo.'}
                </Texto>
              </View>
            ) : (
              <GradeDeCartoes
                pagina={cartoesDaPagina}
                grade={grade}
                aoTocar={aoTocarCartao}
                chaveDaPrancha={pranchaAtiva.id}
                comEntrada={!lugarNaPrancha?.virouPagina}
                telaBaixa={telaBaixa}
              />
            )}
            {janelaPequena ? barraDePaginas : null}
          </View>
        </View>

        {comColuna ? (
          <View
            className={`justify-between border-l-2 ${
              altoContraste ? 'border-linha-contraste' : 'border-linha'
            }`}
            style={{ width: LARGURA_DA_COLUNA }}
          >
            {/* As pranchas ficam embaixo, com ou sem a linha das páginas. */}
            <View>
              <View className="flex-row items-center justify-between py-1 pl-3 pr-2">
                <TralalaWordmark width={104} semCor={visualDiscreto} />
                <BotaoDoCuidador aoAbrir={pedirParaEntrar} />
              </View>
              {barraDePaginas}
            </View>
            <View className="px-2">{seletorDePranchas}</View>
          </View>
        ) : noTablet ? null : (
          <View className="px-2">{seletorDePranchas}</View>
        )}
      </View>

      <BarreiraParental
        aberta={barreiraAberta}
        aoLiberar={entrarNoCuidador}
        aoFechar={() => avisarPorta('desistiu')}
      />
    </SafeAreaView>
  );
}
