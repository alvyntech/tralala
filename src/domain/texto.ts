/** Junta como se fala: "ÁGUA, NÃO e PAUSA". */
export function juntar(partes: readonly string[]): string {
  return partes.length > 1
    ? `${partes.slice(0, -1).join(', ')} e ${partes.at(-1)}`
    : (partes[0] ?? '');
}
