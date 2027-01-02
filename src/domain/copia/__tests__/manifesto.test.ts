import { expect, it } from 'vitest';

import { Recusa, lerManifesto } from '../manifesto';
import { descreverAusentes, descreverContagens } from '../previa';

/** A menor cópia que vale: uma criança, um cartão com foto e voz. */
const minima = () => ({
  formato: 'tralala',
  versao: 1,
  criadaEm: '2026-12-25T10:00:00.000Z',
  versaoDoApp: '1.0.0',
  contagens: { perfis: 1, pranchas: 1, cartoes: 1, fotos: 1, gravacoes: 1 },
  midiasAusentes: 0,
  perfilAtivo: 'p',
  tabelas: {
    perfis: [{ id: 'p', nome: '', avatar: null, fotoDoAvatar: null, criadoEm: '2026-08-01' }],
    pranchas: [{ id: 'q', perfilId: 'p', nome: 'Falar', categoria: 'nucleo', ordem: 0 }],
    cartoes: [
      {
        id: 'c',
        pranchaId: 'q',
        conceito: 'avo',
        rotulo: 'VOVÓ',
        categoria: 'personalizados',
        foto: 'midias/1.jpg',
        gravacao: 'midias/2.m4a',
        ordem: 0,
        posicao: 3,
        oculto: false,
        basico: false,
        personalizado: true,
      },
    ],
    ajustes: [
      {
        perfilId: 'p',
        grade: 'auto',
        gradeEmVigor: '2x3',
        velocidadeVoz: 95,
        tomVoz: 100,
        tamanhoDaFrase: 4,
        reduzirMovimento: false,
        vozAoTocar: false,
        altoContraste: true,
        visualDiscreto: true,
        tamanhoDoTexto: 'maior',
        personagem: 'lia',
      },
    ],
    usoDiario: [{ perfilId: 'p', conceito: 'avo', data: '2026-08-01', toques: 2 }],
    frasesDiarias: [{ perfilId: 'p', data: '2026-08-01', frases: 1 }],
    palavrasQueFaltaram: [{ id: 'f', perfilId: 'p', texto: 'boné', data: '2026-08-01' }],
    marcas: [{ perfilId: 'p', nome: 'entrega', valor: '' }],
  },
  midias: [
    { nome: 'midias/1.jpg', tipo: 'foto', tamanho: 10, soma: 1 },
    { nome: 'midias/2.m4a', tipo: 'gravacao', tamanho: 5, soma: 0xffffffff },
  ],
});

type Solta = Record<string, any>;

it('aceita a mínima, e o campo que não conhece fica de fora', () => {
  const lida = lerManifesto({ ...minima(), novidade: 1 });
  expect(lida).toEqual(minima());
});

it('a cópia feita antes dos ajustes sensoriais ganha o padrão deles', () => {
  const antiga: Solta = minima();
  const ajustes = antiga.tabelas.ajustes[0];
  delete ajustes.vozAoTocar;
  delete ajustes.altoContraste;
  delete ajustes.tamanhoDoTexto;

  expect(lerManifesto(antiga).tabelas.ajustes[0]).toEqual({
    ...ajustes,
    vozAoTocar: true,
    altoContraste: false,
    tamanhoDoTexto: 'normal',
  });
});

it('a cópia feita antes do visual discreto o deixa desligado', () => {
  const antiga: Solta = minima();
  delete antiga.tabelas.ajustes[0].visualDiscreto;

  expect(lerManifesto(antiga).tabelas.ajustes[0]!.visualDiscreto).toBe(false);
});

it('a cópia feita antes dos personagens continua com o desenho original', () => {
  const antiga: Solta = minima();
  delete antiga.tabelas.ajustes[0].personagem;

  expect(lerManifesto(antiga).tabelas.ajustes[0]!.personagem).toBe('original');
});

