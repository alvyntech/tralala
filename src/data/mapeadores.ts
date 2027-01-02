/**
 * Tradutores entre linha do banco e tipo do domínio.
 *
 * Existe para que nenhuma tela precise saber que `arte_tipo` e `arte_uri` são
 * duas colunas. Do lado de fora é só `arte: { tipo, ... }`.
 */

import { conceitoDoDesenho } from '@/domain/catalogo';
import { FORMATOS_DISPONIVEIS } from '@/domain/grade';
import { paraPersonagem } from '@/domain/personagem';
import { TAMANHOS_DO_TEXTO } from '@/domain/rotulo';
import { VELOCIDADE_PADRAO } from '@/domain/voz';
import type {
  Ajustes,
  Cartao,
  Categoria,
  FonteDaArte,
  Perfil,
  PreferenciaGrade,
  TamanhoDoTexto,
  Voz,
} from '@/domain/tipos';
import type { AjustesLinha, CartaoLinha, PerfilLinha } from './db/schema';
import { uriDaMidia, uriSeExistir } from './midia';

const CATEGORIAS_VALIDAS: readonly Categoria[] = [
  'necessidades',
  'emocoes',
  'diaadia',
  'nucleo',
  'personalizados',
];

export function paraCategoria(valor: string): Categoria {
  return CATEGORIAS_VALIDAS.includes(valor as Categoria) ? (valor as Categoria) : 'personalizados';
}

/**
 * Foto ou gravação cujo arquivo sumiu vira o desenho do conceito e a voz que o
 * cartão tem sem gravação: ele nunca fica mudo. A referência continua no banco.
 */
function paraArte(linha: CartaoLinha): FonteDaArte {
  if (linha.arteTipo === 'foto' && linha.arteUri) {
    const uri = uriSeExistir(linha.arteUri);
    if (uri) return { tipo: 'foto', uri };
  }
  return { tipo: 'ilustracao', conceito: conceitoDoDesenho(linha) };
}

function paraVoz(linha: CartaoLinha): Voz {
  if (linha.vozTipo === 'gravada' && linha.vozUri) {
    const uri = uriSeExistir(linha.vozUri);
    if (uri) return { tipo: 'gravada', uri };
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
    avatar: linha.avatar && uriDaMidia(linha.avatar),
    criadoEm: linha.criadoEm,
  };
}

export function paraGrade(valor: string | undefined): PreferenciaGrade {
  return FORMATOS_DISPONIVEIS.find((formato) => formato === valor) ?? 'auto';
}

export function paraTamanhoDoTexto(valor: string | undefined): TamanhoDoTexto {
  return TAMANHOS_DO_TEXTO.find((tamanho) => tamanho === valor) ?? 'normal';
}

export function paraAjustes(linha: AjustesLinha, pinDefinido: boolean): Ajustes {
  return {
    grade: paraGrade(linha.grade),
    // Guardado como inteiro (95) para não depender de float no SQLite.
    velocidadeVoz: linha.velocidadeVoz / 100,
    tomVoz: linha.tomVoz / 100,
    tamanhoDaFrase: linha.tamanhoDaFrase,
    reduzirMovimento: linha.reduzirMovimento,
    vozAoTocar: linha.vozAoTocar,
    altoContraste: linha.altoContraste,
    visualDiscreto: linha.visualDiscreto,
    tamanhoDoTexto: paraTamanhoDoTexto(linha.tamanhoDoTexto),
    personagem: paraPersonagem(linha.personagem),
    pinDefinido,
  };
}

/**
 * O mesmo que os padrões das colunas: vale para o perfil que ainda não tem linha.
 * O que um perfil novo começa ligando está em `criarAjustes`.
 */
export const AJUSTES_PADRAO: Ajustes = {
  grade: 'auto',
  velocidadeVoz: VELOCIDADE_PADRAO,
  tomVoz: 1,
  tamanhoDaFrase: 4,
  reduzirMovimento: false,
  vozAoTocar: true,
  altoContraste: false,
  visualDiscreto: false,
  tamanhoDoTexto: 'normal',
  personagem: 'original',
  pinDefinido: false,
};
