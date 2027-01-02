/** A letra cresce até onde a palavra cabe inteira (PRD v7, RF01 e RF06). */

import { describe, expect, it } from 'vitest';

import { larguraDe, letraDoRotulo, rotuloEmLinhas } from '../rotulo';

const FOLGADO = { largura: 400, altura: 200 };
const tamanho = (rotulo: string, desejado: number, espaco = FOLGADO) =>
  letraDoRotulo(rotulo, desejado, espaco).tamanho;

describe('letraDoRotulo', () => {
  it('com espaço, é a que o adulto escolheu', () => {
    expect([22, 26, 30].map((desejado) => tamanho('BANHEIRO', desejado))).toEqual([22, 26, 30]);
  });

  it('diminui para a palavra mais comprida caber em uma linha', () => {
    const espaco = { largura: 110, altura: 200 };
    expect(tamanho('EU', 22, espaco)).toBe(22);
    expect(tamanho('BANHEIRO', 22, espaco)).toBeLessThan(22);
    // Quem manda é a palavra, não o rótulo inteiro.
    expect(tamanho('O BANHEIRO', 22, espaco)).toBe(tamanho('BANHEIRO', 22, espaco));
  });

  it('nunca passa de duas linhas nem da altura', () => {
    const espaco = { largura: 100, altura: 40 };
    const letra = letraDoRotulo('PRECISO DE AJUDA', 30, espaco);
    expect(2 * letra.entrelinha).toBeLessThanOrEqual(espaco.altura);
  });

  it('o texto maior nunca sai menor que o normal', () => {
    for (let largura = 60; largura <= 300; largura += 7) {
      const espaco = { largura, altura: largura / 2 };
      const [normal, grande, maior] = [22, 26, 30].map((d) => tamanho('ESCOVAR OS DENTES', d, espaco));
      expect(grande).toBeGreaterThanOrEqual(normal!);
      expect(maior).toBeGreaterThanOrEqual(grande!);
    }
  });

  it('acento e minúscula contam como a letra que aparece', () => {
    const espaco = { largura: 90, altura: 200 };
    expect(tamanho('água', 40, espaco)).toBe(tamanho('AGUA', 40, espaco));
  });

  it('reserva folga para o acento da primeira linha', () => {
    // Á e Ê chegam a 0,957 da letra; a linha de 1,1 mostra até 0,879.
    const { tamanho: letra, acento } = letraDoRotulo('ÁGUA', 30, FOLGADO);
    expect(acento).toBeGreaterThanOrEqual(letra * (0.957 - 0.879));
  });

  it('tem um mínimo, e aceita rótulo vazio e tela sem medida', () => {
    expect(tamanho('OTORRINOLARINGOLOGISTA', 22, { largura: 80, altura: 40 })).toBe(12);
    expect(tamanho('EU', 22, { largura: -10, altura: -10 })).toBe(12);
    expect(tamanho('', 22)).toBe(22);
  });
});

describe('rotuloEmLinhas', () => {
  const linhas = (rotulo: string, largura: number) =>
    rotuloEmLinhas(rotulo, 22, { largura, altura: 200 }).linhas;

  it('quebra entre palavras, só quando precisa', () => {
    expect(linhas('QUERO ÁGUA', 400)).toEqual(['QUERO ÁGUA']);
    expect(linhas('QUERO ÁGUA', 120)).toEqual(['QUERO', 'ÁGUA']);
  });

  it('não perde palavra nem passa da largura, por mais comprido que seja', () => {
    for (const rotulo of ['QUERO IR PARA A CASA DA VOVÓ AGORA MESMO', 'OTORRINOLARINGOLOGISTA']) {
      const { linhas: partes, letra } = rotuloEmLinhas(rotulo, 22, { largura: 90, altura: 60 });
      expect(partes.join(' ')).toBe(rotulo);
      expect(partes.length).toBeLessThanOrEqual(2);
      const semAcento = partes.map((parte) => parte.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
      for (const parte of semAcento) expect(larguraDe(parte) * letra.tamanho).toBeLessThan(90.01);
    }
  });

  it('rótulo vazio não quebra a folha', () => {
    expect(linhas('', 100)).toEqual([]);
  });
});
