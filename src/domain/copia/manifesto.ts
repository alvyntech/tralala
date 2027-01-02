/**
 * O manifesto da cópia completa (PRD v7, RF04): tudo o que o banco guarda, menos o
 * PIN e a tabela `plano`, mais a lista das fotos e gravações que vão no arquivo.
 *
 * Quem lê desconfia de tudo. O arquivo passou por outros apps e pode ter chegado
 * pela metade, e trocar os cartões de uma criança por dados quebrados é pior do que
 * recusar. Cada campo é conferido, e o que não é conhecido fica de fora.
 */

import { FORMATOS_DISPONIVEIS } from '../grade';
import { PERSONAGENS } from '../personagem';
import { TAMANHOS_DO_TEXTO } from '../rotulo';
import type { Categoria, FormatoGrade, PreferenciaGrade } from '../tipos';

export const FORMATO_DA_COPIA = 'tralala';

/**
 * Suba o número quando um app antigo não puder mais ler o arquivo direito, e
 * continue aceitando os anteriores. Coluna nova no banco também precisa entrar
 * aqui, senão se perde na troca de aparelho. Se ela tem um valor padrão, use
 * `ouPadrao`: a cópia feita antes dela continua valendo, com o mesmo número.
 */
export const VERSAO_DA_COPIA = 1;

export type MotivoDaRecusa =
  /** Outro arquivo qualquer. */
  | 'nao-e-copia'
  /** Feita por um app mais novo que este. */
  | 'versao-nova'
  /** Incompleta, alterada ou com dados que não combinam. */
  | 'danificada'
  | 'sem-espaco'
  /** Não cabe no formato do arquivo. */
  | 'grande-demais';

export class Recusa extends Error {
  constructor(
    readonly motivo: MotivoDaRecusa,
    /** Para quem desenvolve. O adulto lê `explicarRecusa`. */
    detalhe = '',
  ) {
    super(`${motivo}: ${detalhe}`);
  }
}

function recusar(detalhe: string): never {
  throw new Recusa('danificada', detalhe);
}

/* ── Leitores de campo ───────────────────────────────────────────────────── */

type Leitor<T> = (valor: unknown, onde: string) => T;

const texto: Leitor<string> = (valor, onde) =>
  typeof valor === 'string' ? valor : recusar(`${onde} não é texto`);

const preenchido: Leitor<string> = (valor, onde) =>
  texto(valor, onde).length > 0 ? (valor as string) : recusar(`${onde} vazio`);

const booleano: Leitor<boolean> = (valor, onde) =>
  typeof valor === 'boolean' ? valor : recusar(`${onde} não é sim ou não`);

const inteiro =
  (minimo: number, maximo: number = Number.MAX_SAFE_INTEGER): Leitor<number> =>
  (valor, onde) =>
    Number.isSafeInteger(valor) && (valor as number) >= minimo && (valor as number) <= maximo
      ? (valor as number)
      : recusar(`${onde} fora do esperado`);

const umDe =
  <T extends string>(opcoes: readonly T[]): Leitor<T> =>
  (valor, onde) =>
    opcoes.find((opcao) => opcao === valor) ?? recusar(`${onde} desconhecido`);

const ouNada =
  <T>(leitor: Leitor<T>): Leitor<T | null> =>
  (valor, onde) =>
    valor === null ? null : leitor(valor, onde);

/** Para campo que as primeiras cópias não têm. Presente e errado, recusa igual. */
const ouPadrao =
  <T>(leitor: Leitor<T>, padrao: T): Leitor<T> =>
  (valor, onde) =>
    valor === undefined ? padrao : leitor(valor, onde);

const casa =
  (padrao: RegExp): Leitor<string> =>
  (valor, onde) =>
    padrao.test(texto(valor, onde)) ? (valor as string) : recusar(`${onde} fora do padrão`);

/** `AAAA-MM-DD` que existe no calendário. */
const dia: Leitor<string> = (valor, onde) => {
  const data = casa(/^\d{4}-\d{2}-\d{2}$/)(valor, onde);
  const instante = new Date(`${data}T00:00:00Z`);
  const existe = !Number.isNaN(instante.getTime()) && instante.toISOString().startsWith(data);
  return existe ? data : recusar(`${onde} não existe`);
};

const instante: Leitor<string> = (valor, onde) =>
  Number.isNaN(Date.parse(texto(valor, onde))) ? recusar(`${onde} inválido`) : (valor as string);

const lista =
  <T>(leitor: Leitor<T>): Leitor<readonly T[]> =>
  (valor, onde) =>
    Array.isArray(valor)
      ? valor.map((item, i) => leitor(item, `${onde}[${i}]`))
      : recusar(`${onde} não é lista`);

