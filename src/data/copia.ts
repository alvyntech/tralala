/**
 * A cópia completa em um arquivo `.tralala` (PRD v7, RF04): um ZIP com as fotos, as
 * gravações e, por último, o manifesto.
 *
 * Duas regras mandam aqui:
 * 1. Nada do aparelho muda antes de a cópia ser conferida inteira. O banco troca
 *    numa transação só, e as mídias antigas saem depois dela.
 * 2. Foto e áudio passam em pedaços. Cem fotos não cabem na memória de um celular
 *    simples, e a tela precisa respirar entre um pedaço e outro.
 */

import { Directory, File, Paths, type FileHandle } from 'expo-file-system';
import { copyAsync } from 'expo-file-system/legacy';

import { apagarMidia, garantirPasta, uriSeExistir } from './midia';
import { AJUSTES_PADRAO, paraCategoria, paraGrade, paraTamanhoDoTexto } from './mapeadores';
import { caminhosDeMidia, lerTudo, substituirTudo } from './repositorios/copia.repo';
import { listarPerfis, perfilAtivoId } from './repositorios/perfil.repo';
import { listarPranchas } from './repositorios/prancha.repo';
import {
  FORMATO_DA_COPIA,
  Recusa,
  VERSAO_DA_COPIA,
  contar,
  lerManifesto,
  type Contagens,
  type Manifesto,
  type MidiaDaCopia,
  type TabelasDaCopia,
} from '@/domain/copia/manifesto';
import { nomeDoArquivoDeCopia, preservarGrades, type GradesPreservadas } from '@/domain/copia/previa';
import { resolverGrade } from '@/domain/grade';
import { paraPersonagem } from '@/domain/personagem';
import {
  PASTAS_DE_MIDIA,
  PASTA_DE_AUDIOS,
  PASTA_DE_FOTOS,
  ehCaminhoDeMidia,
  paraCaminhoRelativo,
} from '@/domain/midia';
import { paraDataISO } from '@/lib/datas';
import { novoId } from '@/lib/id';
import {
  MAXIMO_DE_BYTES,
  MAXIMO_DE_ENTRADAS,
  TAMANHO_DO_FIM,
  cabecalhoLocal,
  diretorioCentral,
  indiceEhNosso,
  lerDiretorio,
  lerFim,
  mesmosBytes,
  pareceZip,
  somar,
  tamanhoDoCabecalho,
  type EntradaDoZip,
} from '@/lib/zip';

/** Tudo o que é temporário fica aqui: a cópia a compartilhar e a recebida. */
const PASTA_TEMPORARIA = 'copias';
const NOME_DO_MANIFESTO = 'manifesto.json';

const PEDACO = 512 * 1024;
/** O histórico de anos cabe com folga. Mais que isto é arquivo montado para travar. */
const MAIOR_MANIFESTO = 64 * 1024 * 1024;
const MAIOR_INDICE = 16 * 1024 * 1024;
/** Sobra para o banco crescer e para o aparelho não ficar com zero. */
const FOLGA_DE_ESPACO = 20 * 1024 * 1024;

/** Devolve a vez para a tela. */
const respirar = () => new Promise<void>((seguir) => setTimeout(seguir, 0));

function conferirEspaco(bytes: number): void {
  const livre: number | null = Paths.availableDiskSpace;
  // Sem resposta do iPhone, tenta: uma escrita que falha também não muda nada.
  if (livre !== null && livre < bytes + FOLGA_DE_ESPACO) throw new Recusa('sem-espaco');
}

/**
 * Apaga a cópia já compartilhada e a que ficou de uma restauração interrompida.
 * Só pode rodar sem nenhuma das duas em curso.
 */
export function limparCopiasTemporarias(): void {
  try {
    const pasta = new Directory(Paths.cache, PASTA_TEMPORARIA);
    if (pasta.exists) pasta.delete();
  } catch {
    // Está no cache: o sistema também apaga.
  }
}

function pastaTemporaria(): Directory {
  limparCopiasTemporarias();
  const pasta = new Directory(Paths.cache, PASTA_TEMPORARIA);
  pasta.create({ intermediates: true, idempotent: true });
  return pasta;
}

/* ── Guardar ─────────────────────────────────────────────────────────────── */

export interface CopiaPronta {
  readonly uri: string;
  /** Fotos e gravações que o banco cita e não estão mais no aparelho. */
  readonly midiasAusentes: number;
}

export interface OrigemDaCopia {
  readonly agora: Date;
  readonly versaoDoApp: string;
  readonly ladoMenorDaTela: number;
}

