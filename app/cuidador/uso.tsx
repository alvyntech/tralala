/**
 * Uso por cartão — RF20 e a leitura da regra da §6.2.
 *
 * A coluna que importa é "dias", não "toques": criança pequena toca 20 vezes
 * seguidas por exploração, e contagem bruta desbloquearia o catálogo inteiro na
 * primeira semana. Dias separados distinguem "descobriu o botão" de "usa para
 * pedir" — e a tela precisa deixar isso claro, senão o cuidador acha que é bug.
 */

import { View } from 'react-native';

import {
  EstadoVazio,
  Etiqueta,
  Secao,
  Superficie,
  Texto,
} from '@/design-system/components';
import { DIAS_PARA_CONQUISTAR, diasParaConquistar } from '@/domain/acesso';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { useResumos } from '@/features/cuidador/useResumos';

export default function TelaDeUso() {
  const { usoPorCartao } = useResumos();
  const conquistados = usoPorCartao.filter((uso) => uso.livreParaSempre);

  return (
    <Pagina>
      <Secao
        titulo="Como um cartão fica livre"
        descricao={`Um cartão usado em ${DIAS_PARA_CONQUISTAR} dias diferentes fica livre para sempre, mesmo sem assinatura. Toque repetido no mesmo dia conta uma vez só.`}
      >
        <Superficie destaque="sucesso">
          <Texto tom="corpo">
            {conquistados.length === 0
              ? 'Nenhum cartão conquistado ainda. Cada dia novo de uso conta.'
              : `${conquistados.length} ${
                  conquistados.length === 1
                    ? 'cartão já é livre para sempre'
                    : 'cartões já são livres para sempre'
                }. Nada disso desaparece se você não assinar.`}
          </Texto>
        </Superficie>
      </Secao>

      <Secao titulo="Desde o início">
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
              <View className="w-20" />
            </View>

            {usoPorCartao.map((uso, indice) => {
              const faltam = diasParaConquistar(uso.diasDistintos);

              return (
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
                  <View className="w-20 items-end">
                    {uso.livreParaSempre ? (
                      <Etiqueta intencao="sucesso">livre</Etiqueta>
                    ) : (
                      <Texto tom="legenda" cor="tenue">
                        {faltam === 1 ? 'falta 1 dia' : `faltam ${faltam} dias`}
                      </Texto>
                    )}
                  </View>
                </View>
              );
            })}
          </Superficie>
        )}
      </Secao>
    </Pagina>
  );
}
