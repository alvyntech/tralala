/**
 * Resumos do dia e dos últimos 7 dias — RF21.
 *
 * O botão "copiar" existe para um caso concreto: mandar o resumo para a
 * fonoaudióloga no WhatsApp. Por isso o que vai para a área de transferência é
 * a FRASE, não a tabela.
 */

import { useState } from 'react';
import { View } from 'react-native';
import * as Clipboard from 'expo-clipboard';

import {
  BarraDeProporcao,
  BotaoAcao,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import { estiloDaCategoria } from '@/design-system/categorias';
import { fraseDoConceito } from '@/domain/catalogo';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { useResumos } from '@/features/cuidador/useResumos';
import { hoje, paraDiaMes } from '@/lib/datas';
import type { Resumo, ToquesAgregados } from '@/domain/resumo';

function BotaoCopiar({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);

  return (
    <BotaoAcao
      intencao="contorno"
      largura="cheia"
      onPress={async () => {
        await Clipboard.setStringAsync(texto);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 1600);
      }}
    >
      {copiado ? 'Copiado' : 'Copiar este resumo'}
    </BotaoAcao>
  );
}

function BlocoDeResumo({
  resumo,
  porCartao,
}: {
  resumo: Resumo;
  porCartao: readonly ToquesAgregados[];
}) {
  const maior = porCartao[0]?.toques ?? 0;

  return (
    <>
      <Superficie destaque="resumo">
        <Texto tom="corpo">{resumo.texto}</Texto>
      </Superficie>

      {porCartao.length > 0 ? (
        <Superficie className="mt-3">
          {porCartao.map((item) => (
            <BarraDeProporcao
              key={item.conceito}
              rotulo={fraseDoConceito(item.conceito, item.rotulo)}
              valor={item.toques}
              maximo={maior}
              cor={estiloDaCategoria('nucleo').forte}
            />
          ))}
        </Superficie>
      ) : null}

      <View className="mt-3">
        <BotaoCopiar texto={resumo.texto} />
      </View>
    </>
  );
}

export default function TelaDeResumos() {
  const resumos = useResumos();
  const maiorNoDia = Math.max(1, ...resumos.porDia.map((dia) => dia.toques));
  const diaAtual = hoje();

  return (
    <Pagina>
      <Secao titulo="Hoje">
        <BlocoDeResumo resumo={resumos.hoje} porCartao={resumos.porCartaoHoje} />
      </Secao>

      <Secao
        titulo="Últimos 7 dias"
        descricao={resumos.tendencia ?? undefined}
      >
        <BlocoDeResumo resumo={resumos.semana} porCartao={resumos.porCartaoSemana} />
      </Secao>

      <Secao titulo="Toques por dia">
        <Superficie>
          {resumos.porDia.map((dia) => (
            <BarraDeProporcao
              key={dia.data}
              rotulo={dia.data === diaAtual ? 'hoje' : paraDiaMes(dia.data)}
              prefixo={String(dia.toques)}
              valor={dia.toques}
              maximo={maiorNoDia}
              cor={estiloDaCategoria('diaadia').forte}
            />
          ))}
        </Superficie>
      </Secao>
    </Pagina>
  );
}