type MidiaNoAparelho = Omit<MidiaDaCopia, 'soma'> & { readonly uri: string };

/** Escreve a cópia no cache. Se algo falhar, o arquivo pela metade é apagado. */
export async function criarCopia(origem: OrigemDaCopia): Promise<CopiaPronta> {
  const { midias, ausentes, montar } = lerAparelho(origem);
  const doConteudo = midias.reduce((soma, { tamanho }) => soma + tamanho, 0);
  if (doConteudo > MAXIMO_DE_BYTES - MAIOR_MANIFESTO || midias.length >= MAXIMO_DE_ENTRADAS) {
    throw new Recusa('grande-demais');
  }

  const pasta = pastaTemporaria();
  conferirEspaco(doConteudo);

  const arquivo = new File(pasta, nomeDoArquivoDeCopia(paraDataISO(origem.agora)));
  try {
    arquivo.create();
    const tamanho = await usando(arquivo, async (destino) => {
      const entradas: EntradaDoZip[] = [];
      for (const midia of midias) entradas.push(await guardarMidia(destino, midia, fimDe(entradas)));

      const prontas = midias.map(({ uri: _soAqui, ...midia }, i) => ({
        ...midia,
        soma: entradas[i]!.soma,
      }));
      const manifesto = new TextEncoder().encode(JSON.stringify(montar(prontas)));
      if (manifesto.length > MAIOR_MANIFESTO) throw new Recusa('grande-demais');
      const entrada = {
        nome: NOME_DO_MANIFESTO,
        tamanho: manifesto.length,
        soma: somar(manifesto),
        inicio: fimDe(entradas),
      };
      destino.writeBytes(cabecalhoLocal(entrada));
      destino.writeBytes(manifesto);
      entradas.push(entrada);

      const indice = diretorioCentral(entradas, fimDe(entradas));
      destino.writeBytes(indice);
      return fimDe(entradas) + indice.length;
    });
    if (arquivo.size !== tamanho) throw new Error('A cópia não foi gravada inteira');
    return { uri: arquivo.uri, midiasAusentes: ausentes };
  } catch (erro) {
    limparCopiasTemporarias();
    // A recusa manda baixar o arquivo de novo, e aqui o adulto não baixou nada.
    if (erro instanceof Recusa && erro.motivo === 'danificada') throw new Error(erro.message);
    throw erro;
  }
}

/** Onde termina a última entrada, que é onde começa a próxima. */
function fimDe(entradas: readonly EntradaDoZip[]): number {
  const ultima = entradas.at(-1);
  return ultima ? ultima.inicio + tamanhoDoCabecalho(ultima.nome) + ultima.tamanho : 0;
}

async function guardarMidia(
  destino: FileHandle,
  { uri, nome, tamanho }: MidiaNoAparelho,
  inicio: number,
): Promise<EntradaDoZip> {
  // A soma só é conhecida no fim. O cabeçalho vai com zero e é corrigido depois.
  destino.writeBytes(cabecalhoLocal({ nome, tamanho, soma: 0 }));
  const soma = await usando(new File(uri), (fonte) =>
    percorrer(fonte, 0, tamanho, (pedaco) => destino.writeBytes(pedaco)),
  );
  destino.offset = inicio;
  destino.writeBytes(cabecalhoLocal({ nome, tamanho, soma }));
  destino.offset = inicio + tamanhoDoCabecalho(nome) + tamanho;
  return { nome, tamanho, soma, inicio };
}

