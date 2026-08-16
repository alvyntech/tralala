CREATE TABLE `ajustes` (
	`perfil_id` text PRIMARY KEY NOT NULL,
	`grade` text DEFAULT 'auto' NOT NULL,
	`velocidade_voz` integer DEFAULT 95 NOT NULL,
	`tom_voz` integer DEFAULT 100 NOT NULL,
	`tamanho_da_frase` integer DEFAULT 4 NOT NULL,
	`reduzir_movimento` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`perfil_id`) REFERENCES `perfis`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `cartoes` (
	`id` text PRIMARY KEY NOT NULL,
	`prancha_id` text NOT NULL,
	`conceito` text NOT NULL,
	`rotulo` text NOT NULL,
	`categoria` text NOT NULL,
	`arte_tipo` text DEFAULT 'ilustracao' NOT NULL,
	`arte_uri` text,
	`voz_tipo` text DEFAULT 'sintetizada' NOT NULL,
	`voz_uri` text,
	`ordem` integer DEFAULT 0 NOT NULL,
	`oculto` integer DEFAULT false NOT NULL,
	`basico` integer DEFAULT false NOT NULL,
	`personalizado` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`prancha_id`) REFERENCES `pranchas`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_cartoes_prancha` ON `cartoes` (`prancha_id`,`ordem`);--> statement-breakpoint
CREATE TABLE `estado_do_app` (
	`chave` text NOT NULL,
	`valor` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_estado_chave` ON `estado_do_app` (`chave`);--> statement-breakpoint
CREATE TABLE `frases_diarias` (
	`perfil_id` text NOT NULL,
	`data` text NOT NULL,
	`frases` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`perfil_id`, `data`),
	FOREIGN KEY (`perfil_id`) REFERENCES `perfis`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `palavras_que_faltaram` (
	`id` text PRIMARY KEY NOT NULL,
	`perfil_id` text NOT NULL,
	`texto` text NOT NULL,
	`data` text NOT NULL,
	FOREIGN KEY (`perfil_id`) REFERENCES `perfis`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_faltou_perfil` ON `palavras_que_faltaram` (`perfil_id`,`data`);--> statement-breakpoint
CREATE TABLE `perfis` (
	`id` text PRIMARY KEY NOT NULL,
	`nome` text DEFAULT '' NOT NULL,
	`avatar` text,
	`criado_em` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `plano` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`instalado_em` text NOT NULL,
	`assinatura_ativa` integer DEFAULT false NOT NULL,
	`renova_em` text,
	`pagamento_falhou_em` text,
	`sincronizado_em` text
);
--> statement-breakpoint
CREATE TABLE `pranchas` (
	`id` text PRIMARY KEY NOT NULL,
	`perfil_id` text NOT NULL,
	`nome` text NOT NULL,
	`categoria` text NOT NULL,
	`ordem` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`perfil_id`) REFERENCES `perfis`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_pranchas_perfil` ON `pranchas` (`perfil_id`,`ordem`);--> statement-breakpoint
CREATE TABLE `uso_diario` (
	`perfil_id` text NOT NULL,
	`conceito` text NOT NULL,
	`data` text NOT NULL,
	`toques` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`perfil_id`, `conceito`, `data`),
	FOREIGN KEY (`perfil_id`) REFERENCES `perfis`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_uso_data` ON `uso_diario` (`perfil_id`,`data`);