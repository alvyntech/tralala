/**
 * A troca de celular (issue #13): guardar em um Android e restaurar em um iPhone que
 * já tinha outros cartões. Banco SQLite de verdade, em memória; o disco e a folha de
 * compartilhamento são de mentira.
 */

import { createHash } from 'node:crypto';

import { getTableColumns, sql } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { db, esvaziarBanco } from '@/data/__tests__/banco-em-memoria';
import {
  File,
  Paths,
  abertos,
  conteudoDe,
  falhas,
  fotoDoDisco,
  porArquivo,
  tirarArquivo,
  trocarDeAparelho,
} from '@/data/__tests__/disco-em-memoria';
import * as schema from '@/data/db/schema';
import * as ajustesRepo from '@/data/repositorios/ajustes.repo';
import { anotarPalavraQueFaltou } from '@/data/repositorios/faltou.repo';
import { definirAvatar } from '@/data/repositorios/perfil.repo';
import { criarCartao, editarCartao, mudarGrade } from '@/data/repositorios/prancha.repo';
import { registrarFraseMontada, registrarToque } from '@/data/repositorios/uso.repo';
import { criarPerfilComCatalogo } from '@/data/seed';
import { descreverGradesApertadas, descreverGradesFixadas } from '@/domain/copia/previa';
import {
  abrirCopia,
  compartilharCopia,
  escolherCopia,
  explicarFalha,
  prepararCopia,
  restaurarCopia,
} from '@/features/cuidador/copia';
import { cabecalhoLocal, diretorioCentral, lerDiretorio, lerFim, somar } from '@/lib/zip';
import { useApp } from '@/stores/app.store';
import { useFrase } from '@/stores/frase.store';
import { useSom } from '@/stores/som.store';

const nativo = vi.hoisted(() => ({
  Platform: { OS: 'android' },
  compartilhar: vi.fn(async (_uri: string) => undefined),
  temFolha: true,
  pararFala: vi.fn(),
}));

vi.mock('@/data/db/client', () => import('@/data/__tests__/banco-em-memoria'));
vi.mock('expo-crypto', async () => ({ randomUUID: (await import('node:crypto')).randomUUID }));
vi.mock('expo-secure-store', () => ({}));
vi.mock('expo-file-system', () => import('@/data/__tests__/disco-em-memoria'));
vi.mock('expo-file-system/legacy', () => import('@/data/__tests__/disco-em-memoria'));
vi.mock('expo-constants', () => ({ default: { expoConfig: { version: '1.0.0' } } }));
vi.mock('react-native', () => ({ Platform: nativo.Platform }));
vi.mock('expo-sharing', () => ({
  isAvailableAsync: async () => nativo.temFolha,
  shareAsync: nativo.compartilhar,
}));
vi.mock('@/features/fala/servico-de-fala', () => ({ pararFala: nativo.pararFala }));

const ANDROID = 'file:///data/user/0/com.alvyntech.tralala/files/';
const IPHONE = 'file:///var/mobile/Containers/Data/Application/0F3A/Documents/';
const CELULAR = 390;
const TABLET = 800;

const TABELAS = {
  perfis: schema.perfis,
  pranchas: schema.pranchas,
  cartoes: schema.cartoes,
  ajustes: schema.ajustes,
  usoDiario: schema.usoDiario,
  frasesDiarias: schema.frasesDiarias,
  palavrasQueFaltaram: schema.palavrasQueFaltaram,
  estadoDoApp: schema.estadoDoApp,
  plano: schema.plano,
};
const lerBanco = () =>
  Object.fromEntries(
    Object.entries(TABELAS).map(([nome, tabela]) => [
      nome,
      // A ordem das linhas desempata perfis e pranchas. Em `estado_do_app`, não conta.
      db
        .select()
        .from(tabela)
        .orderBy(tabela === schema.estadoDoApp ? sql`chave` : sql`rowid`)
        .all() as Record<string, unknown>[],
    ]),
  );

