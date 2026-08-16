import * as Crypto from 'expo-crypto';

/** Identificador local. Nunca vai para a rede sem conta e consentimento (RF24). */
export function novoId(): string {
  return Crypto.randomUUID();
}

/** Marcas de acento que sobram depois do `normalize('NFD')`. */
const ACENTOS = /[̀-ͯ]/g;

/**
 * Transforma um rótulo digitado em conceito estável: "Chupeta do bebê" vira
 * `chupeta-do-bebe`. O conceito é a identidade do cartão no registro de uso, e
 * precisa sobreviver a uma troca de rótulo.
 */
export function paraConceito(texto: string): string {
  const base = texto
    .normalize('NFD')
    .replace(ACENTOS, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

  return base.length > 0 ? base : 'cartao';
}

/** Garante que o conceito não colida com um já existente: `agua`, `agua-2`, … */
export function conceitoUnico(base: string, existentes: ReadonlySet<string>): string {
  if (!existentes.has(base)) return base;
  let n = 2;
  while (existentes.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}
