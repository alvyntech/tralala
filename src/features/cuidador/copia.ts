/**
 * Guardar e restaurar a cópia completa (PRD v7, RF04), do ponto de vista da tela.
 *
 * O arquivo leva fotos e vozes da família. Ele só sai pela folha de
 * compartilhamento, aberta pelo adulto, e nada aqui usa a rede.
 */

import Constants from 'expo-constants';
import { File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import * as copia from '@/data/copia';
import { Recusa } from '@/domain/copia/manifesto';
import { descreverAusentes, explicarRecusa } from '@/domain/copia/previa';
import { pararFala } from '@/features/fala/servico-de-fala';
import { useApp } from '@/stores/app.store';
import { useFrase } from '@/stores/frase.store';
import { useSom } from '@/stores/som.store';

export type { CopiaConferida } from '@/data/copia';

/** O que dizer ao adulto quando algo falha. Nenhuma falha daqui muda os dados. */
export function explicarFalha(erro: unknown): string {
  return erro instanceof Recusa
    ? explicarRecusa(erro.motivo)
    : 'Não deu certo. Tente de novo.';
}

/** Monta o arquivo. Devolve o aviso para o adulto quando faltou alguma mídia. */
export async function prepararCopia(
  ladoMenorDaTela: number,
): Promise<{ readonly uri: string; readonly aviso: string | null }> {
  const { uri, midiasAusentes } = await copia.criarCopia({
    agora: new Date(),
    versaoDoApp: Constants.expoConfig?.version ?? '',
    ladoMenorDaTela,
  });
  return { uri, aviso: descreverAusentes(midiasAusentes) };
}

/** Abre a folha do sistema. `false` quando o aparelho não tem como compartilhar. */
export async function compartilharCopia(uri: string): Promise<boolean> {
  const disponivel = await Sharing.isAvailableAsync();
  try {
    if (disponivel) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/octet-stream',
        dialogTitle: 'Cópia do Tralalá',
        UTI: 'public.data',
      });
    }
  } finally {
    // No Android a folha avisa assim que o adulto escolhe o app, antes de esse app
    // ler o arquivo. Lá ele fica até a próxima cópia ou abertura do Tralalá.
    if (!disponivel || Platform.OS === 'ios') copia.limparCopiasTemporarias();
  }
  return disponivel;
}

/** O adulto escolhe um arquivo. `null` se ele desistiu. */
export async function escolherCopia(): Promise<string | null> {
  try {
    // Sem tipo: o sistema não conhece `.tralala`, e um filtro esconderia o arquivo.
    const escolhido = await File.pickFileAsync();
    return (Array.isArray(escolhido) ? escolhido[0] : escolhido)?.uri ?? null;
  } catch (erro) {
    // Os dois sistemas contam a desistência como erro, sem um código em comum.
    if (/cancel/i.test(String(erro))) return null;
    throw erro;
  }
}

export const abrirCopia = copia.abrirCopia;
export const contarAparelho = copia.contarAparelho;
export const descartarCopia = copia.limparCopiasTemporarias;

/**
 * Troca tudo pela cópia e põe o app em cima dos dados novos. Se lançar erro, tudo
 * continua como estava. `false` quando trocou, mas o app precisa ser reaberto.
 */
export async function restaurarCopia(conferida: copia.CopiaConferida): Promise<boolean> {
  pararFala();
  await copia.restaurarCopia(conferida);
  // Os cartões da frase e o do aviso de som eram do banco antigo.
  useFrase.getState().limpar();
  useSom.getState().dispensarCartaoMudo();
  // O mesmo caminho da abertura: escolhe o perfil e entrega as palavras que uma
  // cópia antiga ainda não tinha.
  try {
    useApp.getState().iniciar();
    return true;
  } catch {
    return false;
  }
}