const resumir = (bytes: Uint8Array | undefined) =>
  bytes ? createHash('sha256').update(bytes).digest('hex') : 'sumiu';

/** O banco com o conteúdo de cada mídia no lugar do caminho, que muda na restauração. */
const comConteudo = () => {
  const abrir = (valor: unknown) =>
    typeof valor === 'string' && valor.startsWith('cartoes/')
      ? resumir(conteudoDe(Paths.document.uri + valor))
      : valor;
  const { plano: _doAparelho, ...resto } = lerBanco();
  return Object.fromEntries(
    Object.entries(resto).map(([nome, linhas]) => [
      nome,
      linhas.map((linha) =>
        Object.fromEntries(Object.entries(linha).map(([coluna, v]) => [coluna, abrir(v)])),
      ),
    ]),
  );
};
const tudo = () => ({
  banco: lerBanco(),
  disco: [...fotoDoDisco()].map(([uri, bytes]) => [uri, resumir(bytes)]),
});

/** Maior que um pedaço de leitura, e com bytes que imitam o começo de um ZIP. */
const FOTO = Uint8Array.from({ length: 1_300_000 }, (_, i) => [0x50, 0x4b, 3, 4, i % 251][i % 5]!);
const VOZ = new Uint8Array([9, 8, 7, 0, 255]);

const primeiraPrancha = () => useApp.getState().pranchas[0]!;
const midia = (caminho: string, conteudo: Uint8Array) =>
  porArquivo(Paths.document.uri + caminho, conteudo);

let bento = '';

/** Duas crianças, com um pouco de tudo o que o app guarda. */
function montarAndroid(): void {
  trocarDeAparelho(ANDROID, 'file:///data/user/0/com.alvyntech.tralala/cache/');
  esvaziarBanco();
  useApp.getState().iniciar();

  const lia = useApp.getState().perfilId;
  const [um, dois] = primeiraPrancha().cartoes;
  editarCartao(um!.id, {
    arte: { tipo: 'foto', uri: midia('cartoes/fotos/avo.jpg', FOTO) },
    voz: { tipo: 'gravada', uri: midia('cartoes/audios/mae.m4a', VOZ) },
  });
  editarCartao(dois!.id, { oculto: true });
  criarCartao({
    pranchaId: primeiraPrancha().id,
    conceito: 'chupeta',
    rotulo: 'CHUPETA "AZUL" 💙',
    categoria: 'personalizados',
    arte: { tipo: 'foto', uri: midia('cartoes/fotos/minha%20av%C3%B3.JPG', new Uint8Array([1])) },
  });
  registrarToque(lia, 'agua', '2026-08-01');
  registrarToque(lia, 'agua', '2026-08-02');
  registrarFraseMontada(lia, '2026-08-02');
  anotarPalavraQueFaltou(lia, 'boné; do vovô');

  bento = criarPerfilComCatalogo('Bento');
  mudarGrade(bento, '3x4', CELULAR);
  ajustesRepo.definirVelocidadeVoz(bento, 0.7);
  ajustesRepo.definirReduzirMovimento(bento, false);
  ajustesRepo.definirVozAoTocar(bento, false);
  ajustesRepo.definirAltoContraste(bento, true);
  ajustesRepo.definirVisualDiscreto(bento, true);
  ajustesRepo.definirTamanhoDoTexto(bento, 'maior');
  ajustesRepo.definirPersonagem(bento, 'dani');
  definirAvatar(bento, midia('cartoes/fotos/bento.png', new Uint8Array([4, 5])));
  useApp.getState().trocarPerfil(bento);
}

/** Outro aparelho, já em uso, com a própria foto. O PIN dele não está no banco. */
function montarIphone(): void {
  trocarDeAparelho(IPHONE, 'file:///var/mobile/Containers/Data/Application/0F3A/Library/Caches/');
  esvaziarBanco();
  useApp.getState().iniciar();
  editarCartao(primeiraPrancha().cartoes[0]!.id, {
    arte: { tipo: 'foto', uri: midia('cartoes/fotos/antiga.jpg', new Uint8Array([7, 7])) },
    voz: { tipo: 'gravada', uri: midia('cartoes/audios/antiga.m4a', new Uint8Array([6])) },
  });
  db.insert(schema.plano).values({ instaladoEm: '2026-01-01' }).run();
  useApp.getState().iniciar();
}