/** Tudo o que vai na cópia, lido do banco de uma vez. */
function lerAparelho({ agora, versaoDoApp, ladoMenorDaTela }: OrigemDaCopia) {
  // Ler as pranchas separa cartões que dividam um lugar, e grava. Sem isto, a cópia
  // levaria o defeito e seria recusada na volta.
  listarPerfis().forEach(({ id }) => listarPranchas(id));
  const banco = lerTudo();

  const midias = new Map<string, MidiaNoAparelho>();
  const ausentes = new Set<string>();
  const nomeNaCopia = (guardado: string | null, tipo: MidiaDaCopia['tipo']): string | null => {
    if (!guardado) return null;
    const pronta = midias.get(guardado);
    if (pronta) return pronta.nome;

    const uri = uriSeExistir(guardado);
    const tamanho = uri ? new File(uri).size : 0;
    if (!uri || tamanho === 0) {
      ausentes.add(guardado);
      return null;
    }
    const nome = `midias/${midias.size + 1}.${extensaoDe(uri, tipo)}`;
    midias.set(guardado, { nome, tipo, tamanho, uri });
    return nome;
  };

  const ativo = perfilAtivoId();
  const tabelas: TabelasDaCopia = {
    perfis: banco.perfis.map((perfil) => {
      const ehFoto = perfil.avatar !== null && ehEndereco(perfil.avatar);
      return {
        ...perfil,
        avatar: ehFoto ? null : perfil.avatar,
        fotoDoAvatar: ehFoto ? nomeNaCopia(perfil.avatar, 'foto') : null,
      };
    }),
    pranchas: banco.pranchas.map((prancha) => ({
      ...prancha,
      categoria: paraCategoria(prancha.categoria),
    })),
    cartoes: banco.cartoes.map(({ arteTipo, arteUri, vozTipo, vozUri, ...cartao }) => ({
      ...cartao,
      categoria: paraCategoria(cartao.categoria),
      foto: arteTipo === 'foto' ? nomeNaCopia(arteUri, 'foto') : null,
      gravacao: vozTipo === 'gravada' ? nomeNaCopia(vozUri, 'gravacao') : null,
    })),
    ajustes: banco.perfis.map(({ id }) => {
      const linha = banco.ajustes.find(({ perfilId }) => perfilId === id);
      const grade = paraGrade(linha?.grade);
      return {
        perfilId: id,
        grade,
        gradeEmVigor: resolverGrade(grade, ladoMenorDaTela).formato,
        // Perfil que nunca foi aberto ainda não tem linha.
        velocidadeVoz: linha?.velocidadeVoz ?? Math.round(AJUSTES_PADRAO.velocidadeVoz * 100),
        tomVoz: linha?.tomVoz ?? Math.round(AJUSTES_PADRAO.tomVoz * 100),
        tamanhoDaFrase: linha?.tamanhoDaFrase ?? AJUSTES_PADRAO.tamanhoDaFrase,
        reduzirMovimento: linha?.reduzirMovimento ?? AJUSTES_PADRAO.reduzirMovimento,
        vozAoTocar: linha?.vozAoTocar ?? AJUSTES_PADRAO.vozAoTocar,
        altoContraste: linha?.altoContraste ?? AJUSTES_PADRAO.altoContraste,
        visualDiscreto: linha?.visualDiscreto ?? AJUSTES_PADRAO.visualDiscreto,
        tamanhoDoTexto: paraTamanhoDoTexto(linha?.tamanhoDoTexto),
        personagem: paraPersonagem(linha?.personagem),
      };
    }),
    usoDiario: banco.usoDiario,
    frasesDiarias: banco.frasesDiarias,
    palavrasQueFaltaram: banco.palavrasQueFaltaram,
    marcas: banco.estadoDoApp.flatMap(({ chave, valor }) => {
      const dono = banco.perfis.find(({ id }) => chave.endsWith(`:${id}`));
      return dono ? [{ perfilId: dono.id, nome: chave.slice(0, -dono.id.length - 1), valor }] : [];
    }),
  };

  return {
    midias: [...midias.values()],
    ausentes: ausentes.size,
    // Passa pela mesma conferência da volta: é melhor descobrir agora que a cópia
    // não serve do que no aparelho novo, sem o antigo por perto.
    montar: (prontas: readonly MidiaDaCopia[]): Manifesto =>
      lerManifesto({
        formato: FORMATO_DA_COPIA,
        versao: VERSAO_DA_COPIA,
        criadaEm: agora.toISOString(),
        versaoDoApp,
        contagens: contar(tabelas, prontas),
        midiasAusentes: ausentes.size,
        perfilAtivo: banco.perfis.some(({ id }) => id === ativo) ? ativo : banco.perfis[0]?.id,
        tabelas,
        midias: prontas,
      }),
  };
}

/** O avatar é foto ou o conceito de um desenho, que nunca tem barra. */
const ehEndereco = (avatar: string) => ehCaminhoDeMidia(avatar) || avatar.includes('://');

/** O reprodutor do iPhone decide o formato do áudio pela extensão. */
function extensaoDe(uri: string, tipo: MidiaDaCopia['tipo']): string {
  const extensao = /\.([a-z0-9]{1,5})$/i.exec(uri)?.[1]?.toLowerCase();
  return extensao ?? (tipo === 'foto' ? 'jpg' : 'm4a');
}

/* ── Conferir a cópia recebida ───────────────────────────────────────────── */

export interface CopiaConferida extends GradesPreservadas {
  readonly uri: string;
  readonly entradas: ReadonlyMap<string, EntradaDoZip>;
}

/**
 * Traz o arquivo escolhido para o cache e confere tudo, até o último byte de cada
 * foto. Não toca em nada do que está no aparelho.
 */
