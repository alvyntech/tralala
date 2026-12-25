DROP INDEX `idx_cartoes_prancha`;--> statement-breakpoint
ALTER TABLE `cartoes` ADD `posicao` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
-- Escrito à mão: cada cartão recebe o lugar em que a criança já o vê. Os visíveis
-- ficam juntos, na ordem de antes, e os ocultos vão para depois deles.
UPDATE `cartoes` SET `posicao` = `lugares`.`lugar`
FROM (
	SELECT `id`, ROW_NUMBER() OVER (PARTITION BY `prancha_id` ORDER BY `oculto`, `ordem`, rowid) - 1 AS `lugar`
	FROM `cartoes`
) AS `lugares`
WHERE `cartoes`.`id` = `lugares`.`id`;--> statement-breakpoint
CREATE INDEX `idx_cartoes_prancha` ON `cartoes` (`prancha_id`,`posicao`);