const receber = (bytes: Uint8Array) =>
  porArquivo('file:///private/tmp/Inbox/tralala-copia.tralala', bytes);

async function exportar(lado = CELULAR): Promise<Uint8Array> {
  return conteudoDe((await prepararCopia(lado)).uri)!;
}

let pacote: Uint8Array;

beforeEach(() => {
  db.run(sql`DROP TRIGGER IF EXISTS falha`);
  nativo.Platform.OS = 'android';
  nativo.temFolha = true;
  nativo.compartilhar.mockReset().mockResolvedValue(undefined);
  montarAndroid();
});

afterEach(() => expect(abertos.quantos).toBe(0));

describe('de um Android para um iPhone', () => {
  it('recria tudo, com fotos e vozes, e tira o que havia antes', async () => {
    const origem = comConteudo();
    pacote = await exportar();
    montarIphone();
    const plano = lerBanco().plano;
    useFrase.getState().acrescentar(primeiraPrancha().cartoes[0]!);

    const conferida = await abrirCopia(receber(pacote), CELULAR);
    expect(conferida.manifesto.contagens).toEqual({
      perfis: 2,
      pranchas: 8,
      cartoes: 55,
      fotos: 3,
      gravacoes: 1,
    });
    expect(await restaurarCopia(conferida)).toBe(true);

    expect(comConteudo()).toEqual(origem);
    expect(lerBanco().plano).toEqual(plano);
    // Só as quatro mídias da cópia: as antigas e os temporários saíram.
    expect([...fotoDoDisco().keys()].map((uri) => uri.replace(/[^/]+(?=\.)/, '*')).sort()).toEqual([
      `${IPHONE}cartoes/audios/*.m4a`,
      `${IPHONE}cartoes/fotos/*.jpg`,
      `${IPHONE}cartoes/fotos/*.jpg`,
      `${IPHONE}cartoes/fotos/*.png`,
    ]);
    expect(useApp.getState()).toMatchObject({
      perfilId: bento,
      perfil: { nome: 'Bento' },
      ajustes: {
        grade: '3x4',
        velocidadeVoz: 0.7,
        reduzirMovimento: false,
        vozAoTocar: false,
        altoContraste: true,
        visualDiscreto: true,
        tamanhoDoTexto: 'maior',
        personagem: 'dani',
      },
    });
    expect(useFrase.getState().cartoes).toEqual([]);
    expect(nativo.pararFala).toHaveBeenCalled();
  });

  it('a cópia feita antes dos ajustes sensoriais restaura com o padrão deles', async () => {
    pacote = comManifesto(await exportar(), (m) =>
      m.tabelas.ajustes.forEach((ajustes: Solto) => {
        delete ajustes.vozAoTocar;
        delete ajustes.altoContraste;
        delete ajustes.tamanhoDoTexto;
      }),
    );
    montarIphone();
    await restaurarCopia(await abrirCopia(receber(pacote), CELULAR));

    expect(useApp.getState()).toMatchObject({
      perfilId: bento,
      ajustes: {
        velocidadeVoz: 0.7,
        reduzirMovimento: false,
        vozAoTocar: true,
        altoContraste: false,
        tamanhoDoTexto: 'normal',
      },
    });
  });

  it('a cópia feita antes dos personagens restaura com o desenho original', async () => {
    pacote = comManifesto(await exportar(), (m) =>
      m.tabelas.ajustes.forEach((ajustes: Solto) => delete ajustes.personagem),
    );
    montarIphone();
    await restaurarCopia(await abrirCopia(receber(pacote), CELULAR));

    expect(useApp.getState()).toMatchObject({
      perfilId: bento,
      ajustes: { altoContraste: true, personagem: 'original' },
    });
  });

  it('a cópia feita antes do visual discreto restaura com ele desligado', async () => {
    pacote = comManifesto(await exportar(), (m) =>
      m.tabelas.ajustes.forEach((ajustes: Solto) => delete ajustes.visualDiscreto),
    );
    montarIphone();
    await restaurarCopia(await abrirCopia(receber(pacote), CELULAR));

    expect(useApp.getState()).toMatchObject({
      perfilId: bento,
      ajustes: { altoContraste: true, visualDiscreto: false },
    });
  });

  it('guardar não muda o aparelho', async () => {
    const antes = lerBanco();
    const { uri } = await prepararCopia(CELULAR);
    expect(lerBanco()).toEqual(antes);
    tirarArquivo(uri);
    expect(fotoDoDisco().size).toBe(4);
  });

  it('não leva o PIN nem o plano, e nenhum caminho do aparelho', async () => {
    db.insert(schema.plano).values({ instaladoEm: '2026-01-01' }).run();
    const texto = new TextDecoder().decode(desmontar(await exportar()).manifesto);
    expect(texto).not.toMatch(/instalado|assinatura|"pin|"sal|file:|cartoes\/fotos/i);
  });

  it('ler as pranchas antes conserta dois cartões no mesmo lugar', async () => {
    db.run(sql`UPDATE cartoes SET posicao = 0 WHERE conceito = 'agua'`);
    pacote = await exportar();
    await expect(abrirCopia(receber(pacote), CELULAR)).resolves.toBeDefined();
  });

  it('a mídia que sumiu fica de fora, com aviso, e o resto vai', async () => {
    tirarArquivo(`${ANDROID}cartoes/audios/mae.m4a`);
    porArquivo(`${ANDROID}cartoes/fotos/bento.png`, '');
    const { uri, aviso } = await prepararCopia(CELULAR);
    pacote = conteudoDe(uri)!;
    expect(aviso).toContain('2 fotos ou gravações não foram encontradas');

    montarIphone();
    const conferida = await abrirCopia(receber(pacote), CELULAR);
    expect(conferida.manifesto).toMatchObject({ midiasAusentes: 2, contagens: { fotos: 2 } });
    await restaurarCopia(conferida);
    expect(lerBanco().cartoes!.find(({ arteTipo }) => arteTipo === 'foto')).toMatchObject({
      vozTipo: 'sintetizada',
      vozUri: null,
    });
  });

  it('o histórico de anos vai inteiro', async () => {
    db.run(sql`
      WITH RECURSIVE n(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM n WHERE i < 2999)
      INSERT INTO uso_diario (perfil_id, conceito, data, toques)
      SELECT ${bento}, 'agua', date('2018-01-01', i || ' days'), i FROM n`);
    const origem = comConteudo();
    pacote = await exportar();
    montarIphone();
    await restaurarCopia(await abrirCopia(receber(pacote), CELULAR));
    expect(comConteudo()).toEqual(origem);
  });

  it('uma cópia sem as palavras novas as recebe pelo caminho de sempre', async () => {
    db.run(sql`DELETE FROM cartoes WHERE conceito IN ('nao', 'pausa', 'gostei')`);
    db.run(sql`DELETE FROM estado_do_app WHERE chave LIKE 'palavras_novas%'`);
    pacote = await exportar();
    montarIphone();
    await restaurarCopia(await abrirCopia(receber(pacote), CELULAR));
    expect(useApp.getState().palavrasNovas).toEqual(['nao', 'pausa', 'gostei']);
  });
});

