/**
 * Modo criança — a única tela que a criança vê.
 *
 * V0-1/RF14: abre direto na prancha. Sem login, sem onboarding, sem spinner.
 * RF13: toque simples só fala; qualquer edição exige passar pela barreira.
 * MO7: nenhuma tela de venda existe deste lado.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Texto } from '@/design-system/components';
import { superficie } from '@/design-system/tokens';
import { resolverGrade } from '@/domain/grade';
import type { Cartao } from '@/domain/tipos';
import { BarreiraParental } from '@/features/cuidador/BarreiraParental';
import { TiraDeFrase } from '@/features/frase/TiraDeFrase';
import { GradeDeCartoes } from '@/features/prancha/components/GradeDeCartoes';
import { SeletorDePranchas } from '@/features/prancha/components/SeletorDePranchas';
import { falarFraseInteira, useToqueNoCartao } from '@/features/prancha/useToqueNoCartao';
import { useApp } from '@/stores/app.store';
import { useFrase } from '@/stores/frase.store';

export default function TelaDaPrancha() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();

  const pronto = useApp((estado) => estado.pronto);
  const pranchas = useApp((estado) => estado.pranchas);
  const preferenciaDeGrade = useApp((estado) => estado.ajustes.grade);
  const tamanhoDaFrase = useApp((estado) => estado.ajustes.tamanhoDaFrase);
  const acessoDoCartao = useApp((estado) => estado.acessoDoCartao);

  const definirLimiteDaFrase = useFrase((estado) => estado.definirLimite);
  const limparFrase = useFrase((estado) => estado.limpar);

  const { aoTocarCartao } = useToqueNoCartao();
  const [pranchaAtivaId, setPranchaAtivaId] = useState<string | null>(null);
  const [barreiraAberta, setBarreiraAberta] = useState(false);

  useEffect(() => {
    definirLimiteDaFrase(tamanhoDaFrase);
  }, [tamanhoDaFrase, definirLimiteDaFrase]);

  // A primeira prancha do banco é a de partida. Se a ativa sumir (o cuidador
  // apagou), volta para a primeira em vez de ficar com a tela vazia.
  const pranchaAtiva = useMemo(() => {
    if (pranchas.length === 0) return null;
    return pranchas.find((prancha) => prancha.id === pranchaAtivaId) ?? pranchas[0]!;
  }, [pranchas, pranchaAtivaId]);

  const grade = useMemo(
    () => resolverGrade(preferenciaDeGrade, width, width > height),
    [preferenciaDeGrade, width, height],
  );

  // Cartão oculto não aparece no modo criança (RF08), mas continua no banco.
  const cartoesVisiveis = useMemo(() => {
    if (!pranchaAtiva) return [];
    return pranchaAtiva.cartoes.filter((cartao) => !cartao.oculto).slice(0, grade.capacidade);
  }, [pranchaAtiva, grade.capacidade]);

  const liberado = useCallback(
    (cartao: Cartao) => acessoDoCartao(cartao).liberado,
    [acessoDoCartao],
  );

  const abrirCuidador = useCallback(() => {
    limparFrase();
    setBarreiraAberta(true);
  }, [limparFrase]);

  const entrarNoCuidador = useCallback(() => {
    setBarreiraAberta(false);
    router.push('/cuidador');
  }, [router]);

  if (!pronto || !pranchaAtiva) {
    return <View className="flex-1 bg-papel" />;
  }

  return (
    // `style`, não `className`: o plugin do react-native-css só reescreve
    // imports de 'react-native'. SafeAreaView vem do safe-area-context, então
    // className nele é descartado em silêncio — e sem `flex: 1` a tela encolhe
    // até o conteúdo e a grade colapsa.
    <SafeAreaView
      style={{ flex: 1, backgroundColor: superficie.papel }}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <TiraDeFrase aoFalarFrase={falarFraseInteira} />

      {cartoesVisiveis.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Texto tom="corpo" cor="fraca" centralizado>
            Esta prancha está sem cartões visíveis.
          </Texto>
          <Texto tom="apoio" centralizado className="mt-2">
            Toque no ⚙ para mostrar cartões ou criar um novo.
          </Texto>
        </View>
      ) : (
        <GradeDeCartoes
          cartoes={cartoesVisiveis}
          grade={grade}
          acessoDoCartao={liberado}
          aoTocar={aoTocarCartao}
          chaveDaPrancha={pranchaAtiva.id}
        />
      )}

      <SeletorDePranchas
        pranchas={pranchas}
        pranchaAtivaId={pranchaAtiva.id}
        aoTrocarPrancha={setPranchaAtivaId}
        aoAbrirCuidador={abrirCuidador}
      />

      <BarreiraParental
        aberta={barreiraAberta}
        aoLiberar={entrarNoCuidador}
        aoFechar={() => setBarreiraAberta(false)}
      />
    </SafeAreaView>
  );
}
