-- Escrito à mão: as versões antigas gravavam o endereço completo do arquivo, e no
-- iPhone a pasta do app pode mudar de caminho quando ele atualiza. Fica só o trecho
-- a partir de `cartoes/`. Valor de outro lugar não casa e continua como está.
UPDATE `cartoes` SET `arte_uri` = substr(`arte_uri`, instr(`arte_uri`, '/cartoes/fotos/') + 1)
WHERE instr(`arte_uri`, '/cartoes/fotos/') > 0;--> statement-breakpoint
UPDATE `cartoes` SET `voz_uri` = substr(`voz_uri`, instr(`voz_uri`, '/cartoes/audios/') + 1)
WHERE instr(`voz_uri`, '/cartoes/audios/') > 0;--> statement-breakpoint
UPDATE `perfis` SET `avatar` = substr(`avatar`, instr(`avatar`, '/cartoes/fotos/') + 1)
WHERE instr(`avatar`, '/cartoes/fotos/') > 0;