const objeto =
  <C extends Record<string, Leitor<unknown>>>(
    campos: C,
  ): Leitor<{ readonly [K in keyof C]: ReturnType<C[K]> }> =>
  (valor, onde) => {
    if (typeof valor !== 'object' || valor === null) return recusar(`${onde} não é objeto`);
    return Object.fromEntries(
      Object.entries(campos).map(([nome, leitor]) => [
        nome,
        leitor((valor as Record<string, unknown>)[nome], `${onde}.${nome}`),
      ]),
    ) as { readonly [K in keyof C]: ReturnType<C[K]> };
  };

/* ── O formato ───────────────────────────────────────────────────────────── */

const CATEGORIAS: readonly Categoria[] = [
  'necessidades',
  'emocoes',
  'diaadia',
  'nucleo',
  'personalizados',
];
const GRADES: readonly PreferenciaGrade[] = ['auto', ...FORMATOS_DISPONIVEIS];

/**
 * A tela monta todas as páginas até o último cartão. Uma posição absurda faria a
 * prancha abrir com milhões de páginas vazias.
 */
const MAIOR_POSICAO = 9999;

/** Só o nome que esta versão escreve. Não há como apontar para fora do pacote. */
const nomeDeMidia = casa(/^midias\/[0-9]+\.[a-z0-9]{1,5}$/);

const contagens = objeto({
  perfis: inteiro(1),
  pranchas: inteiro(1),
  cartoes: inteiro(0),
  fotos: inteiro(0),
  gravacoes: inteiro(0),
});

const midia = objeto({
  nome: nomeDeMidia,
  tipo: umDe(['foto', 'gravacao']),
  tamanho: inteiro(1),
  /** CRC-32 do conteúdo. */
  soma: inteiro(0, 0xffffffff),
});

const tabelas = objeto({
  perfis: lista(
    objeto({
      id: preenchido,
      nome: texto,
      /** Conceito do desenho. Quando é foto, fica em `fotoDoAvatar`. */
      avatar: ouNada(texto),
      fotoDoAvatar: ouNada(nomeDeMidia),
      criadoEm: preenchido,
    }),
  ),
  pranchas: lista(
    objeto({
      id: preenchido,
      perfilId: preenchido,
      nome: texto,
      categoria: umDe(CATEGORIAS),
      ordem: inteiro(0),
    }),
  ),
  cartoes: lista(
    objeto({
      id: preenchido,
      pranchaId: preenchido,
      conceito: preenchido,
      rotulo: texto,
      categoria: umDe(CATEGORIAS),
      foto: ouNada(nomeDeMidia),
      gravacao: ouNada(nomeDeMidia),
      ordem: inteiro(0),
      posicao: inteiro(0, MAIOR_POSICAO),
      oculto: booleano,
      basico: booleano,
      personalizado: booleano,
    }),
  ),
  ajustes: lista(
    objeto({
      perfilId: preenchido,
      grade: umDe(GRADES),
      /** O que a criança via no aparelho de origem, mesmo com a grade automática. */
      gradeEmVigor: umDe<FormatoGrade>(FORMATOS_DISPONIVEIS),
      velocidadeVoz: inteiro(50, 140),
      tomVoz: inteiro(80, 120),
      tamanhoDaFrase: inteiro(2, 8),
      reduzirMovimento: booleano,
      vozAoTocar: ouPadrao(booleano, true),
      altoContraste: ouPadrao(booleano, false),
      visualDiscreto: ouPadrao(booleano, false),
      tamanhoDoTexto: ouPadrao(umDe(TAMANHOS_DO_TEXTO), 'normal'),
      personagem: ouPadrao(umDe(PERSONAGENS), 'original'),
    }),
  ),
  usoDiario: lista(
    objeto({ perfilId: preenchido, conceito: preenchido, data: dia, toques: inteiro(0) }),
  ),
  frasesDiarias: lista(objeto({ perfilId: preenchido, data: dia, frases: inteiro(0) })),
  palavrasQueFaltaram: lista(
    objeto({ id: preenchido, perfilId: preenchido, texto, data: dia }),
  ),
  /** O que o app já fez em cada perfil, como a entrega das palavras novas. */
  marcas: lista(objeto({ perfilId: preenchido, nome: preenchido, valor: texto })),
});

const corpo = objeto({
  criadaEm: instante,
  versaoDoApp: texto,
  contagens,
  /** Fotos e gravações que já não estavam no aparelho de origem. */
  midiasAusentes: inteiro(0),
  perfilAtivo: preenchido,
  tabelas,
  midias: lista(midia),
});

export type Contagens = ReturnType<typeof contagens>;
export type MidiaDaCopia = ReturnType<typeof midia>;
export type TabelasDaCopia = ReturnType<typeof tabelas>;
export type Manifesto = ReturnType<typeof corpo> & {
  readonly formato: typeof FORMATO_DA_COPIA;
  readonly versao: typeof VERSAO_DA_COPIA;
};

