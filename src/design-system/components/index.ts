/**
 * Design system do Tralalá.
 *
 * Regra de uso: tela não importa de `react-native` nem de `@ui/*` direto —
 * importa daqui. Quando o rótulo do cartão precisar mudar de tamanho, muda em
 * um arquivo, não em nove telas.
 */

export { Texto, type TextoProps } from './Texto';
export { Icone, type IconeProps, type NomeDoIcone } from './Icone';
export { Superficie, type SuperficieProps } from './Superficie';
export { BotaoAcao, type BotaoAcaoProps, type IntencaoDoBotao } from './BotaoAcao';
export { Etiqueta, type EtiquetaProps } from './Etiqueta';
export { Secao, type SecaoProps } from './Secao';
export { Campo, type CampoProps } from './Campo';
export { EstadoVazio, type EstadoVazioProps } from './EstadoVazio';
export { LinhaDeLista, type LinhaDeListaProps } from './LinhaDeLista';
export { OpcaoDeMenu, type OpcaoDeMenuProps } from './OpcaoDeMenu';
export { GradeDeOpcoes } from './GradeDeOpcoes';
export { Escolha, type EscolhaProps } from './Escolha';
export { Aviso, type AvisoProps } from './Aviso';