export async function abrirCopia(
  escolhido: string,
  ladoMenorDaTela: number,
): Promise<CopiaConferida> {
  const pasta = pastaTemporaria();
  const arquivo = new File(pasta, `recebida-${novoId()}.tralala`);
  try {
    // No Android o endereço é de outro app, e só dá para ler do começo ao fim. A
    // cópia assíncrona não trava a tela se ele estiver na nuvem.
    conferirEspaco(new File(escolhido).size || 0);
    await copyAsync({ from: escolhido, to: arquivo.uri });

    const { manifesto, entradas } = await usando(arquivo, (fonte) => conferir(fonte, arquivo.size));
    return { uri: arquivo.uri, entradas, ...preservarGrades(manifesto, ladoMenorDaTela) };
  } catch (erro) {
    limparCopiasTemporarias();
    throw erro;
  } finally {
    // O iPhone entrega uma cópia só nossa, no lugar temporário dele.
    if (escolhido.startsWith('file:')) apagarMidia(escolhido);
  }
}

async function conferir(fonte: FileHandle, tamanho: number) {
  if (tamanho < 4 || !pareceZip(ler(fonte, 0, 4))) throw new Recusa('nao-e-copia', 'não é ZIP');
  if (tamanho > MAXIMO_DE_BYTES) throw new Recusa('danificada', 'grande demais');

  const fim = lerFim(ler(fonte, Math.max(0, tamanho - TAMANHO_DO_FIM), TAMANHO_DO_FIM), tamanho);
  if (!fim || fim.tamanho > MAIOR_INDICE) throw new Recusa('danificada', 'sem o fim');
  const indice = ler(fonte, fim.inicio, fim.tamanho);
  const entradas = lerDiretorio(indice);
  const doManifesto = entradas?.find(({ nome }) => nome === NOME_DO_MANIFESTO);
  if (!entradas || !doManifesto) throw new Recusa('nao-e-copia', 'sem manifesto');
  if (!indiceEhNosso(entradas, indice, fim.inicio) || doManifesto.tamanho > MAIOR_MANIFESTO) {
    throw new Recusa('danificada', 'índice');
  }

  const pedacos: Uint8Array[] = [];
  await lerEntrada(fonte, doManifesto, (pedaco) => pedacos.push(pedaco));
  const manifesto = lerManifesto(interpretar(pedacos, doManifesto.tamanho));

  const porNome = new Map(entradas.map((entrada) => [entrada.nome, entrada]));
  // O manifesto não está na lista de mídias, e nada além dela pode vir junto.
  if (porNome.size !== entradas.length || entradas.length !== manifesto.midias.length + 1) {
    throw new Recusa('danificada', 'entradas a mais ou a menos');
  }
  for (const { nome, tamanho: esperado, soma } of manifesto.midias) {
    const entrada = porNome.get(nome);
    if (!entrada || entrada.tamanho !== esperado || entrada.soma !== soma) {
      throw new Recusa('danificada', nome);
    }
    await lerEntrada(fonte, entrada, () => undefined);
  }
  return { manifesto, entradas: porNome };
}

function interpretar(pedacos: readonly Uint8Array[], tamanho: number): unknown {
  const bytes = new Uint8Array(tamanho);
  let aqui = 0;
  for (const pedaco of pedacos) {
    bytes.set(pedaco, aqui);
    aqui += pedaco.length;
  }
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new Recusa('danificada', 'manifesto ilegível');
  }
}

/** Entrega o conteúdo em pedaços e recusa se algum byte mudou no caminho. */
async function lerEntrada(
  fonte: FileHandle,
  entrada: EntradaDoZip,
  aoLer: (pedaco: Uint8Array) => void,
): Promise<void> {
  const cabecalho = cabecalhoLocal(entrada);
  if (!mesmosBytes(ler(fonte, entrada.inicio, cabecalho.length), cabecalho)) {
    throw new Recusa('danificada', `cabeçalho de ${entrada.nome}`);
  }
  const soma = await percorrer(fonte, entrada.inicio + cabecalho.length, entrada.tamanho, aoLer);
  if (soma !== entrada.soma) throw new Recusa('danificada', `conteúdo de ${entrada.nome}`);
}

/* ── Restaurar ───────────────────────────────────────────────────────────── */

/**
 * Troca tudo o que está no aparelho pela cópia já conferida. Se falhar, nada mudou:
 * as mídias entram com nomes novos, ao lado das atuais, e o banco é o último passo
 * que pode dar errado.
 */
