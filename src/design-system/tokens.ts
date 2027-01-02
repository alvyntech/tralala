/**
 * Tokens do Tralalá — fonte de verdade dos valores crus.
 *
 * O `global.css` espelha estes mesmos valores como utilitários do Tailwind.
 * Aqui ficam os valores literais porque SVG (`react-native-svg`), Reanimated e
 * algumas APIs nativas não aceitam classe, só a cor em si.
 *
 * Origem: docs/design/conventions/brief-design-tralala.md §3, docs/prd-tralala-v7.md §5 e
 * `docs/prototype/src/prancha.css`, de onde vêm superfícies, ação, raios e relevo.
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
  papel: '#F6F7FC',
  cartao: '#FFFFFF',
  painel: '#FFFFFF',
  /** Fundo de botão secundário e de bloco de apoio. */
  neutro: '#F0F2F8',
  tinta: '#202842',
  tintaFraca: '#556077',
  /** A mais clara que ainda se lê (4,5:1) sobre papel, cartão e neutro. */
  tintaTenue: '#636D86',
  linha: '#E2E5EF',
  linhaFraca: '#EDEFF6',
  /** Por cima da prancha, atrás da pergunta ao adulto. */
  veu: 'rgba(32, 40, 66, 0.6)',
} as const;

/**
 * A cor do que se aciona: botão principal e opção escolhida. Não é cor de
 * categoria. O roxo da prancha Falar é parecido, mas só quer dizer "Falar".
 */
export const acao = {
  forte: '#5845BD',
  sobreForte: '#FFFFFF',
  suave: '#EEEBFF',
  /** Na prancha, com o alto contraste ligado. */
  contraste: '#382762',
} as const;

/** O que muda na prancha com o alto contraste. O fundo do cartão já é branco. */
export const contraste = {
  papel: '#FFFFFF',
  tinta: '#07090E',
  tintaFraca: '#2B363C',
  linha: '#3D4B53',
} as const;

/**
 * O que muda na prancha com o visual discreto: menos cor, cantos menos redondos e nenhum
 * relevo. A cor da borda fica, porque é por ela que a criança acha a categoria. Com o alto
 * contraste junto, vale o fundo dele.
 */
export const discreto = {
  papel: '#FAFBFD',
  raio: 12,
  raioDaFaixa: 14,
  /** Espessura da borda do cartão, sem e com o alto contraste. */
  borda: 3,
  bordaEmContraste: 4,
  /** Os dois tons da marca e dos símbolos, no lugar das cores. */
  cinza: '#636D86',
  cinzaClaro: '#A3ABBF',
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
 * A família embutida no app pelo `expo-font` (`app.json`), nos pesos 400, 700, 800 e
 * 900. Outro peso cai no mais próximo. O que não está no arquivo, como emoji, sai na
 * letra do sistema.
 */
export const fonte = { familia: 'Nunito' } as const;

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
  cartao: 24,
  controle: 17,
  painel: 24,
  campo: 15,
  pilula: 999,
} as const;

/**
 * Altura da base sólida que faz o cartão e o botão de prancha parecerem teclas, em
 * dp. Sem desfoque: é a borda de baixo mais grossa, não uma sombra. Ela ocupa
 * altura: quem a usar soma o valor em `features/prancha/medidas.ts`.
 */
export const relevo = {
  cartao: 4,
  botao: 3,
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
  toque: 100,
  entrada: 140,
  transicao: 200,
  painel: 240,
} as const;

/** Espessuras de borda. A do cartão leva a cor da categoria (brief §3 — anatomia). */
export const borda = {
  cartao: 4,
  /** Com o alto contraste. */
  cartaoGrande: 6,
  /** O que a borda do cartão tocado cresce para dentro, enquanto ele está destacado. */
  anelDoCartao: 3,
  controle: 2,
  destaque: 3,
} as const;
