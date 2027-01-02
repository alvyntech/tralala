/**
 * Schema do banco local — SQLite é a fonte de verdade (PRD §8, local-first).
 *
 * A hierarquia é `perfil → prancha → cartao`, como o PRD pede. A nuvem, quando
 * existir, faz backup; nada aqui depende dela.
 *
 * Este arquivo não importa nada do resto do app de propósito: o `drizzle-kit`
 * lê ele em Node, fora do Metro, e não resolve os aliases `@/`.
 */

import { sql } from 'drizzle-orm';
import { index, integer, primaryKey, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

/** Perfil da criança (RF15). Qualquer família pode ter vários. */
export const perfis = sqliteTable('perfis', {
  id: text('id').primaryKey(),
  nome: text('nome').notNull().default(''),
  avatar: text('avatar'),
  criadoEm: text('criado_em')
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const pranchas = sqliteTable(
  'pranchas',
  {
    id: text('id').primaryKey(),
    perfilId: text('perfil_id')
      .notNull()
      .references(() => perfis.id, { onDelete: 'cascade' }),
    nome: text('nome').notNull(),
    categoria: text('categoria').notNull(),
    ordem: integer('ordem').notNull().default(0),
  },
  (tabela) => [index('idx_pranchas_perfil').on(tabela.perfilId, tabela.ordem)],
);

export const cartoes = sqliteTable(
  'cartoes',
  {
    id: text('id').primaryKey(),
    pranchaId: text('prancha_id')
      .notNull()
      .references(() => pranchas.id, { onDelete: 'cascade' }),
    /** Identidade semântica do cartão. A prancha referencia isto, nunca um arquivo. */
    conceito: text('conceito').notNull(),
    rotulo: text('rotulo').notNull(),
    categoria: text('categoria').notNull(),
    /** 'ilustracao' (desenho embarcado, resolvido pelo conceito) ou 'foto'. */
    arteTipo: text('arte_tipo').notNull().default('ilustracao'),
    /**
     * Caminho da foto quando arteTipo = 'foto', a partir da pasta de documentos do
     * app (`cartoes/fotos/x.jpg`). Nunca o endereço completo, que muda quando o
     * iPhone atualiza o app. Nunca sai do aparelho sozinha.
     */
    arteUri: text('arte_uri'),
    /** 'sintetizada' (motor do aparelho) ou 'gravada' (áudio da família). */
    vozTipo: text('voz_tipo').notNull().default('sintetizada'),
    /** Caminho da gravação (`cartoes/audios/x.m4a`), relativo como `arteUri`. */
    vozUri: text('voz_uri'),
    /**
     * Sobra da primeira versão, quando o lugar saía da ordem dos visíveis. Não é
     * lida nem escrita: quem manda é `posicao`. Fica para guardar o dado antigo.
     */
    ordem: integer('ordem').notNull().default(0),
    /**
     * Lugar do cartão na prancha, a partir de 0. É do cartão mesmo oculto, e pode
     * haver buraco entre dois. A página é `posicao / capacidade` da grade.
     */
    posicao: integer('posicao').notNull().default(0),
    oculto: integer('oculto', { mode: 'boolean' }).notNull().default(false),
    /** Necessidade básica. Herdada da v6; não decide se o cartão fala. */
    basico: integer('basico', { mode: 'boolean' }).notNull().default(false),
    /** Criado pela família (RF07). */
    personalizado: integer('personalizado', { mode: 'boolean' }).notNull().default(false),
  },
  (tabela) => [index('idx_cartoes_prancha').on(tabela.pranchaId, tabela.posicao)],
);

/**
 * Toques por cartão POR DIA (RF20). Guarda o histórico em dias distintos, que
 * um total não reconstrói — por isso a chave primária é (perfil, conceito, dia).
 * É só registro: não libera nem bloqueia cartão (PRD v7 §6).
 */
export const usoDiario = sqliteTable(
  'uso_diario',
  {
    perfilId: text('perfil_id')
      .notNull()
      .references(() => perfis.id, { onDelete: 'cascade' }),
    conceito: text('conceito').notNull(),
    /** `AAAA-MM-DD` no fuso do aparelho. */
    data: text('data').notNull(),
    toques: integer('toques').notNull().default(0),
  },
  (tabela) => [
    primaryKey({ columns: [tabela.perfilId, tabela.conceito, tabela.data] }),
    index('idx_uso_data').on(tabela.perfilId, tabela.data),
  ],
);

/** Frases montadas e reproduzidas por dia (RF21). */
export const frasesDiarias = sqliteTable(
  'frases_diarias',
  {
    perfilId: text('perfil_id')
      .notNull()
      .references(() => perfis.id, { onDelete: 'cascade' }),
    data: text('data').notNull(),
    frases: integer('frases').notNull().default(0),
  },
  (tabela) => [primaryKey({ columns: [tabela.perfilId, tabela.data] })],
);

/** A palavra que a criança quis pedir e não tinha cartão (RF22). */
export const palavrasQueFaltaram = sqliteTable(
  'palavras_que_faltaram',
  {
    id: text('id').primaryKey(),
    perfilId: text('perfil_id')
      .notNull()
      .references(() => perfis.id, { onDelete: 'cascade' }),
    texto: text('texto').notNull(),
    data: text('data').notNull(),
  },
  (tabela) => [index('idx_faltou_perfil').on(tabela.perfilId, tabela.data)],
);

/** Ajustes por perfil. Uma linha por perfil. */
export const ajustes = sqliteTable('ajustes', {
  perfilId: text('perfil_id')
    .primaryKey()
    .references(() => perfis.id, { onDelete: 'cascade' }),
  /** 'auto' ou um `FormatoGrade` de `domain/tipos.ts`, em colunas x linhas. */
  grade: text('grade').notNull().default('auto'),
  velocidadeVoz: integer('velocidade_voz').notNull().default(95),
  tomVoz: integer('tom_voz').notNull().default(100),
  tamanhoDaFrase: integer('tamanho_da_frase').notNull().default(4),
  /**
   * Perfil novo grava ligado (`criarAjustes`). O padrão da coluna continua
   * desligado: ele fala por quem já usava o app, e esse não muda sozinho.
   */
  reduzirMovimento: integer('reduzir_movimento', { mode: 'boolean' }).notNull().default(false),
  /** Desligada, o cartão só fala pela frase. */
  vozAoTocar: integer('voz_ao_tocar', { mode: 'boolean' }).notNull().default(true),
  altoContraste: integer('alto_contraste', { mode: 'boolean' }).notNull().default(false),
  /** Menos cor e sem relevo na prancha. Começa desligado para todos. */
  visualDiscreto: integer('visual_discreto', { mode: 'boolean' }).notNull().default(false),
  /** Um `TamanhoDoTexto` de `domain/tipos.ts`. Só o rótulo do cartão muda. */
  tamanhoDoTexto: text('tamanho_do_texto').notNull().default('normal'),
  /**
   * Um `Personagem` de `domain/tipos.ts`. O padrão fala por quem já usava o app: a
   * criança reconhece a palavra pelo desenho, e ele não muda sozinho (ADR 0003).
   */
  personagem: text('personagem').notNull().default('original'),
});

/**
 * Sobra da assinatura simulada. A v1 não lê nem escreve aqui: o lançamento é
 * gratuito (PRD v7, RF05).
 *
 * A tabela fica porque tirá-la do schema geraria um `DROP TABLE`, e isso
 * apagaria os dados de quem já instalou o app.
 */
export const plano = sqliteTable('plano', {
  id: integer('id').primaryKey().default(1),
  instaladoEm: text('instalado_em').notNull(),
  assinaturaAtiva: integer('assinatura_ativa', { mode: 'boolean' }).notNull().default(false),
  renovaEm: text('renova_em'),
  pagamentoFalhouEm: text('pagamento_falhou_em'),
  sincronizadoEm: text('sincronizado_em'),
});

/** Estado do app que não pertence a nenhum perfil (ex.: perfil ativo). */
export const estadoDoApp = sqliteTable(
  'estado_do_app',
  {
    chave: text('chave').notNull(),
    valor: text('valor').notNull(),
  },
  (tabela) => [unique('uq_estado_chave').on(tabela.chave)],
);

export type PerfilLinha = typeof perfis.$inferSelect;
export type PranchaLinha = typeof pranchas.$inferSelect;
export type CartaoLinha = typeof cartoes.$inferSelect;
export type UsoDiarioLinha = typeof usoDiario.$inferSelect;
export type AjustesLinha = typeof ajustes.$inferSelect;
