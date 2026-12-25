ALTER TABLE `ajustes` ADD `voz_ao_tocar` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `ajustes` ADD `alto_contraste` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `ajustes` ADD `tamanho_do_texto` text DEFAULT 'normal' NOT NULL;