describe('grade automática', () => {
  const gradeDe = (nome: string) => {
    const { perfis, ajustes } = lerBanco();
    const dono = perfis!.find((perfil) => perfil.nome === nome)!;
    return ajustes!.find(({ perfilId }) => perfilId === dono.id)!.grade;
  };

  it('do celular para o tablet, fixa a grade que a criança conhece e avisa', async () => {
    pacote = await exportar(CELULAR);
    montarIphone();
    const conferida = await abrirCopia(receber(pacote), TABLET);

    expect(conferida.fixadas).toEqual([{ nome: 'Sem nome', porPagina: 6 }]);
    expect(descreverGradesFixadas(conferida)).toContain('Sem nome: 6');
    await restaurarCopia(conferida);
    expect([gradeDe(''), gradeDe('Bento')]).toEqual(['2x3', '3x4']);
  });

  it('entre aparelhos parecidos, continua automática', async () => {
    pacote = await exportar(CELULAR);
    montarIphone();
    const conferida = await abrirCopia(receber(pacote), 430);
    expect(descreverGradesFixadas(conferida)).toBeNull();
    await restaurarCopia(conferida);
    expect(gradeDe('')).toBe('auto');
  });

  it('avisa da grade de tablet que aperta os cartões no celular, e a mantém', async () => {
    mudarGrade(bento, '6x4', TABLET);
    pacote = await exportar(TABLET);
    montarIphone();
    const conferida = await abrirCopia(receber(pacote), CELULAR);

    // Bento escolheu 24. O outro, automático, traz os 9 do tablet.
    const aviso = descreverGradesApertadas(conferida, ['2x2', '2x3', '2x4']);
    expect(aviso).toContain('Bento: 24 por vez');
    expect(aviso).toContain('Sem nome: 9 por vez');
    expect(descreverGradesApertadas(conferida, ['3x3', '6x4'])).toBeNull();
    await restaurarCopia(conferida);
    expect(gradeDe('Bento')).toBe('6x4');
  });

  it('o automático que continua automático não gera aviso', async () => {
    pacote = await exportar(CELULAR);
    montarIphone();
    const conferida = await abrirCopia(receber(pacote), CELULAR);
    // Num celular pequeno, nem o padrão chega a 2 cm. Não foi a cópia que mudou isso.
    expect(descreverGradesApertadas(conferida, ['2x2'])).not.toContain('Sem nome');
  });
});

