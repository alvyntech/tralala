/**
 * Design system do Tralalá.
 *
 * Regra de uso: tela não importa de `react-native` nem de `@ui/*` direto —
 * importa daqui. Quando o rótulo do cartão precisar mudar de tamanho, muda em
 * um arquivo, não em nove telas.
 */

export { Texto, type TextoProps } from './Texto';
export { Superficie, type SuperficieProps } from './Superficie';
export { BotaoAcao, type BotaoAcaoProps, type IntencaoDoBotao } from './BotaoAcao';
export { Etiqueta, type EtiquetaProps } from './Etiqueta';
export { Secao, type SecaoProps } from './Secao';
export { Campo, type CampoProps } from './Campo';
export { BarraDeProporcao, type BarraDeProporcaoProps } from './BarraDeProporcao';
export { EstadoVazio, type EstadoVazioProps } from './EstadoVazio';
export { LinhaDeLista, type LinhaDeListaProps } from './LinhaDeLista';
