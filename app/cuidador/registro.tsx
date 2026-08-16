/**
 * Registro — RF23 e RF24.
 *
 * Apagar o registro tem uma consequência que a tela precisa dizer em voz alta:
 * zera os dias distintos, e com eles o vocabulário já conquistado da §6.2. É a
 * única ação destrutiva do app que a criança sentiria.
 */

import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';

import {
  BotaoAcao,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import * as usoRepo from '@/data/repositorios/uso.repo';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { exportarCsv, montarCsvDoPerfil } from '@/features/cuidador/exportar';
import { useResumos } from '@/features/cuidador/useResumos';
import { useApp } from '@/stores/app.store';

export default function TelaDeRegistro() {
  const perfilId = useApp((estado) => estado.perfilId);
  const nomeDaCrianca = useApp((estado) => estado.perfil?.nome ?? '');
  const { usoPorCartao, recarregar } = useResumos();

  const [mensagem, setMensagem] = useState<string | null>(null);
  const [exportando, setExportando] = useState(false);

  const conquistados = usoPorCartao.filter((uso) => uso.livreParaSempre).length;

  const baixar = useCallback(async () => {
    setExportando(true);
    const resultado = await exportarCsv(perfilId, nomeDaCrianca);
    setExportando(false);
    setMensagem(resultado.ok ? null : resultado.motivo);
  }, [perfilId, nomeDaCrianca]);

  const copiar = useCallback(async () => {
    await Clipboard.setStringAsync(montarCsvDoPerfil(perfilId, nomeDaCrianca));
    setMensagem('Registro copiado. Cole em uma planilha ou num e-mail.');
    setTimeout(() => setMensagem(null), 2500);
  }, [perfilId, nomeDaCrianca]);

  const apagar = useCallback(() => {
    Alert.alert(
      'Apagar todo o registro?',
      conquistados > 0
        ? `Isto zera a contagem de dias e os ${conquistados} cartões já conquistados voltam a depender da assinatura. Não dá para desfazer.`
        : 'Isto zera a contagem de toques e de dias. Não dá para desfazer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: () => {
            usoRepo.apagarRegistro(perfilId);
            recarregar();
            setMensagem('Registro apagado.');
          },
        },
      ],
    );
  }, [perfilId, conquistados, recarregar]);

  return (
    <Pagina>
      <Secao
        titulo="Exportar"
        descricao="Sai um CSV com o uso por cartão por dia, os totais, as frases montadas e as palavras que faltaram. Abre no Excel e no Google Planilhas."
      >
        <View className="gap-2">
          <BotaoAcao
            intencao="principal"
            largura="cheia"
            onPress={baixar}
            carregando={exportando}
          >
            Baixar e compartilhar CSV
          </BotaoAcao>
          <BotaoAcao intencao="contorno" largura="cheia" onPress={copiar}>
            Copiar o conteúdo
          </BotaoAcao>
        </View>

        {mensagem ? (
          <Superficie destaque="resumo" className="mt-3">
            <Texto tom="apoio">{mensagem}</Texto>
          </Superficie>
        ) : null}
      </Secao>

      <Secao titulo="Privacidade">
        <Superficie destaque="resumo">
          <Texto tom="apoio">
            O registro fica só neste aparelho. Ele sai daqui quando você exporta e escolhe
            para onde mandar — nunca sozinho. O Tralalá não usa nenhum rastreamento de
            terceiros.
          </Texto>
        </Superficie>
      </Secao>

      <Secao titulo="Apagar">
        <Superficie destaque="perigo">
          <Texto tom="corpo" className="font-bold">
            Apagar zera o vocabulário conquistado
          </Texto>
          <Texto tom="apoio" className="mt-1">
            A regra dos 3 dias se apoia neste histórico. Exporte antes, se for apagar.
          </Texto>
          <BotaoAcao intencao="perigo" largura="cheia" className="mt-3" onPress={apagar}>
            Apagar todo o registro
          </BotaoAcao>
        </Superficie>
      </Secao>
    </Pagina>
  );
}