it('o aviso de cartão mudo do aparelho antigo não sobrevive à restauração', async () => {
  pacote = await exportar(CELULAR);
  montarIphone();
  useSom.getState().contarFala(primeiraPrancha().cartoes[0]!, null);
  await restaurarCopia(await abrirCopia(receber(pacote), CELULAR));
  expect(useSom.getState().cartaoMudo).toBeNull();
});

/* ── Recusas ─────────────────────────────────────────────────────────────── */

type Solto = Record<string, any>;

function desmontar(bytes: Uint8Array) {
  const { inicio, tamanho } = lerFim(bytes.subarray(-22), bytes.length)!;
  const partes = lerDiretorio(bytes.subarray(inicio, inicio + tamanho))!.map((entrada) => {
    const comeco = entrada.inicio + 30 + entrada.nome.length;
    return { nome: entrada.nome, conteudo: bytes.slice(comeco, comeco + entrada.tamanho) };
  });
  return { partes, manifesto: partes.at(-1)!.conteudo };
}

function remontar(partes: readonly { nome: string; conteudo: Uint8Array }[]): Uint8Array {
  let inicio = 0;
  const pedacos: Uint8Array[] = [];
  const entradas = partes.map(({ nome, conteudo }) => {
    const entrada = { nome, tamanho: conteudo.length, soma: somar(conteudo), inicio };
    pedacos.push(cabecalhoLocal(entrada), conteudo);
    inicio += 30 + nome.length + conteudo.length;
    return entrada;
  });
  return new Uint8Array(Buffer.concat([...pedacos, diretorioCentral(entradas, inicio)]));
}

/** A mesma cópia, com o manifesto mudado e o resto do arquivo perfeito. */
function comManifesto(bytes: Uint8Array, mudar: (manifesto: Solto) => void): Uint8Array {
  const { partes, manifesto } = desmontar(bytes);
  const solto = JSON.parse(new TextDecoder().decode(manifesto)) as Solto;
  mudar(solto);
  return remontar([
    ...partes.slice(0, -1),
    { nome: 'manifesto.json', conteudo: new TextEncoder().encode(JSON.stringify(solto)) },
  ]);
}

