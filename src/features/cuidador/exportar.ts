/**
 * Exportação do registro — RF23 e RF24.
 *
 * O arquivo só existe quando o cuidador pede, e sai do aparelho só pela folha
 * de compartilhamento do sistema, escolhida por ele. Nada é enviado sozinho.
 */

import * as Sharing from 'expo-sharing';
import { Directory, File, Paths } from 'expo-file-system';

import { apagarMidia } from '@/data/midia';
import * as faltouRepo from '@/data/repositorios/faltou.repo';
import * as usoRepo from '@/data/repositorios/uso.repo';
import { ehArquivoCsv, gerarCsv, nomeDoArquivoCsv } from '@/domain/csv';
import { montarResumo, palavrasNoPeriodo } from '@/domain/resumo';
import { hoje, ultimosDias } from '@/lib/datas';

export function montarCsvDoPerfil(perfilId: string, nomeDaCrianca: string): string {
  const registro = usoRepo.palavrasNoRegistro(perfilId);

  return gerarCsv({
    nomeDaCrianca,
    geradoEm: hoje(),
    usoDiario: usoRepo.usoDiarioCompleto(perfilId),
    usoTotal: usoRepo.usoTotalCompleto(perfilId),
    frasesPorDia: usoRepo.frasesPorDiaCompleto(perfilId),
    palavrasQueFaltaram: faltouRepo
      .listarPalavrasQueFaltaram(perfilId)
      .map((palavra) => ({ texto: palavra.texto, data: palavra.data })),
    resumoDeHoje: montarResumo(palavrasNoPeriodo(registro, [hoje()]), nomeDaCrianca, 'hoje'),
    resumoDaSemana: montarResumo(
      palavrasNoPeriodo(registro, ultimosDias(7)),
      nomeDaCrianca,
      'semana',
    ),
  });
}

export type ResultadoDaExportacao =
  | { readonly ok: true }
  | { readonly ok: false; readonly motivo: string };

/**
 * Apaga os CSV já compartilhados. O nome leva a data, então cada dia deixaria mais
 * um no aparelho, com o nome da criança, mesmo depois de apagar o registro. Não dá
 * para apagar logo depois de compartilhar: no Android, o outro app ainda vai ler.
 */
function apagarCsvAnteriores(): void {
  new Directory(Paths.cache)
    .list()
    .filter((item) => item instanceof File && ehArquivoCsv(item.name))
    .forEach(({ uri }) => apagarMidia(uri));
}

/** Grava o CSV no aparelho e abre a folha de compartilhamento do sistema. */
export async function exportarCsv(
  perfilId: string,
  nomeDaCrianca: string,
): Promise<ResultadoDaExportacao> {
  try {
    const conteudo = montarCsvDoPerfil(perfilId, nomeDaCrianca);
    apagarCsvAnteriores();

    const arquivo = new File(Paths.cache, nomeDoArquivoCsv(hoje()));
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