export async function restaurarCopia({ uri, entradas, manifesto }: CopiaConferida): Promise<void> {
  // Sobra de uma restauração que o sistema interrompeu. Sai antes de medir o espaço.
  limparMidiasSemDono();

  try {
    conferirEspaco(manifesto.midias.reduce((soma, { tamanho }) => soma + tamanho, 0));
    const caminhos = await usando(new File(uri), async (fonte) => {
      const novos = new Map<string, string>();
      for (const { nome, tipo } of manifesto.midias) {
        const pasta = tipo === 'foto' ? PASTA_DE_FOTOS : PASTA_DE_AUDIOS;
        const novo = `${novoId()}.${nome.split('.').pop()}`;
        const destino = new File(garantirPasta(pasta), novo);
        await extrair(fonte, entradas.get(nome)!, destino);
        novos.set(nome, `${pasta}/${novo}`);
      }
      return novos;
    });
    substituirTudo(manifesto, caminhos);
  } catch (erro) {
    // Pelo que o banco diz, e não por uma lista daqui: o que está em uso nunca sai.
    limparMidiasSemDono();
    throw erro;
  } finally {
    limparCopiasTemporarias();
  }
  limparMidiasSemDono();
}

async function extrair(fonte: FileHandle, entrada: EntradaDoZip, destino: File): Promise<void> {
  destino.create();
  await usando(destino, (saida) =>
    lerEntrada(fonte, entrada, (pedaco) => saida.writeBytes(pedaco)),
  );
  if (destino.size !== entrada.tamanho) throw new Error('A mídia não foi gravada inteira');
}

/**
 * Apaga as fotos e gravações que nenhum cartão ou perfil usa. Serve para o que a
 * troca deixou para trás e para o que ficou de uma restauração interrompida.
 *
 * Uma foto recém-tirada, que o adulto ainda não salvou, também não tem dono. Só pode
 * rodar durante a restauração, que não divide a tela com a edição de um cartão.
 */
function limparMidiasSemDono(): void {
  try {
    const emUso = new Set(caminhosDeMidia().map((caminho) => comparavel(caminho)));
    for (const caminho of PASTAS_DE_MIDIA) {
      const pasta = new Directory(Paths.document, caminho);
      if (!pasta.exists) continue;
      pasta.list().forEach((item) => {
        if (item instanceof File && !emUso.has(comparavel(item.uri))) apagarMidia(item.uri);
      });
    }
  } catch {
    // Sem saber o que está em uso, não apaga nada. A próxima restauração tenta.
  }
}

/** O sistema pode escrever o mesmo nome com ou sem `%`, e o acento de dois jeitos. */
function comparavel(endereco: string): string {
  const relativo = paraCaminhoRelativo(endereco).replace(/\/+$/, '');
  try {
    return decodeURIComponent(relativo).normalize('NFC');
  } catch {
    return relativo;
  }
}

/** O que está no aparelho agora, para o adulto saber o que vai sair. */
export function contarAparelho(): Omit<Contagens, 'pranchas'> & { readonly nomes: readonly string[] } {
  const { perfis, cartoes } = lerTudo();
  const distintas = (uris: readonly (string | null)[]) => new Set(uris.filter(Boolean)).size;
  return {
    nomes: perfis.map(({ nome }) => nome),
    perfis: perfis.length,
    cartoes: cartoes.length,
    fotos: distintas(cartoes.map(({ arteUri }) => arteUri)),
    gravacoes: distintas(cartoes.map(({ vozUri }) => vozUri)),
  };
}

/* ── Arquivos em pedaços ─────────────────────────────────────────────────── */

async function usando<T>(arquivo: File, fazer: (aberto: FileHandle) => Promise<T>): Promise<T> {
  const aberto = arquivo.open();
  try {
    return await fazer(aberto);
  } finally {
    aberto.close();
  }
}

function ler(fonte: FileHandle, inicio: number, quantos: number): Uint8Array {
  fonte.offset = inicio;
  const lidos = fonte.readBytes(quantos);
  if (lidos.length !== quantos) throw new Recusa('danificada', 'acabou antes da hora');
  return lidos;
}

/** Passa por um trecho em pedaços e devolve a soma dele. */
async function percorrer(
  fonte: FileHandle,
  inicio: number,
  tamanho: number,
  aoLer: (pedaco: Uint8Array) => void,
): Promise<number> {
  let soma = 0;
  for (let lido = 0; lido < tamanho; lido += PEDACO) {
    const pedaco = ler(fonte, inicio + lido, Math.min(PEDACO, tamanho - lido));
    soma = somar(pedaco, soma);
    aoLer(pedaco);
    await respirar();
  }
  return soma;
}
