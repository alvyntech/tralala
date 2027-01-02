# Todo cartão fala sempre

Até a v6 do PRD, a fala dependia do plano. Depois do primeiro mês sem assinatura, só continuavam falando um cartão de cada necessidade básica e os cartões usados em três dias distintos, o “vocabulário conquistado”. Os outros apareciam apagados e, ao toque, só vibravam. Decidimos retirar essa condição: **nenhum cartão deixa de falar por plano, tempo de instalação ou histórico de uso**, e isso inclui os cartões da família e as palavras nunca tocadas. Para uma criança que não fala, tocar e não ser ouvida é a falha que o app existe para evitar, e ela não tem como saber que o motivo é uma cobrança.

A regra está no [PRD v7, RF05](../prd-tralala-v7.md#rf05--monetização-ética-e10), e entrou no app na [issue #6](https://github.com/alvyntech/tralala/issues/6).

## Opções consideradas

- **Manter o bloqueio e proteger o vocabulário conquistado (v4.1 a v6).** Perdeu porque uma palavra nova, no 31º dia, continuaria muda justamente quando a criança a tenta pela primeira vez.
- **Cobrar por recursos do adulto, sem tocar na fala.** Continua possível para depois da v1. O RF05 lista exemplos e o que precisa permanecer gratuito.

## Consequências

- O toque não consulta plano, data de instalação nem `uso_diario`. O registro por dia continua existindo, mas só informa o cuidador.
- A v1 não vende nada, e a assinatura simulada foi retirada.
- Oferta futura só pode existir na área do cuidador, atrás da barreira parental, e nunca pode condicionar a fala.
- O adulto pode desligar a voz ao tocar, por conforto sensorial (RF06). O cartão continua falando pela frase. Se ela está cheia, a faixa oferece um botão que fala só o cartão que não coube. É uma preferência reversível, sem relação com plano.
