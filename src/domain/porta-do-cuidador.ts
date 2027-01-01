/**
 * Quem pode ver a área do cuidador (PRD v7, RF06 e RF08).
 *
 * O cadeado da prancha não é o único caminho até ela: um link `tralala://cuidador/ajustes`
 * chega direto na tela. Por isso quem decide é a porta, e não o botão que levou até
 * lá. O adulto passa pela barreira uma vez e a porta fica aberta até ele voltar para
 * a prancha.
 *
 * Ir para segundo plano não é um acontecimento daqui, de propósito: a câmera, a
 * galeria, o seletor de arquivo e a folha de compartilhamento tiram o app da frente,
 * e fechar a porta nessa hora perderia o cartão que o adulto está fazendo.
 */

export type Porta =
  /** Ninguém pediu para entrar. */
  | 'fechada'
  /** A barreira está na tela da prancha, à espera do adulto. */
  | 'perguntando'
  /** O adulto respondeu e está na área dele. */
  | 'aberta';

export type AcontecimentoDaPorta =
  /** Tocou no cadeado. */
  | 'pediu-para-entrar'
  /** Uma tela do cuidador veio para a frente, por qualquer caminho. */
  | 'chegou-ao-cuidador'
  /** Acertou o PIN ou a pergunta. */
  | 'respondeu-a-barreira'
  | 'desistiu'
  /** A prancha da criança veio para a frente. */
  | 'chegou-a-prancha';

export function moverPorta(porta: Porta, acontecimento: AcontecimentoDaPorta): Porta {
  switch (acontecimento) {
    case 'pediu-para-entrar':
      return 'perguntando';
    case 'chegou-ao-cuidador':
      return porta === 'aberta' ? 'aberta' : 'perguntando';
    case 'respondeu-a-barreira':
      // Uma resposta que chega depois da desistência não abre nada.
      return porta === 'perguntando' ? 'aberta' : porta;
    case 'desistiu':
      return 'fechada';
    case 'chegou-a-prancha':
      // Quem veio de um link chega aqui com a pergunta feita: ela continua.
      return porta === 'aberta' ? 'fechada' : porta;
  }
}