function comByteTrocado(bytes: Uint8Array, lugar: number): Uint8Array {
  const outro = bytes.slice();
  outro[lugar]! ^= 1;
  return outro;
}

const DANIFICADA = 'incompleta ou danificada';
const NAO_E_COPIA = 'não é uma cópia do Tralalá';

const recusas: [string, string, (bytes: Uint8Array) => Uint8Array][] = [
  ['arquivo vazio', NAO_E_COPIA, () => new Uint8Array()],
  ['um CSV', NAO_E_COPIA, () => new TextEncoder().encode('conceito;rotulo;data')],
  ['outro ZIP', NAO_E_COPIA, () => remontar([{ nome: 'a.txt', conteudo: VOZ }])],
  ['formato de outro app', NAO_E_COPIA, (b) => comManifesto(b, (m) => (m.formato = 'obf'))],
  ['versão desconhecida', 'mais novo', (b) => comManifesto(b, (m) => (m.versao = 2))],
  ['versão sem sentido', DANIFICADA, (b) => comManifesto(b, (m) => (m.versao = '1'))],
  ['cortado no fim', DANIFICADA, (b) => b.slice(0, -1)],
  ['cortado no meio', DANIFICADA, (b) => b.slice(0, b.length / 2)],
  ['com sobra no fim', DANIFICADA, (b) => new Uint8Array([...b, 0])],
  ['um byte de foto trocado', DANIFICADA, (b) => comByteTrocado(b, 900_000)],
  ['um cabeçalho trocado', DANIFICADA, (b) => comByteTrocado(b, 8)],
  [
    'manifesto que não é JSON',
    DANIFICADA,
    (b) =>
      remontar([
        ...desmontar(b).partes.slice(0, -1),
        { nome: 'manifesto.json', conteudo: new TextEncoder().encode('{"formato":') },
      ]),
  ],
  ['mídia faltando no pacote', DANIFICADA, (b) => remontar(desmontar(b).partes.slice(1))],
  [
    'mídia a mais no pacote',
    DANIFICADA,
    (b) => remontar([{ nome: 'midias/99.jpg', conteudo: VOZ }, ...desmontar(b).partes]),
  ],
  [
    'mídia trocada por outra',
    DANIFICADA,
    (b) => remontar(desmontar(b).partes.map((p, i) => (i === 0 ? { ...p, conteudo: VOZ } : p))),
  ],
  [
    'nome que sai da pasta',
    DANIFICADA,
    (b) => {
      const ruim = 'midias/../../tralala.db';
      const mudado = comManifesto(b, (m) => {
        // A primeira da lista é a foto do avatar do Bento.
        m.tabelas.perfis[1].fotoDoAvatar = ruim;
        m.midias[0].nome = ruim;
      });
      return remontar(
        desmontar(mudado).partes.map((p, i) => (i === 0 ? { ...p, nome: ruim } : p)),
      );
    },
  ],
  [
    'tamanho declarado absurdo',
    DANIFICADA,
    (b) => comManifesto(b, (m) => (m.midias[0].tamanho = 4_000_000_000)),
  ],
  ['contagem que não bate', DANIFICADA, (b) => comManifesto(b, (m) => (m.contagens.cartoes = 1))],
  [
    'dois cartões no mesmo lugar',
    DANIFICADA,
    (b) => comManifesto(b, (m) => (m.tabelas.cartoes[1].posicao = 0)),
  ],
  [
    'cartão de prancha que não existe',
    DANIFICADA,
    (b) => comManifesto(b, (m) => (m.tabelas.cartoes[0].pranchaId = 'x')),
  ],
];

