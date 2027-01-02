/**
 * Sobre (PRD v7, RF08): o que o app é, o que ele não coleta, versão e créditos.
 *
 * O resumo de privacidade mora aqui dentro, e não só na página pública: a família
 * precisa conseguir ler sem internet. Nada abre sozinho. Site e e-mail só abrem com o
 * toque do adulto, que já passou pela barreira.
 */

import { useCallback, useState } from 'react';
import { Linking, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';

import { TralalaWordmark } from '@/components/brand/TralalaWordmark';
import {
  BotaoAcao,
  LinhaDeLista,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import {
  AVISO_DE_APOIO,
  EMAIL_DE_CONTATO,
  O_QUE_NAO_COLETA,
  PAGINA_DE_PRIVACIDADE,
  POLITICA_DE_PRIVACIDADE,
} from '@/domain/sobre';
import { Pagina } from '@/features/cuidador/components/Pagina';

/** Um endereço de fora do app, com o caminho de copiar para quando ele não abre. */
function EnderecoDeFora({
  endereco,
  link,
  acao,
  falha,
}: {
  /** O que o adulto lê e copia. */
  endereco: string;
  /** O que o aparelho abre. */
  link: string;
  acao: string;
  falha: string;
}) {
  const [naoAbriu, setNaoAbriu] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const abrir = useCallback(async () => {
    try {
      await Linking.openURL(link);
      setNaoAbriu(false);
    } catch {
      setNaoAbriu(true);
    }
  }, [link]);

  const copiar = useCallback(async () => {
    await Clipboard.setStringAsync(endereco);
    setCopiado(true);
  }, [endereco]);

  return (
    <View>
      {/* Selecionável e sempre à vista: serve também para digitar em outro aparelho. */}
      <Texto tom="corpo" selectable className="mb-2 font-extrabold">
        {endereco}
      </Texto>
      <BotaoAcao largura="cheia" onPress={() => void abrir()}>
        {acao}
      </BotaoAcao>
      {naoAbriu ? (
        <Superficie destaque="atencao" className="mt-3" accessibilityLiveRegion="polite">
          <Texto tom="apoio">{falha}</Texto>
          <BotaoAcao className="mt-3" onPress={() => void copiar()}>
            {copiado ? 'Copiado' : 'Copiar o endereço'}
          </BotaoAcao>
        </Superficie>
      ) : null}
    </View>
  );
}

export default function TelaSobre() {
  const router = useRouter();
  const versao = Constants.expoConfig?.version;

  return (
    <Pagina>
      <Superficie destaque="resumo">
        <TralalaWordmark width={150} />
        <Texto tom="corpo" className="mt-3 font-extrabold">
          {AVISO_DE_APOIO}
        </Texto>
        {versao ? (
          <Texto tom="apoio" selectable className="mt-2">
            {`Versão ${versao}`}
          </Texto>
        ) : null}
      </Superficie>

      <Secao titulo="O que este app não coleta">
        <Superficie>
          <View className="gap-3">
            {O_QUE_NAO_COLETA.map((frase) => (
              <Texto key={frase} tom="corpo">
                {frase}
              </Texto>
            ))}
          </View>
        </Superficie>
        <View className="mt-3">
          <EnderecoDeFora
            endereco={PAGINA_DE_PRIVACIDADE}
            link={PAGINA_DE_PRIVACIDADE}
            acao="Ler a página completa"
            falha="O navegador não abriu. Copie o endereço e abra em outro lugar."
          />
        </View>
      </Secao>

      <Secao
        titulo="Política de privacidade"
        descricao="Quem responde pelo app e quais são os seus direitos."
      >
        <EnderecoDeFora
          endereco={POLITICA_DE_PRIVACIDADE}
          link={POLITICA_DE_PRIVACIDADE}
          acao="Ler a política"
          falha="O navegador não abriu. Copie o endereço e abra em outro lugar."
        />
      </Secao>

      <Secao
        titulo="Fale com a gente"
        descricao="Dúvida, problema ou palavra que faltou. O e-mail só leva o que você escrever."
      >
        <EnderecoDeFora
          endereco={EMAIL_DE_CONTATO}
          link={`mailto:${EMAIL_DE_CONTATO}`}
          acao="Escrever um e-mail"
          falha="Nenhum app de e-mail abriu. Copie o endereço e escreva por outro lugar."
        />
      </Secao>

      <Secao titulo="Créditos">
        <Superficie>
          <Texto tom="corpo" className="font-extrabold">
            Desenhos
          </Texto>
          <Texto tom="apoio" className="mt-1">
            Criados do zero para o Tralalá.
          </Texto>
          <Texto tom="corpo" className="mt-3 font-extrabold">
            Voz dos cartões originais
          </Texto>
          <Texto tom="apoio" className="mt-1">
            Voz sintética, gerada com o modelo Kokoro-82M v1.0, voz pf_dora (licença Apache
            2.0). O treino do modelo usou também os áudios Koniwa tnc (CC BY 3.0) e SIWIS
            (CC BY 4.0).
          </Texto>
        </Superficie>
        <Superficie preenchimento="nenhum" className="mt-3 overflow-hidden">
          <LinhaDeLista
            primeira
            titulo="Licenças"
            apoio="As bibliotecas que o app usa e quem as fez"
            onPress={() => router.push('/cuidador/licencas')}
          />
        </Superficie>
      </Secao>
    </Pagina>
  );
}
