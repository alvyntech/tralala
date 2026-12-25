/**
 * Tirar ou escolher uma foto, com os avisos que o adulto precisa ler — RF03.
 *
 * O hub e a tela do cartão usam o mesmo caminho, para a câmera negada ou a foto
 * estragada terem a mesma explicação nos dois lugares.
 */

import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Alert, Linking } from 'react-native';

import { apagarMidia } from '@/data/midia';
import { escolherFoto, type OrigemDaFoto } from './midia';

export interface EscolhaDeFoto {
  /** De onde a foto está vindo agora, ou `null` se não há nenhuma a caminho. */
  readonly emCurso: OrigemDaFoto | null;
  /** A uri já guardada no app, ou `null` se não veio foto. O aviso já foi dado. */
  readonly escolher: (origem: OrigemDaFoto) => Promise<string | null>;
}

function avisarSemPermissao(): void {
  Alert.alert(
    'A câmera está desligada para o Tralalá',
    'Abra os ajustes do aparelho e permita a câmera. Se preferir, use uma foto da galeria.',
    [
      { text: 'Agora não', style: 'cancel' },
      { text: 'Abrir ajustes', onPress: () => void Linking.openSettings() },
    ],
  );
}

export function useEscolhaDeFoto(): EscolhaDeFoto {
  const [emCurso, setEmCurso] = useState<OrigemDaFoto | null>(null);
  // O estado só muda no próximo desenho; dois toques rápidos abririam duas câmeras.
  const ocupado = useRef(false);
  const naTela = useRef(true);

  // O foco, e não a montagem: o hub continua montado embaixo da tela que o adulto
  // abriu, e a foto que ficasse pronta depois abriria o cartão por cima dela. Abrir a
  // câmera ou a galeria não tira o foco, porque não é uma tela do app.
  useFocusEffect(
    useCallback(() => {
      naTela.current = true;
      return () => {
        naTela.current = false;
      };
    }, []),
  );

  const escolher = useCallback(async (origem: OrigemDaFoto) => {
    if (ocupado.current) return null;
    ocupado.current = true;
    setEmCurso(origem);

    try {
      const foto = await escolherFoto(origem);
      if (foto.tipo === 'pronta') {
        if (naTela.current) return foto.uri;
        // O adulto saiu enquanto a foto era preparada: ninguém mais vai usá-la.
        apagarMidia(foto.uri);
      } else if (foto.tipo === 'sem-permissao' && naTela.current) {
        avisarSemPermissao();
      }
    } catch {
      if (naTela.current) {
        Alert.alert(
          'Não deu para usar esta foto',
          'Tente de novo ou escolha outra. Se continuar, veja se o aparelho tem espaço livre.',
        );
      }
    } finally {
      ocupado.current = false;
      setEmCurso(null);
    }
    return null;
  }, []);

  return { emCurso, escolher };
}
