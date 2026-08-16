/**
 * Tipos do domínio do Tralalá.
 *
 * Regra de ouro herdada do PRD §5: uma prancha referencia o CONCEITO, nunca o
 * caminho de um arquivo de imagem. Trocar o desenho de um cartão não deve
 * tocar em nenhuma prancha.
 */

export type Categoria =
  | 'necessidades'
  | 'emocoes'
  | 'diaadia'
  | 'nucleo'
  | 'personalizados';

/** Identificador estável do que o cartão quer dizer. Ex.: 'escovar-dentes'. */
export type Conceito = string;

/** Data no formato ISO curto, `AAAA-MM-DD`. Sempre no fuso do aparelho. */
export type DataISO = string;

/** Origem do desenho que aparece no cartão. */
export type FonteDaArte =
  /** Ilustração embarcada, desenhada em SVG e resolvida pelo conceito. */
  | { readonly tipo: 'ilustracao'; readonly conceito: Conceito }
  /** Foto tirada pela família (RF07). Caminho local, nunca sai do aparelho. */
  | { readonly tipo: 'foto'; readonly uri: string };

/** Como o cartão fala. */
export type Voz =
  /** Motor de voz do aparelho, offline (RF10). */
  | { readonly tipo: 'sintetizada' }
  /** Áudio gravado pela família (RF09, exige assinatura). */
  | { readonly tipo: 'gravada'; readonly uri: string };

export interface Cartao {
  readonly id: string;
  readonly conceito: Conceito;
  /** Texto falado e exibido. Em caixa alta (IL6). */
  readonly rotulo: string;
  readonly categoria: Categoria;
  readonly arte: FonteDaArte;
  readonly voz: Voz;
  /** Posição fixa dentro da prancha. Um cartão nunca muda de lugar sozinho. */
  readonly ordem: number;
  /** Cartão oculto continua existindo, só não aparece no modo criança (RF08). */
  readonly oculto: boolean;
  /**
   * Necessidade básica (MO3): comer, beber, banheiro, dor, dormir, ajuda.
   * Estes seis nunca são bloqueados, em nenhum plano.
   */
  readonly basico: boolean;
  /** Criado pela família. Nunca é apagado num downgrade (MO8). */
  readonly personalizado: boolean;
}

export interface Prancha {
  readonly id: string;
  /** Nome curto que aparece na barra inferior. */
  readonly nome: string;
  readonly categoria: Categoria;
  readonly ordem: number;
  readonly cartoes: readonly Cartao[];
}

export interface Perfil {
  readonly id: string;
  readonly nome: string;
  /** Conceito de ilustração usado como avatar, ou uri de foto. */
  readonly avatar: string | null;
  readonly criadoEm: string;
}

/** Formatos de grade suportados (RF02). */
export type FormatoGrade = '2x2' | '2x3' | '3x3';

/** `auto` decide pelo tamanho da tela; o resto é escolha explícita do cuidador. */
export type PreferenciaGrade = FormatoGrade | 'auto';

export interface Ajustes {
  readonly grade: PreferenciaGrade;
  /** Velocidade da fala, entre 0.5 e 1.4. */
  readonly velocidadeVoz: number;
  /** Tom da voz, entre 0.8 e 1.2. */
  readonly tomVoz: number;
  /** PIN do modo cuidador guardado como hash (RF12). */
  readonly pinDefinido: boolean;
  /** Máximo de cartões na tira de frase. */
  readonly tamanhoDaFrase: number;
  /** Respeitar a preferência de "reduzir movimento" do sistema. */
  readonly reduzirMovimento: boolean;
}

/** Uma anotação do cuidador: o que a criança quis pedir e não tinha cartão (RF22). */
export interface PalavraQueFaltou {
  readonly id: string;
  readonly texto: string;
  readonly data: DataISO;
}

/** Contagem de toques de um cartão em um dia (RF20). */
export interface ToquesNoDia {
  readonly conceito: Conceito;
  readonly data: DataISO;
  readonly toques: number;
}

/** Consolidado de um cartão desde o início. */
export interface UsoDoCartao {
  readonly conceito: Conceito;
  readonly rotulo: string;
  readonly toques: number;
  /** Dias DISTINTOS de uso — é isto que libera o cartão para sempre (§6.2). */
  readonly diasDistintos: number;
  readonly livreParaSempre: boolean;
}

/** Situação da assinatura (§6.1). */
export type SituacaoDoPlano =
  /** Primeiro mês, tudo liberado, sem cartão de crédito (MO1). */
  | { readonly tipo: 'periodo-gratuito'; readonly terminaEm: DataISO; readonly diasRestantes: number }
  /** Assinatura ativa: cartões e pranchas ilimitados (MO4). */
  | { readonly tipo: 'assinante'; readonly renovaEm: DataISO | null }
  /** Falha de pagamento dentro do período de tolerância (MO9). Nada é restrito. */
  | { readonly tipo: 'tolerancia'; readonly terminaEm: DataISO }
  /** Fim do período gratuito sem assinatura: vale o vocabulário conquistado. */
  | { readonly tipo: 'gratuito' };

/** Por que um cartão está liberado — usado nos textos do modo cuidador. */
export type MotivoDeAcesso =
  | 'periodo-gratuito'
  | 'assinatura'
  | 'tolerancia'
  | 'necessidade-basica'
  | 'vocabulario-conquistado'
  | 'personalizado'
  | 'bloqueado';

export interface AcessoAoCartao {
  readonly liberado: boolean;
  readonly motivo: MotivoDeAcesso;
}
