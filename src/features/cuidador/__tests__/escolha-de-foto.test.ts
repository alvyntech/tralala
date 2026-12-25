/**
 * A foto que fica pronta depois que o adulto foi para outra tela não abre nada por
 * cima dela. O hub continua montado embaixo, então o que vale é o foco. Não há
 * componente aqui: o React de mentira só guarda o que o hook pede.
 */

import { beforeEach, expect, it, vi } from 'vitest';

import { useEscolhaDeFoto } from '../useEscolhaDeFoto';
import type { ResultadoDaFoto } from '../midia';

const falso = vi.hoisted(() => ({
  entregar: (_foto: unknown): void => undefined,
  focar: (): (() => void) => () => undefined,
  apagar: vi.fn(),
  alerta: vi.fn(),
}));

vi.mock('react', () => ({
  useCallback: (funcao: unknown) => funcao,
  useEffect: (efeito: () => void) => efeito(),
  useRef: (current: unknown) => ({ current }),
  useState: (inicial: unknown) => [inicial, () => undefined],
}));
vi.mock('expo-router', () => ({
  useFocusEffect: (efeito: typeof falso.focar) => void (falso.focar = efeito),
}));
vi.mock('react-native', () => ({ Alert: { alert: falso.alerta }, Linking: {} }));
vi.mock('@/data/midia', () => ({ apagarMidia: falso.apagar }));
vi.mock('../midia', () => ({
  escolherFoto: () => new Promise((resolver) => (falso.entregar = resolver)),
}));

const FOTO: ResultadoDaFoto = { tipo: 'pronta', uri: 'file:///foto.jpg' };

beforeEach(() => vi.clearAllMocks());

it('com a tela em foco, entrega a foto', async () => {
  const { escolher } = useEscolhaDeFoto();
  falso.focar();
  const escolhida = escolher('galeria');
  falso.entregar(FOTO);

  expect(await escolhida).toBe('file:///foto.jpg');
  expect(falso.apagar).not.toHaveBeenCalled();
});

it('com outra tela por cima, apaga a foto e não avisa nada', async () => {
  const { escolher } = useEscolhaDeFoto();
  const desfocar = falso.focar();
  const escolhida = escolher('galeria');
  desfocar();
  falso.entregar(FOTO);

  expect(await escolhida).toBeNull();
  expect(falso.apagar).toHaveBeenCalledWith('file:///foto.jpg');
  expect(falso.alerta).not.toHaveBeenCalled();
});

it('de volta à tela, a próxima foto vale', async () => {
  const { escolher } = useEscolhaDeFoto();
  falso.focar()();
  falso.focar();
  const escolhida = escolher('camera');
  falso.entregar(FOTO);

  expect(await escolhida).toBe('file:///foto.jpg');
});