describe('recusa sem mudar nada', () => {
  beforeEach(async () => {
    pacote = await exportar();
    montarIphone();
  });

  /** Tenta e devolve o que o adulto lê. O arquivo recebido também não fica. */
  async function tentar(bytes: Uint8Array): Promise<string> {
    const antes = tudo();
    const erro = await abrirCopia(receber(bytes), CELULAR).then(
      (conferida) => restaurarCopia(conferida).then(() => null, (e: unknown) => e),
      (e: unknown) => e,
    );
    expect(tudo()).toEqual(antes);
    return erro === null ? 'aceitou' : explicarFalha(erro);
  }

  it.each(recusas)('%s', async (_caso, motivo, estragar) => {
    expect(await tentar(estragar(pacote))).toContain(motivo);
  });

  it('a mesma remontagem, sem estragar nada, é aceita', async () => {
    await expect(
      abrirCopia(receber(comManifesto(pacote, () => undefined)), CELULAR),
    ).resolves.toBeDefined();
  });

  it('cancelar depois da prévia', async () => {
    const antes = lerBanco();
    await abrirCopia(receber(pacote), CELULAR);
    expect(lerBanco()).toEqual(antes);
    expect(conteudoDe(`${IPHONE}cartoes/fotos/antiga.jpg`)).toEqual(new Uint8Array([7, 7]));
  });

  it('falta de espaço para receber e para extrair', async () => {
    Paths.availableDiskSpace = 1000;
    expect(await tentar(pacote)).toContain('Falta espaço');

    Paths.availableDiskSpace = 1_000_000_000;
    const antes = tudo();
    const conferida = await abrirCopia(receber(pacote), CELULAR);
    Paths.availableDiskSpace = 1000;
    await expect(restaurarCopia(conferida)).rejects.toThrow('sem-espaco');
    expect(tudo()).toEqual(antes);
  });

  it('falha no meio da extração, com uma mídia já gravada', async () => {
    let escritas = 0;
    falhas.aoEscrever = (uri) => {
      if (uri.startsWith(IPHONE) && (escritas += 1) === 5) throw new Error('disco cheio');
    };
    expect(await tentar(pacote)).toContain('Não deu certo');
    expect(escritas).toBe(5);
  });

  it.each(['perfis', 'cartoes', 'estado_do_app'])(
    'falha no meio da transação, ao gravar %s',
    async (tabela) => {
      const quando = { perfis: "nome = 'Bento'", cartoes: "conceito = 'chupeta'" };
      const condicao = quando[tabela as keyof typeof quando] ?? "chave = 'perfil_ativo'";
      db.run(
        sql.raw(
          `CREATE TRIGGER falha BEFORE INSERT ON ${tabela} WHEN NEW.${condicao} BEGIN SELECT RAISE(ABORT, 'disco cheio'); END`,
        ),
      );
      expect(await tentar(pacote)).toContain('Não deu certo');
    },
  );
});

it('a sobra de uma restauração interrompida sai na próxima, e o que está em uso fica', async () => {
  pacote = await exportar();
  montarIphone();
  const orfa = midia('cartoes/fotos/sobra.jpg', FOTO);
  const conferida = await abrirCopia(receber(pacote), CELULAR);
  // Falha antes de extrair, para olhar só a limpeza.
  falhas.aoEscrever = () => {
    throw new Error('disco cheio');
  };
  await expect(restaurarCopia(conferida)).rejects.toThrow();

  expect(conteudoDe(orfa)).toBeUndefined();
  expect(conteudoDe(`${IPHONE}cartoes/fotos/antiga.jpg`)).toBeDefined();
  expect(conteudoDe(`${IPHONE}cartoes/audios/antiga.m4a`)).toBeDefined();
});

it('restaurar no próprio aparelho funciona', async () => {
  const origem = comConteudo();
  pacote = await exportar();
  await restaurarCopia(await abrirCopia(receber(pacote), CELULAR));
  expect(comConteudo()).toEqual(origem);
  expect(fotoDoDisco().size).toBe(4);
});

