/**
 * Hub do modo cuidador.
 *
 * O resumo de hoje vem primeiro, antes de qualquer menu: é a única informação
 * que o cuidador abre o app para ver. O resto é navegação.
 *
 * MO2: a mensagem da assinatura aparece aqui, discreta, e só aqui.
 */

import { useRouter } from 'expo-router';
import { View } from 'react-native';

import {
  BotaoAcao,
  Etiqueta,
  LinhaDeLista,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import { PRECO_MENSAL, descreverPlano, deveConvidarParaAssinar } from '@/domain/plano';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { useResumos } from '@/features/cuidador/useResumos';
import { diagnosticoDeVoz } from '@/features/fala/servico-de-fala';
import { useApp } from '@/stores/app.store';

export default function TelaDoCuidador() {
  const router = useRouter();
  const plano = useApp((estado) => estado.plano);
  const perfil = useApp((estado) => estado.perfil);
  const resumos = useResumos();
  const voz = diagnosticoDeVoz();

  const conquistados = resumos.usoPorCartao.filter((uso) => uso.livreParaSempre).length;

  return (
    <Pagina>
      {voz.carregado && !voz.temPortugues ? (
        <Superficie destaque="atencao">
          <Texto tom="corpo" className="font-bold">
            Nenhuma voz em português detectada
          </Texto>
          <Texto tom="apoio" className="mt-1">
            Instale uma voz em português nas configurações do aparelho, senão os
            cartões ficam mudos.
          </Texto>
        </Superficie>
      ) : null}

      <Secao titulo="Hoje">
        <Superficie destaque="resumo">
          <Texto tom="corpo">{resumos.hoje.texto}</Texto>
          <View className="mt-3 flex-row gap-6 border-t border-linha pt-3">
            <View>
              <Texto tom="numero">{resumos.hoje.totalDeToques}</Texto>
              <Texto tom="legenda">toques</Texto>
            </View>
            <View>
              <Texto tom="numero">{resumos.hoje.cartoesDiferentes}</Texto>
              <Texto tom="legenda">cartões diferentes</Texto>
            </View>
            <View>
              <Texto tom="numero">{resumos.hoje.frasesMontadas}</Texto>
              <Texto tom="legenda">frases montadas</Texto>
            </View>
          </View>
        </Superficie>
        <BotaoAcao
          intencao="contorno"
          largura="cheia"
          className="mt-3"
          onPress={() => router.push('/cuidador/resumo')}
        >
          Ver resumos e últimos 7 dias
        </BotaoAcao>
      </Secao>

      <Secao titulo="Acompanhar">
        <Superficie preenchimento="nenhum" className="overflow-hidden">
          <LinhaDeLista
            primeira
            titulo="Uso por cartão"
            apoio={
              conquistados > 0
                ? `${conquistados} ${conquistados === 1 ? 'cartão já é livre' : 'cartões já são livres'} para sempre`
                : 'Toques, dias distintos e o que já ficou livre'
            }
            onPress={() => router.push('/cuidador/uso')}
          />
          <LinhaDeLista
            titulo="Palavra que faltou"
            apoio="O que ela quis pedir e não tinha cartão"
            onPress={() => router.push('/cuidador/faltou')}
          />
          <LinhaDeLista
            titulo="Registro"
            apoio="Baixar em CSV, copiar ou apagar"
            onPress={() => router.push('/cuidador/registro')}
          />
        </Superficie>
      </Secao>

      <Secao titulo="Configurar">
        <Superficie preenchimento="nenhum" className="overflow-hidden">
          <LinhaDeLista
            primeira
            titulo="Pranchas e cartões"
            apoio="Criar com foto, editar, reordenar e ocultar"
            onPress={() => router.push('/cuidador/cartoes')}
          />
          <LinhaDeLista
            titulo="Ajustes"
            apoio="Grade, voz, movimento e PIN"
            onPress={() => router.push('/cuidador/ajustes')}
          />
          <LinhaDeLista
            titulo="Perfil da criança"
            apoio={perfil?.nome?.trim() || 'Sem nome ainda'}
            onPress={() => router.push('/cuidador/perfil')}
          />
        </Superficie>
      </Secao>

      <Secao titulo="Plano">
        <Superficie>
          <View className="flex-row items-start justify-between gap-3">
            <Texto tom="corpo" className="flex-1">
              {descreverPlano(plano)}
            </Texto>
            {plano.tipo === 'assinante' ? (
              <Etiqueta intencao="sucesso">assinante</Etiqueta>
            ) : plano.tipo === 'tolerancia' ? (
              <Etiqueta intencao="atencao">pendente</Etiqueta>
            ) : null}
          </View>

          {deveConvidarParaAssinar(plano) ? (
            <>
              <Texto tom="apoio" className="mt-3">
                O Tralalá custa R$ {PRECO_MENSAL},00 por mês para se manter de pé.
                Nada que a criança já usa desaparece se você não assinar.
              </Texto>
              <BotaoAcao
                intencao="principal"
                largura="cheia"
                className="mt-3"
                onPress={() => router.push('/cuidador/assinatura')}
              >
                Ver a assinatura
              </BotaoAcao>
            </>
          ) : (
            <BotaoAcao
              intencao="contorno"
              largura="cheia"
              className="mt-3"
              onPress={() => router.push('/cuidador/assinatura')}
            >
              Ver o status do plano
            </BotaoAcao>
          )}
        </Superficie>
      </Secao>
    </Pagina>
  );
}
