/** Em quantas colunas o painel do cuidador se arruma. */

/** A largura, em dp, a partir da qual duas opções cabem lado a lado sem apertar o texto. */
const LARGURA_PARA_DUAS = 600;

/**
 * Com a letra do sistema ampliada, o texto precisa de mais largura: a conta divide a
 * tela por ela, e o tablet volta a uma coluna quando o texto ficaria espremido.
 */
export function colunasDoMenu(largura: number, escalaDaLetra: number): 1 | 2 {
  return largura / Math.max(1, escalaDaLetra) >= LARGURA_PARA_DUAS ? 2 : 1;
}

export function emLinhas<T>(itens: readonly T[], colunas: number): T[][] {
  return Array.from({ length: Math.ceil(itens.length / colunas) }, (_, linha) =>
    itens.slice(linha * colunas, (linha + 1) * colunas),
  );
}
