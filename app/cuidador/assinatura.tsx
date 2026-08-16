/**
 * Assinatura — §6 do PRD.
 *
 * Esta tela só existe atrás da barreira parental (MO7), como as duas lojas
 * exigem para app de categoria infantil.
 *
 * A cobrança de verdade será por In-App Purchase (MO5) — RevenueCat ou
 * StoreKit/Play Billing, na v1.1 do roadmap. Enquanto isso, os botões abaixo
 * simulam a resposta da loja para o fluxo inteiro rodar de ponta a ponta.
 *
 * O argumento de venda é o da §6.2, e ele é honesto: a assinatura vende o que
 * vem DEPOIS, nunca o que a criança já usava.
 */

import { useCallback } from 'react';
import { View } from 'react-native';

import {
  BotaoAcao,
  Etiqueta,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import * as planoRepo from '@/data/repositorios/plano.repo';
import { DIAS_PARA_CONQUISTAR } from '@/domain/acesso';
import { PRECO_MENSAL, descreverPlano } from '@/domain/plano';
import { NECESSIDADES_BASICAS } from '@/domain/catalogo';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { useResumos } from '@/features/cuidador/useResumos';
import { paraDataBR } from '@/lib/datas';
import { useApp } from '@/stores/app.store';

const INCLUI = [
  'Cartões e pranchas ilimitados',
  'Gravar a sua própria voz nos cartões',
  'Mais de um perfil de criança',
  'Backup em nuvem do registro e dos cartões',
] as const;

function Item({ texto }: { texto: string }) {
  return (
    <View className="flex-row gap-3 py-1.5">
      <Texto tom="corpo" cor="sucesso">
        ✓
      </Texto>
      <Texto tom="corpo" className="flex-1">
        {texto}
      </Texto>
    </View>
  );
}

export default function TelaDeAssinatura() {
  const plano = useApp((estado) => estado.plano);
  const recarregarPlano = useApp((estado) => estado.recarregarPlano);
  const { usoPorCartao } = useResumos();

  const conquistados = usoPorCartao.filter((uso) => uso.livreParaSempre).length;
  const assinante = plano.tipo === 'assinante';

  const assinar = useCallback(() => {
    planoRepo.simularAssinatura();
    recarregarPlano();
  }, [recarregarPlano]);

  const cancelar = useCallback(() => {
    planoRepo.simularCancelamento();
    recarregarPlano();
  }, [recarregarPlano]);

  return (
    <Pagina>
      <Secao titulo="Seu plano">
        <Superficie destaque={assinante ? 'sucesso' : 'resumo'}>
          <View className="flex-row items-start justify-between gap-3">
            <Texto tom="corpo" className="flex-1 font-bold">
              {descreverPlano(plano)}
            </Texto>
            {assinante ? <Etiqueta intencao="sucesso">ativa</Etiqueta> : null}
          </View>

          {plano.tipo === 'periodo-gratuito' ? (
            <Texto tom="apoio" className="mt-2">
              O mês gratuito termina em {paraDataBR(plano.terminaEm)}.
            </Texto>
          ) : null}
          {plano.tipo === 'assinante' && plano.renovaEm ? (
            <Texto tom="apoio" className="mt-2">
              Renova em {paraDataBR(plano.renovaEm)}.
            </Texto>
          ) : null}
          {plano.tipo === 'tolerancia' ? (
            <Texto tom="apoio" className="mt-2">
              Nada foi bloqueado. Você tem até {paraDataBR(plano.terminaEm)} para resolver
              o pagamento.
            </Texto>
          ) : null}
        </Superficie>
      </Secao>

      <Secao titulo="O que nunca desaparece">
        <Superficie>
          <Texto tom="corpo">
            Sem assinatura, continuam livres: as {NECESSIDADES_BASICAS.length} necessidades
            básicas, todo cartão que você mesmo criou, e todo cartão que a criança já usou
            em {DIAS_PARA_CONQUISTAR} dias diferentes.
          </Texto>
          <Texto tom="apoio" className="mt-3">
            {conquistados === 0
              ? 'Nenhum cartão conquistado ainda — cada dia novo de uso conta.'
              : `Hoje isso já são ${conquistados} ${
                  conquistados === 1 ? 'cartão conquistado' : 'cartões conquistados'
                }, além das necessidades básicas.`}
          </Texto>
        </Superficie>
      </Secao>

      <Secao titulo={`A assinatura — R$ ${PRECO_MENSAL},00 por mês`}>
        <Superficie>
          <Texto tom="apoio" className="mb-2">
            É o que mantém o app de pé. Sem anúncio, em nenhum plano.
          </Texto>
          {INCLUI.map((texto) => (
            <Item key={texto} texto={texto} />
          ))}
        </Superficie>

        {assinante ? (
          <BotaoAcao intencao="contorno" largura="cheia" className="mt-3" onPress={cancelar}>
            Cancelar assinatura
          </BotaoAcao>
        ) : (
          <BotaoAcao intencao="principal" largura="cheia" className="mt-3" onPress={assinar}>
            Assinar por R$ {PRECO_MENSAL},00 por mês
          </BotaoAcao>
        )}
      </Secao>

      <Superficie destaque="atencao">
        <Texto tom="corpo" className="font-bold">
          Cobrança ainda não está ligada
        </Texto>
        <Texto tom="apoio" className="mt-1">
          O botão acima simula a resposta da loja para o fluxo poder ser testado. A cobrança
          real entra pelo In-App Purchase da App Store e da Play Store, junto com restaurar
          compras (roadmap v1.1).
        </Texto>
      </Superficie>
    </Pagina>
  );
}