/* ── Leitura ─────────────────────────────────────────────────────────────── */

/** Confere o manifesto inteiro. Lança `Recusa` no primeiro problema. */
export function lerManifesto(bruto: unknown): Manifesto {
  const { formato, versao } = (bruto ?? {}) as Record<string, unknown>;
  if (formato !== FORMATO_DA_COPIA) throw new Recusa('nao-e-copia', 'formato');
  if (Number.isSafeInteger(versao) && (versao as number) > VERSAO_DA_COPIA) {
    throw new Recusa('versao-nova', String(versao));
  }
  if (versao !== VERSAO_DA_COPIA) recusar('versao');

  const lido = corpo(bruto, 'copia');
  conferirReferencias(lido.tabelas, lido.perfilAtivo);
  conferirMidias(lido.tabelas, lido.midias);

  const reais = contar(lido.tabelas, lido.midias);
  const chaves = Object.keys(reais) as (keyof Contagens)[];
  if (chaves.some((chave) => reais[chave] !== lido.contagens[chave])) recusar('contagens');

  return { formato: FORMATO_DA_COPIA, versao: VERSAO_DA_COPIA, ...lido };
}

export function contar(
  { perfis, pranchas, cartoes }: TabelasDaCopia,
  midias: readonly MidiaDaCopia[],
): Contagens {
  const fotos = midias.filter(({ tipo }) => tipo === 'foto').length;
  return {
    perfis: perfis.length,
    pranchas: pranchas.length,
    cartoes: cartoes.length,
    fotos,
    gravacoes: midias.length - fotos,
  };
}

/** O conjunto das chaves, recusando a que se repete. */
function semRepetir(chaves: readonly string[], onde: string): ReadonlySet<string> {
  const vistas = new Set(chaves);
  return vistas.size === chaves.length ? vistas : recusar(`${onde} repetido`);
}

/** Chave de várias colunas. Em JSON, para "a,b" + "c" não virar "a" + "b,c". */
const chave = (...partes: readonly (string | number)[]) => JSON.stringify(partes);

function conferirReferencias(t: TabelasDaCopia, perfilAtivo: string): void {
  const perfis = semRepetir(t.perfis.map(({ id }) => id), 'perfil');
  const pranchas = semRepetir(t.pranchas.map(({ id }) => id), 'prancha');
  semRepetir(t.cartoes.map(({ id }) => id), 'cartão');
  semRepetir(t.palavrasQueFaltaram.map(({ id }) => id), 'palavra que faltou');
  semRepetir(t.cartoes.map((c) => chave(c.pranchaId, c.posicao)), 'lugar');
  semRepetir(t.usoDiario.map((u) => chave(u.perfilId, u.conceito, u.data)), 'uso');
  semRepetir(t.frasesDiarias.map((f) => chave(f.perfilId, f.data)), 'frases');
  semRepetir(t.marcas.map((m) => chave(m.perfilId, m.nome)), 'marca');

  const comAjustes = semRepetir(t.ajustes.map(({ perfilId }) => perfilId), 'ajustes');
  // Sem prancha, a tela da criança abre vazia e sem o botão do cuidador.
  const comPrancha = new Set(t.pranchas.map(({ perfilId }) => perfilId));
  t.perfis.forEach(({ id }) => {
    if (!comAjustes.has(id) || !comPrancha.has(id)) recusar('perfil incompleto');
  });

  const doPerfil = [
    ...t.pranchas,
    ...t.ajustes,
    ...t.usoDiario,
    ...t.frasesDiarias,
    ...t.palavrasQueFaltaram,
    ...t.marcas,
    { perfilId: perfilAtivo },
  ];
  if (doPerfil.some(({ perfilId }) => !perfis.has(perfilId))) recusar('perfil ausente');
  if (t.cartoes.some(({ pranchaId }) => !pranchas.has(pranchaId))) recusar('prancha ausente');
}

/** Toda foto e gravação usada está na lista, com o tipo certo, e nenhuma sobra. */
function conferirMidias(t: TabelasDaCopia, midias: readonly MidiaDaCopia[]): void {
  semRepetir(midias.map(({ nome }) => nome), 'mídia');
  const usadas = {
    foto: new Set([
      ...t.cartoes.map(({ foto }) => foto),
      ...t.perfis.map(({ fotoDoAvatar }) => fotoDoAvatar),
    ]),
    gravacao: new Set(t.cartoes.map(({ gravacao }) => gravacao)),
  };
  for (const tipo of ['foto', 'gravacao'] as const) {
    const listadas = new Set(midias.filter((m) => m.tipo === tipo).map(({ nome }) => nome));
    usadas[tipo].delete(null);
    if (listadas.size !== usadas[tipo].size) recusar(`${tipo} sem par`);
    listadas.forEach((nome) => usadas[tipo].has(nome) || recusar(`${tipo} sem par`));
  }
}
