/**
 * Uso por cartão — RF20.
 *
 * "Dias" fica ao lado de "toques" porque criança pequena toca 20 vezes seguidas
 * por exploração: dias separados distinguem "descobriu o botão" de "usa para
 * pedir". É informação para o adulto. Nada aqui avalia a criança nem muda o que
 * o cartão faz.
 */

import { View } from 'react-native';

import {
  EstadoVazio,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { useResumos } from '@/features/cuidador/useResumos';

export default function TelaDeUso() {
  const { usoPorCartao } = useResumos();

  return (
    <Pagina>
      <Secao
        titulo="Desde o início"
        descricao="Vários toques no mesmo dia contam como um dia só. É só um registro: todo cartão fala sempre."
      >
        {usoPorCartao.length === 0 ? (
          <EstadoVazio
            titulo="Nenhum toque registrado ainda"
            descricao="Assim que a criança usar um cartão, ele aparece aqui com a contagem de dias."
          />
        ) : (
          <Superficie preenchimento="nenhum" className="overflow-hidden">
            <View className="flex-row items-center gap-3 border-b border-linha px-4 py-2">
              <Texto tom="secao" className="flex-1">
                Cartão
              </Texto>
              <Texto tom="secao" className="w-14 text-right">
                Toques
              </Texto>
              <Texto tom="secao" className="w-10 text-right">
                Dias
              </Texto>
            </View>

            {usoPorCartao.map((uso, indice) => (
              <View
                key={uso.conceito}
                className={`min-h-toque flex-row items-center gap-3 px-4 py-2.5 ${
                  indice === 0 ? '' : 'border-t border-linha-fraca'
                }`}
              >
                <Texto tom="corpo" numberOfLines={2} className="flex-1 text-sm">
                  {uso.rotulo}
                </Texto>
                <Texto tom="corpo" className="w-14 text-right text-sm tabular-nums">
                  {uso.toques}
                </Texto>
                <Texto tom="corpo" className="w-10 text-right text-sm tabular-nums">
                  {uso.diasDistintos}
                </Texto>
              </View>
            ))}
          </Superficie>
        )}
      </Secao>
    </Pagina>
  );
}
