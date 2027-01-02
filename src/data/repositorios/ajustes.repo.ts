/**
 * Ajustes por perfil e o PIN do modo cuidador.
 *
 * O PIN não fica no SQLite: vai para o SecureStore (Keychain no iOS, Keystore
 * no Android) e só como hash SHA-256 com sal. É segredo de acesso, não dado de
 * uso — e o banco vira backup na nuvem um dia.
 */

import { eq } from 'drizzle-orm';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

import { db } from '../db/client';
import { ajustes } from '../db/schema';
import { AJUSTES_PADRAO, paraAjustes } from '../mapeadores';
import type { Ajustes, Personagem, TamanhoDoTexto } from '@/domain/tipos';

const CHAVE_PIN = 'tralala.cuidador.pin';
const CHAVE_SAL = 'tralala.cuidador.sal';

export function lerAjustes(perfilId: string): Ajustes {
  const linha = db.select().from(ajustes).where(eq(ajustes.perfilId, perfilId)).get();
  if (!linha) return AJUSTES_PADRAO;
  return paraAjustes(linha, temPinSincrono());
}

/**
 * Os ajustes de um perfil que acaba de nascer. Ele começa sem animação, a opção
 * mais calma (PRD v7 §5).
 */
export function criarAjustes(perfilId: string, personagem: Personagem = 'original'): void {
  db.insert(ajustes).values({ perfilId, reduzirMovimento: true, personagem }).run();
}

/** Para um perfil que já existia e ficou sem linha. Não muda o que ele via. */
export function garantirAjustes(perfilId: string): void {
  db.insert(ajustes).values({ perfilId }).onConflictDoNothing().run();
}

/** Velocidade entre 0.5 e 1.4 (RF11); guardada como inteiro para evitar float. */
export function definirVelocidadeVoz(perfilId: string, velocidade: number): void {
  const limitada = Math.min(1.4, Math.max(0.5, velocidade));
  db.update(ajustes)
    .set({ velocidadeVoz: Math.round(limitada * 100) })
    .where(eq(ajustes.perfilId, perfilId))
    .run();
}

export function definirTomVoz(perfilId: string, tom: number): void {
  const limitado = Math.min(1.2, Math.max(0.8, tom));
  db.update(ajustes)
    .set({ tomVoz: Math.round(limitado * 100) })
    .where(eq(ajustes.perfilId, perfilId))
    .run();
}

export function definirTamanhoDaFrase(perfilId: string, tamanho: number): void {
  const limitado = Math.min(8, Math.max(2, Math.round(tamanho)));
  db.update(ajustes)
    .set({ tamanhoDaFrase: limitado })
    .where(eq(ajustes.perfilId, perfilId))
    .run();
}

export function definirReduzirMovimento(perfilId: string, reduzir: boolean): void {
  db.update(ajustes)
    .set({ reduzirMovimento: reduzir })
    .where(eq(ajustes.perfilId, perfilId))
    .run();
}

export function definirVozAoTocar(perfilId: string, vozAoTocar: boolean): void {
  db.update(ajustes).set({ vozAoTocar }).where(eq(ajustes.perfilId, perfilId)).run();
}

export function definirAltoContraste(perfilId: string, altoContraste: boolean): void {
  db.update(ajustes).set({ altoContraste }).where(eq(ajustes.perfilId, perfilId)).run();
}

export function definirVisualDiscreto(perfilId: string, visualDiscreto: boolean): void {
  db.update(ajustes).set({ visualDiscreto }).where(eq(ajustes.perfilId, perfilId)).run();
}

export function definirTamanhoDoTexto(perfilId: string, tamanhoDoTexto: TamanhoDoTexto): void {
  db.update(ajustes).set({ tamanhoDoTexto }).where(eq(ajustes.perfilId, perfilId)).run();
}

export function definirPersonagem(perfilId: string, personagem: Personagem): void {
  db.update(ajustes).set({ personagem }).where(eq(ajustes.perfilId, perfilId)).run();
}

/* ── PIN do modo cuidador (RF12) ─────────────────────────────────────────── */

async function calcularHash(pin: string, sal: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${sal}:${pin}`);
}

function temPinSincrono(): boolean {
  // SecureStore só expõe leitura assíncrona; o valor síncrono vem do cache que
  // o `sincronizarEstadoDoPin` preenche na abertura do app.
  return pinEmCache;
}

let pinEmCache = false;

export async function sincronizarEstadoDoPin(): Promise<boolean> {
  const guardado = await SecureStore.getItemAsync(CHAVE_PIN);
  pinEmCache = guardado !== null;
  return pinEmCache;
}

export async function definirPin(pin: string): Promise<void> {
  const sal = Crypto.randomUUID();
  const hash = await calcularHash(pin, sal);
  await SecureStore.setItemAsync(CHAVE_SAL, sal);
  await SecureStore.setItemAsync(CHAVE_PIN, hash);
  pinEmCache = true;
}

export async function conferirPin(pin: string): Promise<boolean> {
  const [hashGuardado, sal] = await Promise.all([
    SecureStore.getItemAsync(CHAVE_PIN),
    SecureStore.getItemAsync(CHAVE_SAL),
  ]);
  if (!hashGuardado || !sal) return false;
  return (await calcularHash(pin, sal)) === hashGuardado;
}

export async function removerPin(): Promise<void> {
  await SecureStore.deleteItemAsync(CHAVE_PIN);
  await SecureStore.deleteItemAsync(CHAVE_SAL);
  pinEmCache = false;
}
