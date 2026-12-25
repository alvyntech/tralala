/**
 * Tokens do Tralalá — fonte de verdade dos valores crus.
 *
 * O `global.css` espelha estes mesmos valores como utilitários do Tailwind.
 * Aqui ficam os valores literais porque SVG (`react-native-svg`), Reanimated e
 * algumas APIs nativas não aceitam classe, só a cor em si.
 *
 * Origem: docs/design/conventions/brief-design-tralala.md §3 e docs/prd-tralala-v6.md §6 e §9.
 */

/** Cores do personagem das ilustrações (brief §3 — folha de personagem). */
export const personagem = {
  pele: '#F0C08A',
  peleSombra: '#D8A578',
  bochecha: '#E9A98C',
  traco: '#3A2E2A',
  camisa: '#2E7D8F',
  boca: '#B4534F',
} as const;

/** Superfícies e texto do app. */
export const superficie = {
  papel: '#F7F9FA',
  cartao: '#FFFFFF',
  painel: '#FFFFFF',
  tinta: '#22303A',
  tintaFraca: '#61727E',
  tintaTenue: '#8FA3B0',
  linha: '#D7DEE3',
  linhaFraca: '#EAF0F3',
} as const;

/** O que muda na prancha com o alto contraste. O fundo do cartão já é branco. */
export const contraste = {
  papel: '#FFFFFF',
  tinta: '#07090E',
  tintaFraca: '#2B363C',
  linha: '#3D4B53',
} as const;

/** Estados de feedback do modo cuidador. */
export const estado = {
  sucesso: '#1F6B45',
  sucessoSuave: '#E8F4EC',
  atencao: '#9A5B12',
  atencaoSuave: '#FFF4E5',
  perigo: '#B3413A',
  perigoSuave: '#FBECEB',
} as const;

/**
 * Alvos de toque. PRD v7 §5: cartão de pelo menos 2 × 2 cm, com espaçamento, e
 * os outros controles com pelo menos 48 dp. `confortavel` é o padrão dos
 * controles do modo criança, onde a motricidade fina é variável.
 */
export const toque = {
  minimo: 48,
  confortavel: 56,
  /** 2 cm. Decide quais grades o aparelho oferece. */
  cartao: 126,
  /** Toque repetido no mesmo cartão dentro desta janela é ignorado. */
  debounceMs: 300,
} as const;

/**
 * Letra do rótulo, por `TamanhoDoTexto`. O PRD v7 pede 22 px ou mais. É o tamanho
 * desejado: `domain/rotulo.ts` diminui onde a palavra não couber inteira.
 */
export const letraDoRotulo = {
  normal: 22,
  grande: 26,
  maior: 30,
} as const;

/** Raios de canto. */
export const raio = {
  cartao: 20,
  controle: 14,
  painel: 22,
  campo: 12,
  pilula: 999,
} as const;

/** Espaçamento base — escala de 4. */
export const espaco = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/**
 * Durações de animação em ms.
 *
 * PRD §8: "Sem animação longa, som ambiente ou confete competindo com o
 * cartão". Nada aqui passa de 240 ms, e nada no modo criança passa de 140 ms —
 * o movimento existe para confirmar o toque, nunca para chamar atenção.
 */
export const duracao = {
  toque: 90,
  entrada: 140,
  transicao: 200,
  painel: 240,
} as const;

/** Espessura da borda de categoria do cartão (brief §3 — anatomia). */
export const borda = {
  cartao: 5,
  cartaoGrande: 6,
  controle: 2,
  destaque: 3,
} as const;
