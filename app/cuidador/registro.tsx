/**
 * Registro — RF23 e RF24.
 *
 * Apagar o registro não tem volta, e a tela precisa dizer duas coisas antes: o
 * que se perde (toques, dias e frases) e o que não muda (os cartões).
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
import { BACKUP_DO_APARELHO } from '@/domain/sobre';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { exportarCsv, montarCsvDoPerfil } from '@/features/cuidador/exportar';
import { useResumos } from '@/features/cuidador/useResumos';
import { useApp } from '@/stores/app.store';

export default function TelaDeRegistro() {
  const perfilId = useApp((estado) => estado.perfilId);
  const nomeDaCrianca = useApp((estado) => estado.perfil?.nome ?? '');
  const { recarregar } = useResumos();

  const [mensagem, setMensagem] = useState<string | null>(null);
  const [exportando, setExportando] = useState(false);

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
      'Isto apaga os dias de uso e as contagens de toques e frases. Os cartões continuam falando. Não dá para desfazer.',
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
  }, [perfilId, recarregar]);

  return (
    <Pagina>
      <Secao
        titulo="Exportar"
        descricao="O arquivo CSV traz o histórico completo: os toques de cada cartão por dia, as frases montadas e as palavras que faltaram. As contagens só aparecem nele. Abre no Excel e no Google Planilhas."
      >
        <View className="gap-2">
          <BotaoAcao
            intencao="principal"
            icone="baixar"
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
            O Tralalá não envia o registro para ninguém: quem copia, exporta e escolhe
            para onde mandar é você. {BACKUP_DO_APARELHO}
          </Texto>
        </Superficie>
      </Secao>

      <Secao titulo="Apagar">
        <Superficie destaque="perigo">
          <Texto tom="corpo" className="font-extrabold">
            Apagar remove todo o histórico de uso
          </Texto>
          <Texto tom="apoio" className="mt-1">
            Os cartões continuam iguais e falando. Exporte antes, se quiser guardar o
            histórico.
          </Texto>
          <BotaoAcao intencao="perigo" largura="cheia" className="mt-3" onPress={apagar}>
            Apagar todo o registro
          </BotaoAcao>
        </Superficie>
      </Secao>
    </Pagina>
  );
}
