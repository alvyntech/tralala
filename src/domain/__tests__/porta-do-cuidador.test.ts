import { describe, expect, it } from 'vitest';

import { moverPorta, type AcontecimentoDaPorta, type Porta } from '../porta-do-cuidador';

const depoisDe = (inicio: Porta, ...acontecimentos: AcontecimentoDaPorta[]) =>
  acontecimentos.reduce(moverPorta, inicio);

describe('porta do cuidador', () => {
  it('abre com o cadeado e a resposta certa', () => {
    expect(depoisDe('fechada', 'pediu-para-entrar')).toBe('perguntando');
    expect(depoisDe('fechada', 'pediu-para-entrar', 'respondeu-a-barreira')).toBe('aberta');
  });

  it('um link para dentro da área não abre: leva à prancha com a pergunta', () => {
    expect(depoisDe('fechada', 'chegou-ao-cuidador')).toBe('perguntando');
    expect(depoisDe('fechada', 'chegou-ao-cuidador', 'chegou-a-prancha')).toBe('perguntando');
    expect(depoisDe('perguntando', 'chegou-ao-cuidador')).toBe('perguntando');
  });

  it('continua aberta de uma tela do cuidador para outra', () => {
    expect(depoisDe('aberta', 'chegou-ao-cuidador', 'chegou-ao-cuidador')).toBe('aberta');
  });

  it('fecha ao voltar para a prancha, e a volta seguinte pergunta de novo', () => {
    expect(depoisDe('aberta', 'chegou-a-prancha')).toBe('fechada');
    expect(depoisDe('aberta', 'chegou-a-prancha', 'chegou-ao-cuidador')).toBe('perguntando');
  });

  it('desistir fecha, e uma resposta atrasada não abre', () => {
    expect(depoisDe('perguntando', 'desistiu')).toBe('fechada');
    expect(depoisDe('perguntando', 'desistiu', 'respondeu-a-barreira')).toBe('fechada');
  });

  it('abrir a prancha não faz pergunta nenhuma', () => {
    expect(depoisDe('fechada', 'chegou-a-prancha')).toBe('fechada');
  });
});