it.each<[string, (copia: Solta) => void]>([
  ['data que não existe', (c) => (c.tabelas.usoDiario[0].data = '2026-02-30')],
  ['instante inválido', (c) => (c.criadaEm = 'ontem')],
  ['número em texto', (c) => (c.tabelas.usoDiario[0].toques = '2')],
  ['toques negativos', (c) => (c.tabelas.usoDiario[0].toques = -1)],
  ['número quebrado', (c) => (c.tabelas.cartoes[0].posicao = 1.5)],
  ['posição que travaria a tela', (c) => (c.tabelas.cartoes[0].posicao = 1e9)],
  ['sim ou não em número', (c) => (c.tabelas.cartoes[0].oculto = 0)],
  ['conceito vazio', (c) => (c.tabelas.cartoes[0].conceito = '')],
  ['categoria desconhecida', (c) => (c.tabelas.pranchas[0].categoria = 'x')],
  ['grade desconhecida', (c) => (c.tabelas.ajustes[0].grade = '9x9')],
  ['velocidade que emudece a voz', (c) => (c.tabelas.ajustes[0].velocidadeVoz = 0)],
  ['tamanho de texto desconhecido', (c) => (c.tabelas.ajustes[0].tamanhoDoTexto = 'x')],
  ['personagem desconhecido', (c) => (c.tabelas.ajustes[0].personagem = 'menina')],
  ['voz ao tocar nula', (c) => (c.tabelas.ajustes[0].vozAoTocar = null)],
  ['campo faltando', (c) => delete c.tabelas.cartoes[0].rotulo],
  ['tabela faltando', (c) => delete c.tabelas.marcas],
  ['tabela que não é lista', (c) => (c.tabelas.perfis = {})],
  ['linha nula', (c) => (c.tabelas.frasesDiarias = [null])],
  ['nenhum perfil', (c) => (c.tabelas.perfis = [])],
  ['perfil sem prancha', (c) => (c.tabelas.pranchas = [])],
  ['perfil sem ajustes', (c) => (c.tabelas.ajustes = [])],
  ['perfil ativo ausente', (c) => (c.perfilAtivo = 'x')],
  ['uso de perfil ausente', (c) => (c.tabelas.usoDiario[0].perfilId = 'x')],
  ['marca de perfil ausente', (c) => (c.tabelas.marcas[0].perfilId = 'x')],
  ['uso repetido no mesmo dia', (c) => c.tabelas.usoDiario.push(c.tabelas.usoDiario[0])],
  ['cartão repetido', (c) => c.tabelas.cartoes.push({ ...c.tabelas.cartoes[0], posicao: 9 })],
  ['mídia repetida', (c) => c.midias.push(c.midias[0])],
  ['mídia que ninguém usa', (c) => (c.tabelas.cartoes[0].foto = null)],
  ['mídia fora da lista', (c) => c.midias.pop()],
  ['gravação no lugar da foto', (c) => (c.tabelas.cartoes[0].foto = 'midias/2.m4a')],
  ['mídia vazia', (c) => (c.midias[0].tamanho = 0)],
  ['nome com pasta acima', (c) => (c.midias[0].nome = c.tabelas.cartoes[0].foto = '../1.jpg')],
  ['endereço completo', (c) => (c.midias[0].nome = c.tabelas.cartoes[0].foto = 'file:///1.jpg')],
])('recusa: %s', (_caso, estragar) => {
  const copia = minima();
  estragar(copia);
  expect(() => lerManifesto(copia)).toThrow(/^danificada/);
});

it.each([null, 7, [], {}, { formato: 'obf' }])('não é cópia: %j', (bruto) => {
  expect(() => lerManifesto(bruto)).toThrow(Recusa);
  expect(() => lerManifesto(bruto)).toThrow(/^nao-e-copia/);
});

it('escreve no singular e no plural', () => {
  expect(descreverContagens({ perfis: 1, cartoes: 27, fotos: 0, gravacoes: 1 })).toBe(
    '1 perfil, 27 cartões, 0 fotos e 1 gravação',
  );
  expect(descreverAusentes(0)).toBeNull();
  expect(descreverAusentes(1)).toMatch(/^1 foto ou gravação não foi encontrada/);
});
