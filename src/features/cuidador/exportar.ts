/**
 * Exportação do registro — RF23 e RF24.
 *
 * O arquivo só existe quando o cuidador pede, e sai do aparelho só pela folha
 * de compartilhamento do sistema, escolhida por ele. Nada é enviado sozinho.
 */

import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';

import * as faltouRepo from '@/data/repositorios/faltou.repo';
import * as usoRepo from '@/data/repositorios/uso.repo';
import { gerarCsv, nomeDoArquivoCsv } from '@/domain/csv';
import { montarResumo } from '@/domain/resumo';
import { hoje, ultimosDias } from '@/lib/datas';

export function montarCsvDoPerfil(perfilId: string, nomeDaCrianca: string): string {
  const dia = [hoje()];
  const semana = ultimosDias(7);

  return gerarCsv({
    nomeDaCrianca,
    geradoEm: hoje(),
    usoDiario: usoRepo.usoDiarioCompleto(perfilId),
    usoTotal: usoRepo.usoTotalCompleto(perfilId),
    frasesPorDia: usoRepo.frasesPorDiaCompleto(perfilId),
    palavrasQueFaltaram: faltouRepo
      .listarPalavrasQueFaltaram(perfilId)
      .map((palavra) => ({ texto: palavra.texto, data: palavra.data })),
    resumoDeHoje: montarResumo(
      {
        porCartao: usoRepo.toquesNoPeriodo(perfilId, dia),
        frasesMontadas: usoRepo.frasesNoPeriodo(perfilId, dia),
        nomeDaCrianca,
      },
      'hoje',
    ),
    resumoDaSemana: montarResumo(
      {
        porCartao: usoRepo.toquesNoPeriodo(perfilId, semana),
        frasesMontadas: usoRepo.frasesNoPeriodo(perfilId, semana),
        nomeDaCrianca,
      },
      'nos últimos 7 dias',
    ),
  });
}

export type ResultadoDaExportacao =
  | { readonly ok: true }
  | { readonly ok: false; readonly motivo: string };

/** Grava o CSV no aparelho e abre a folha de compartilhamento do sistema. */
export async function exportarCsv(
  perfilId: string,
  nomeDaCrianca: string,
): Promise<ResultadoDaExportacao> {
  try {
    const conteudo = montarCsvDoPerfil(perfilId, nomeDaCrianca);
    const arquivo = new File(Paths.cache, nomeDoArquivoCsv(hoje()));

    if (arquivo.exists) arquivo.delete();
    arquivo.create();
    arquivo.write(conteudo);

    if (!(await Sharing.isAvailableAsync())) {
      return { ok: false, motivo: 'Este aparelho não tem como compartilhar arquivos.' };
    }

    await Sharing.shareAsync(arquivo.uri, {
      mimeType: 'text/csv',
      dialogTitle: 'Registro de uso do Tralalá',
      UTI: 'public.comma-separated-values-text',
    });

    return { ok: true };
  } catch (erro) {
    return { ok: false, motivo: erro instanceof Error ? erro.message : String(erro) };
  }
}
