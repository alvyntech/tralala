/**
 * Celular deitado: sobra largura e falta altura.
 *
 * A grade continua com as mesmas linhas e colunas, então quem muda é o que fica
 * em volta. Com frase, páginas e pranchas empilhadas, três linhas de cartão
 * teriam uns 44 dp cada num celular comum, menos que o mínimo de toque.
 */

import { useWindowDimensions } from 'react-native';

const ALTURA_BAIXA = 500;

export function useTelaBaixa(): boolean {
  const { width, height } = useWindowDimensions();
  return width > height && height < ALTURA_BAIXA;
}
