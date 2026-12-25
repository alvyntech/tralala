/**
 * Tradutores entre linha do banco e tipo do domínio.
 *
 * Existe para que nenhuma tela precise saber que `arte_tipo` e `arte_uri` são
 * duas colunas. Do lado de fora é só `arte: { tipo, ... }`.
 */

import { FORMATOS_DISPONIVEIS } from '@/domain/grade';
import type {
  Ajustes,
  Cartao,
  Categoria,
  FonteDaArte,
  Perfil,
  PreferenciaGrade,
  Voz,
} from '@/domain/tipos';
import type { AjustesLinha, CartaoLinha, PerfilLinha } from './db/schema';

const CATEGORIAS_VALIDAS: readonly Categoria[] = [
  'necessidades',
  'emocoes',
  'diaadia',
  'nucleo',
  'personalizados',
];

function paraCategoria(valor: string): Categoria {
  return CATEGORIAS_VALIDAS.includes(valor as Categoria) ? (valor as Categoria) : 'personalizados';
}

function paraArte(linha: CartaoLinha): FonteDaArte {
  if (linha.arteTipo === 'foto' && linha.arteUri) {
    return { tipo: 'foto', uri: linha.arteUri };
  }
  return { tipo: 'ilustracao', conceito: linha.conceito };
}

function paraVoz(linha: CartaoLinha): Voz {
  if (linha.vozTipo === 'gravada' && linha.vozUri) {
    return { tipo: 'gravada', uri: linha.vozUri };
  }
  return { tipo: 'sintetizada' };
}

export function paraCartao(linha: CartaoLinha): Cartao {
  return {
    id: linha.id,
    conceito: linha.conceito,
    rotulo: linha.rotulo,
    categoria: paraCategoria(linha.categoria),
    arte: paraArte(linha),
    voz: paraVoz(linha),
    posicao: linha.posicao,
    oculto: linha.oculto,
    basico: linha.basico,
    personalizado: linha.personalizado,
  };
}

export function paraPerfil(linha: PerfilLinha): Perfil {
  return {
    id: linha.id,
    nome: linha.nome,
    avatar: linha.avatar,
    criadoEm: linha.criadoEm,
  };
}

export function paraGrade(valor: string | undefined): PreferenciaGrade {
  return FORMATOS_DISPONIVEIS.find((formato) => formato === valor) ?? 'auto';
}

export function paraAjustes(linha: AjustesLinha, pinDefinido: boolean): Ajustes {
  return {
    grade: paraGrade(linha.grade),
    // Guardado como inteiro (95) para não depender de float no SQLite.
    velocidadeVoz: linha.velocidadeVoz / 100,
    tomVoz: linha.tomVoz / 100,
    tamanhoDaFrase: linha.tamanhoDaFrase,
    reduzirMovimento: linha.reduzirMovimento,
    pinDefinido,
  };
}

export const AJUSTES_PADRAO: Ajustes = {
  grade: 'auto',
  velocidadeVoz: 0.95,
  tomVoz: 1,
  tamanhoDaFrase: 4,
  reduzirMovimento: false,
  pinDefinido: false,
};
