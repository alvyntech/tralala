/** O que chega ao papel. O PDF em si só sai no aparelho; aqui se confere a página dele. */

import { createElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { CATALOGO } from '@/domain/catalogo';
import { folhasDaPrancha } from '@/domain/folha';
import { resolverGrade } from '@/domain/grade';
import type { Cartao, Personagem, Prancha } from '@/domain/tipos';
import { montarDocumento } from '../documento';
import type { AparenciaDaFolha } from '../FolhaDesenhada';
import { emTexto } from '../svg';

vi.mock('react-native', () => ({ View: 'div' }));
vi.mock('expo-image', () => ({ Image: 'img' }));
vi.mock('react-native-svg', () => ({
  default: 'svg',
  Circle: 'circle',
  ClipPath: 'clipPath',
  Defs: 'defs',
  Ellipse: 'ellipse',
  FeColorMatrix: 'feColorMatrix',
  Filter: 'filter',
  G: 'g',
  Image: 'image',
  Path: 'path',
  Rect: 'rect',
  Text: 'text',
}));

const APARENCIA: AparenciaDaFolha = {
  personagem: 'original',
  tamanhoDoTexto: 'normal',
  altoContraste: false,
  visualDiscreto: false,
  pretoEBranco: false,
};
const PERSONAGENS: Personagem[] = ['original', 'teo', 'lia', 'dani'];
const FOTO = 'data:image/jpeg;base64,AAAA';

function prancha(indice: number, mudancas: Record<string, Partial<Cartao>> = {}): Prancha {
  const { id, nome, categoria, cartoes } = CATALOGO[indice]!;
  return {
    id,
    nome,
    categoria,
    ordem: indice,
    cartoes: cartoes.map(({ conceito, rotulo }, posicao) => ({
      id: conceito,
      conceito,
      rotulo,
      categoria,
      arte: { tipo: 'ilustracao', conceito },
      voz: { tipo: 'sintetizada' },
      posicao,
      oculto: false,
      basico: false,
      personalizado: false,
      ...mudancas[conceito],
    })),
  };
}

const documento = (
  qual: Prancha,
  aparencia: Partial<AparenciaDaFolha> = {},
  fotoDe: (cartao: Cartao) => string | null = () => null,
) =>
  montarDocumento({
    folhas: folhasDaPrancha(qual, resolverGrade('2x3', 390)),
    aparencia: { ...APARENCIA, ...aparencia },
    fotoDe,
    letras: { 900: 'LETRA' },
  });

const contar = (texto: string, parte: string) => texto.split(parte).length - 1;
/** Só o que se lê na folha. */
const textos = (html: string) =>
  [...html.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(([, texto]) => texto);

describe('os desenhos', () => {
  it.each(PERSONAGENS)('todas as cenas de %s viram SVG comum', (personagem) => {
    CATALOGO.forEach((_, indice) => {
      const html = documento(prancha(indice), { personagem });
      expect(html).not.toMatch(/undefined|NaN|\[object/);
      expect(html).not.toMatch(/ (strokeWidth|strokeLinecap|rotation|origin)=/);
    });
  });

  it('usam o personagem escolhido', () => {
    const folhas = PERSONAGENS.map((personagem) => documento(prancha(0), { personagem }));
    expect(new Set(folhas).size).toBe(PERSONAGENS.length);
  });

  it.each(PERSONAGENS)('em preto e branco, não sobra nenhuma cor em %s', (personagem) => {
    const comCor = CATALOGO.flatMap((_, indice) => {
      const html = documento(prancha(indice), { personagem, pretoEBranco: true });
      return [...html.matchAll(/(?:fill|stroke)="([^"]+)"/g)]
        .map(([, cor]) => cor!)
        .filter((cor) => cor !== 'none' && !/^#(..)\1\1$/i.test(cor));
    });
    expect(new Set(comCor)).toEqual(new Set());
  });

  it('atributo que só existe no app acusa erro, em vez de mudar o desenho', () => {
    expect(() => emTexto(createElement('g', { rotation: 10 } as never))).toThrow('rotation');
  });
});

describe('a folha', () => {
  it('só traz o nome da prancha, os rótulos à vista e os créditos', () => {
    const html = documento(prancha(0, { fome: { oculto: true } }));
    expect(textos(html).join(' | ')).toBe(
      'Tralalá · Preciso | QUERO ÁGUA | BANHEIRO | QUERO DORMIR | ESTOU COM DOR | PRECISO DE AJUDA | Ilustrações © Alvyn Tech · Todos os direitos reservados · Nunito (SIL OFL 1.1)',
    );
  });

  it('sai uma por página da prancha, numerada', () => {
    const html = documento(prancha(3));
    expect(contar(html, '<svg')).toBe(2);
    expect(textos(html)).toContain('Tralalá · Falar · folha 2 de 2');
  });

  it('não busca nada na rede nem no aparelho', () => {
    expect(documento(prancha(0), {}, () => FOTO)).not.toMatch(/https?:|file:/);
  });

  it('o texto da família não quebra a página', () => {
    const html = documento(prancha(0, { fome: { rotulo: 'PÃO & <MEL> "JÁ"' } }));
    expect(html).toContain('&lt;MEL&gt;');
    expect(html).not.toContain('<MEL>');
  });
});

describe('as fotos', () => {
  const comFoto = prancha(0, { agua: { arte: { tipo: 'foto', uri: 'file:///agua.jpg' } } });
  const fotoDe = ({ arte }: Cartao) => (arte.tipo === 'foto' ? FOTO : null);

  it('vão dentro do arquivo, com o crédito', () => {
    const html = documento(comFoto, {}, fotoDe);
    expect(contar(html, `href="${FOTO}"`)).toBe(1);
    expect(textos(html).at(-1)).toContain('Fotos da família');
  });

  it('perdem a cor em preto e branco', () => {
    expect(documento(comFoto, {}, fotoDe)).not.toContain('feColorMatrix');
    expect(documento(comFoto, { pretoEBranco: true }, fotoDe)).toMatch(/filter="url\(#cinza-/);
  });

  it('que não abre dá lugar ao desenho', () => {
    const html = documento(comFoto);
    expect(html).not.toContain('<image');
    expect(textos(html)).toContain('QUERO ÁGUA');
    expect(textos(html).at(-1)).not.toContain('Fotos da família');
  });
});
