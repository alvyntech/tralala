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

/**
 * Quem aparece nos desenhos da prancha. Uma prancha usa um só, e `original` é o menino
 * de sempre (ADR 0003).
 */
export type Personagem = 'original' | 'teo' | 'lia' | 'dani';

/** Origem do desenho que aparece no cartão. */
export type FonteDaArte =
  /** Ilustração embarcada, desenhada em SVG e resolvida pelo conceito. */
  | { readonly tipo: 'ilustracao'; readonly conceito: Conceito }
  /** Foto tirada pela família (RF07). Caminho local, nunca sai do aparelho. */
  | { readonly tipo: 'foto'; readonly uri: string };

/** A escolha guardada no cartão. Quem decide o som que toca é `voz.ts`. */
export type Voz =
  /** Sem gravação: usa o áudio embarcado ou o motor de voz do aparelho, offline. */
  | { readonly tipo: 'sintetizada' }
  /** Áudio gravado pela família (RF09). */
  | { readonly tipo: 'gravada'; readonly uri: string };

export interface Cartao {
  readonly id: string;
  readonly conceito: Conceito;
  /** Texto falado e exibido. Em caixa alta (IL6). */
  readonly rotulo: string;
  readonly categoria: Categoria;
  readonly arte: FonteDaArte;
  readonly voz: Voz;
  /**
   * Lugar fixo dentro da prancha, a partir de 0. Um cartão nunca muda de lugar
   * sozinho, e dois cartões da mesma prancha nunca dividem um lugar.
   */
  readonly posicao: number;
  /** Cartão oculto continua existindo e guarda o lugar; só não aparece (RF08). */
  readonly oculto: boolean;
  /**
   * Necessidade básica: comer, beber, banheiro, dor, dormir, ajuda.
   * Marca herdada da v6 e preservada no banco; não decide se o cartão fala.
   */
  readonly basico: boolean;
  /** Criado pela família. */
  readonly personalizado: boolean;
}

export interface Prancha {
  readonly id: string;
  /** Nome curto que aparece no botão dela. */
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

/** Formatos de grade suportados, em colunas x linhas (PRD v7, RF01). */
export type FormatoGrade = '2x2' | '2x3' | '2x4' | '3x3' | '3x4' | '4x4' | '6x4';

/** `auto` decide pelo tamanho da tela; o resto é escolha explícita do cuidador. */
export type PreferenciaGrade = FormatoGrade | 'auto';

/** Tamanho do rótulo do cartão. O cartão não muda de tamanho nem de lugar. */
export type TamanhoDoTexto = 'normal' | 'grande' | 'maior';

export interface Ajustes {
  readonly grade: PreferenciaGrade;
  /** Velocidade da fala, entre 0.5 e 1.4. */
  readonly velocidadeVoz: number;
  /** Tom da voz do aparelho, entre 0.8 e 1.2. Não muda áudio pronto. */
  readonly tomVoz: number;
  /** PIN do modo cuidador guardado como hash (RF12). */
  readonly pinDefinido: boolean;
  /** Máximo de cartões na tira de frase. */
  readonly tamanhoDaFrase: number;
  /** Respeitar a preferência de "reduzir movimento" do sistema. */
  readonly reduzirMovimento: boolean;
  /** Desligada, tocar no cartão não fala. A frase continua falando. */
  readonly vozAoTocar: boolean;
  /** Reforça texto, bordas e fundo da prancha, no mesmo matiz de cada categoria. */
  readonly altoContraste: boolean;
  /** Tira relevo e cor da prancha. A borda continua na cor da categoria. */
  readonly visualDiscreto: boolean;
  readonly tamanhoDoTexto: TamanhoDoTexto;
  /** Quem aparece nos desenhos. Só muda quando o adulto confirma. */
  readonly personagem: Personagem;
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

/** O que as telas mostram do registro: a palavra e os dias, sem contagem. */
export interface PalavraNoRegistro {
  readonly conceito: Conceito;
  readonly rotulo: string;
  /** Dias em que ela apareceu, do mais recente para o mais antigo. */
  readonly dias: readonly DataISO[];
}

/** Consolidado de um cartão desde o início. As contagens só saem no CSV. */
export interface UsoDoCartao {
  readonly conceito: Conceito;
  readonly rotulo: string;
  readonly toques: number;
  /** Dias DISTINTOS de uso. Só informa o cuidador; não muda o que o cartão faz. */
  readonly diasDistintos: number;
}
