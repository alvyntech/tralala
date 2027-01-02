/** Liga o destaque do cartão tocado a um componente. A regra está em `destaque.ts`. */

import { useEffect, useMemo, useState } from 'react';

import type { Cartao } from '@/domain/tipos';
import { criarToqueComDestaque } from './destaque';

export function useToqueComDestaque(aoTocar: (cartao: Cartao) => void) {
  const [destacadoId, setDestacadoId] = useState<string | null>(null);
  // Identidade estável enquanto `aoTocar` não muda, para o `memo` dos cartões valer.
  const toque = useMemo(() => criarToqueComDestaque(aoTocar, setDestacadoId), [aoTocar]);
  useEffect(() => toque.cancelar, [toque]);

  return { destacadoId, tocar: toque.tocar };
}
