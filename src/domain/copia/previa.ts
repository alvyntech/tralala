/**
 * O que o adulto lê sobre uma cópia, e a decisão que protege o lugar das palavras
 * quando o aparelho novo tem outro tamanho.
 */

import type { DataISO, FormatoGrade } from '../tipos';
import { resolverGrade } from '../grade';
import type { Contagens, Manifesto, MotivoDaRecusa } from './manifesto';

export function nomeDoArquivoDeCopia(data: DataISO): string {
  return `tralala-copia-${data}.tralala`;
}

export interface GradesPreservadas {
  readonly manifesto: Manifesto;
  /** Quem passa a ter grade fixa, pelo nome, e quantos cartões por vez. */
  readonly fixadas: readonly { readonly nome: string; readonly porPagina: number }[];
}

/**
 * A grade automática pode dar outro formato no aparelho novo, e aí cada cartão
 * apareceria em outra coluna. Nesse caso o perfil fica com o formato que a criança
 * já conhece, e o adulto troca depois, se quiser.
 */
export function preservarGrades(manifesto: Manifesto, ladoMenorDaTela: number): GradesPreservadas {
  const { perfis, ajustes } = manifesto.tabelas;
  const muda = ajustes.filter(
    ({ grade, gradeEmVigor }) =>
      resolverGrade(grade, ladoMenorDaTela).formato !== gradeEmVigor,
  );
  return {
    manifesto: {
      ...manifesto,
      tabelas: {
        ...manifesto.tabelas,
        ajustes: ajustes.map((a) => (muda.includes(a) ? { ...a, grade: a.gradeEmVigor } : a)),
      },
    },
    fixadas: muda.map(({ perfilId, gradeEmVigor }) => ({
      nome: nomeParaLer(perfis.find(({ id }) => id === perfilId)?.nome ?? ''),
      porPagina: resolverGrade(gradeEmVigor, ladoMenorDaTela).capacidade,
    })),
  };
}

export function nomeParaLer(nome: string): string {
  return nome.trim() || 'Sem nome';
}

const contado = (n: number, um: string, muitos: string) => `${n} ${n === 1 ? um : muitos}`;

/** "2 perfis, 54 cartões, 3 fotos e 1 gravação". */
export function descreverContagens({
  perfis,
  cartoes,
  fotos,
  gravacoes,
}: Omit<Contagens, 'pranchas'>): string {
  return `${contado(perfis, 'perfil', 'perfis')}, ${contado(cartoes, 'cartão', 'cartões')}, ${contado(fotos, 'foto', 'fotos')} e ${contado(gravacoes, 'gravação', 'gravações')}`;
}

export function descreverGradesFixadas({ fixadas }: GradesPreservadas): string | null {
  if (fixadas.length === 0) return null;
  const quem = fixadas.map(({ nome, porPagina }) => `${nome}: ${porPagina}`).join(', ');
  return `Este aparelho mostraria outra quantidade de cartões por vez. Vamos manter a do aparelho antigo (${quem}), para nenhuma palavra mudar de lugar. Você pode trocar em Ajustes.`;
}

/**
 * O tablet oferece grades que o celular não oferece. A cópia mantém a grade, para
 * nenhuma palavra mudar de lugar, mas o adulto precisa saber do tamanho antes de
 * trocar tudo. O automático fica de fora: é a grade que este aparelho já usaria.
 */
export function descreverGradesApertadas(
  { manifesto }: GradesPreservadas,
  formatosDoAparelho: readonly FormatoGrade[],
): string | null {
  const { perfis, ajustes } = manifesto.tabelas;
  const quem = ajustes
    .filter(({ grade }) => grade !== 'auto' && !formatosDoAparelho.includes(grade))
    .map(({ perfilId, grade }) => {
      const nome = nomeParaLer(perfis.find(({ id }) => id === perfilId)?.nome ?? '');
      return `${nome}: ${resolverGrade(grade, 0).capacidade} por vez`;
    });
  if (quem.length === 0) return null;
  return `Neste aparelho, os cartões podem ficar com menos de 2 cm, difíceis de acertar (${quem.join(', ')}). Para ter cartões maiores, escolha outra grade em Ajustes.`;
}

/** `null` quando não faltou nada. */
export function descreverAusentes(quantas: number): string | null {
  if (quantas === 0) return null;
  return quantas === 1
    ? '1 foto ou gravação não foi encontrada e ficou de fora. O cartão dela está na cópia.'
    : `${quantas} fotos ou gravações não foram encontradas e ficaram de fora. Os cartões delas estão na cópia.`;
}

export function explicarRecusa(motivo: MotivoDaRecusa): string {
  switch (motivo) {
    case 'nao-e-copia':
      return 'Este arquivo não é uma cópia do Tralalá. Procure um que termine em .tralala.';
    case 'versao-nova':
      return 'Esta cópia foi feita por um Tralalá mais novo. Atualize o app neste aparelho e tente de novo.';
    case 'danificada':
      return 'Esta cópia está incompleta ou danificada. Tente receber ou baixar o arquivo de novo.';
    case 'sem-espaco':
      return 'Falta espaço neste aparelho. Libere um pouco e tente de novo.';
    case 'grande-demais':
      return 'As fotos e gravações passaram do tamanho que cabe em uma cópia.';
  }
}