describe('arquivo temporário', () => {
  const copias = () => [...fotoDoDisco().keys()].filter((uri) => uri.endsWith('.tralala'));

  it('no iPhone sai depois da folha, e no Android espera o outro app ler', async () => {
    const { uri } = await prepararCopia(CELULAR);
    expect(uri).toMatch(/\/tralala-copia-\d{4}-\d\d-\d\d\.tralala$/);
    nativo.compartilhar.mockImplementation(async () => {
      expect(copias()).toEqual([uri]);
    });

    expect(await compartilharCopia(uri)).toBe(true);
    expect(copias()).toEqual([uri]);
    nativo.Platform.OS = 'ios';
    await compartilharCopia(uri);
    expect(copias()).toEqual([]);
  });

  it('sem folha de compartilhamento, não fica nada', async () => {
    nativo.temFolha = false;
    const { uri } = await prepararCopia(CELULAR);
    expect(await compartilharCopia(uri)).toBe(false);
    expect(copias()).toEqual([]);
  });

  it('falha ao guardar não deixa arquivo pela metade', async () => {
    const antes = tudo();
    falhas.aoEscrever = () => {
      throw new Error('disco cheio');
    };
    await expect(prepararCopia(CELULAR)).rejects.toThrow('disco cheio');
    expect(tudo()).toEqual(antes);

    Paths.availableDiskSpace = 1000;
    await expect(prepararCopia(CELULAR)).rejects.toThrow('sem-espaco');
  });

  it('dado quebrado ao guardar não manda o adulto baixar o arquivo de novo', async () => {
    db.run(sql`DELETE FROM pranchas WHERE perfil_id = ${bento}`);
    const erro = await prepararCopia(CELULAR).catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(Error);
    expect(explicarFalha(erro)).toBe('Não deu certo. Tente de novo.');
    expect(copias()).toEqual([]);
  });

  it('o arquivo de outro app, no Android, é lido e nunca apagado', async () => {
    const deFora = porArquivo('content://com.android.providers/document/12', await exportar());
    await abrirCopia(deFora, CELULAR);
    expect(conteudoDe(deFora)).toBeDefined();
  });
});

it('desistir do seletor não é erro', async () => {
  File.pickFileAsync = () => Promise.reject(new Error('The file picker was cancelled by the user'));
  expect(await escolherCopia()).toBeNull();
  File.pickFileAsync = () => Promise.reject(new Error('sem permissão'));
  await expect(escolherCopia()).rejects.toThrow('sem permissão');
});

/**
 * Coluna que não entra na cópia se perde na troca de aparelho, sem aviso. Mudou o
 * banco? Leve a coluna para `manifesto.ts` e só então atualize esta lista.
 */
it('toda coluna do banco está na cópia', () => {
  const colunas = Object.fromEntries(
    Object.entries(TABELAS).map(([nome, tabela]) => [nome, Object.keys(getTableColumns(tabela))]),
  );
  expect(colunas).toEqual({
    perfis: ['id', 'nome', 'avatar', 'criadoEm'],
    pranchas: ['id', 'perfilId', 'nome', 'categoria', 'ordem'],
    cartoes: [
      'id',
      'pranchaId',
      'conceito',
      'rotulo',
      'categoria',
      'arteTipo',
      'arteUri',
      'vozTipo',
      'vozUri',
      'ordem',
      'posicao',
      'oculto',
      'basico',
      'personalizado',
    ],
    ajustes: [
      'perfilId',
      'grade',
      'velocidadeVoz',
      'tomVoz',
      'tamanhoDaFrase',
      'reduzirMovimento',
      'vozAoTocar',
      'altoContraste',
      'visualDiscreto',
      'tamanhoDoTexto',
      'personagem',
    ],
    usoDiario: ['perfilId', 'conceito', 'data', 'toques'],
    frasesDiarias: ['perfilId', 'data', 'frases'],
    palavrasQueFaltaram: ['id', 'perfilId', 'texto', 'data'],
    estadoDoApp: ['chave', 'valor'],
    plano: expect.any(Array),
  });
});
