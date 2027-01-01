/**
 * Os avisos que as licenças das bibliotecas pedem em cada cópia do app.
 *
 * O texto fica em inglês, como cada licença foi escrita: tradução não vale no lugar.
 */

import { View } from 'react-native';

import { Secao, Superficie, Texto } from '@/design-system/components';
import { Pagina } from '@/features/cuidador/components/Pagina';
import { LICENCAS } from '@/features/cuidador/licencas';

export default function TelaDeLicencas() {
  return (
    <Pagina>
      <Texto tom="corpo">
        O Tralalá é feito com bibliotecas abertas e com a fonte Nunito. Aqui estão os
        nomes, os autores e as licenças, no idioma original.
      </Texto>

      {LICENCAS.map(({ licenca, bibliotecas, texto }) => (
        <Secao key={licenca} titulo={licenca}>
          <Superficie>
            <View className="gap-2">
              {bibliotecas.map(({ nome, autoria }) => (
                <Texto key={nome} tom="apoio">
                  {autoria ? `${nome}\n${autoria}` : nome}
                </Texto>
              ))}
            </View>
            <Texto tom="apoio" className="mt-4 border-t border-linha pt-4">
              {texto}
            </Texto>
          </Superficie>
        </Secao>
      ))}
    </Pagina>
  );
}
