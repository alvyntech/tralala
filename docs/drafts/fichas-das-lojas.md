# Fichas da App Store e do Google Play

**Status: Proposed.** Textos e respostas da [issue #27](https://github.com/alvyntech/tralala/issues/27), prontos para copiar. Nada foi preenchido nas lojas, e nenhum advogado revisou.

As fichas não usam “terapia”, “tratamento”, “reabilitação” nem “desenvolve a fala”, e não prometem resultado ([PRD v7 §7](../prd-tralala-v7.md#7-brasil-privacidade-e-lojas)).

## Nome

Busca de 25/12/2026. **O nome “Tralala” já está em uso na App Store do Brasil**, por um app de utilidades de outra empresa. Há ainda “TraLaLa - Cântece pentru copii”, de músicas infantis. A App Store pode recusar “Tralalá” sozinho, por isso a proposta leva um complemento.

- [ ] Reservar o nome no App Store Connect, que é o teste definitivo
- [ ] Buscar “Tralalá” e “Tralala” na [base de marcas do INPI](https://busca.inpi.gov.br), nas classes 9, 41 e 42. Uma busca comum na web não achou registro, mas ela não substitui a base
- [ ] Buscar no Google Play

## Textos

| Campo | Texto | Limite |
|---|---|---|
| Nome, nas duas lojas | Tralalá: fala com cartões | 30 |
| Subtítulo, App Store | A criança toca, o app fala | 30 |
| Descrição curta, Google Play | A criança toca no desenho e o app fala. Sem internet, conta ou anúncio. | 80 |
| Palavras-chave, App Store | CAA,comunicação,alternativa,prancha,não verbal,autismo,pictograma,voz,figuras,fono | 100 |

**Descrição, nas duas lojas**

> A criança toca no desenho. O app fala.
>
> O Tralalá é um app de comunicação para crianças pequenas que ainda não falam ou falam pouco. Cada cartão é uma palavra, dita em voz alta e em português do Brasil.
>
> PARA A CRIANÇA
> • 27 cartões ilustrados para pedir, recusar, dizer o que sente e comentar
> • Um toque, uma palavra. Dá para juntar cartões numa frase
> • Cada cartão fica sempre no mesmo lugar
> • Sem anúncio, sem prêmio e sem tela de compra
>
> PARA O ADULTO
> • Crie cartões com fotos da casa e da família
> • Grave a sua voz em qualquer cartão
> • Ajuste a grade, o contraste, a letra, o movimento e a voz
> • Anote as palavras que faltaram
> • Guarde tudo num arquivo e leve para outro aparelho
>
> PRIVACIDADE
> O Tralalá não tem conta e não coleta dados. Fotos, vozes e registro de uso ficam no aparelho e só saem quando o adulto manda ou pelo backup do próprio aparelho.
>
> Os cartões que vêm no app falam sem internet. Todo cartão fala sempre, de graça.
>
> Ferramenta de apoio à comunicação. Não substitui avaliação ou acompanhamento fonoaudiológico.

**Endereços**

- Política de privacidade: <https://tralala.alvyntech.com/politica-de-privacidade/>
- Site e suporte: <https://tralala.alvyntech.com>, com tralala@alvyntech.com

## Imagens que faltam

As capturas dependem do app rodando em aparelho, com dados fictícios e sem foto de criança.

- [ ] Capturas de iPhone, iPad e Android: a prancha Preciso, uma frase montada, a criação de cartão com foto de objeto, os ajustes e a tela Sobre
- [ ] Google Play: ícone de 512 × 512 e imagem de destaque de 1024 × 500

## Formulários de privacidade

| Pergunta | Resposta | Por quê |
|---|---|---|
| App Store: coleta dados? | Não, “Data Not Collected” | Nada é transmitido para nós nem para terceiros pelo app |
| Google: coleta ou compartilha dados? | Não | Para o Google, coletar é [transmitir para fora do aparelho](https://support.google.com/googleplay/android-developer/answer/10787469). O que o adulto exporta é ação dele |
| Rastreia o usuário? | Não | Não há SDK de anúncio ou medição, nem código do aparelho |
| Usa o ID de publicidade? | Não | Nenhuma dependência instalada pede `AD_ID` |

Confira de novo no build que for enviado, inclusive o tráfego de rede: a análise até aqui foi só do código e das dependências.

## Formulários de público infantil

| Pergunta | Resposta proposta |
|---|---|
| App Store: categoria | Educação, na categoria Kids, faixa de até 5 anos |
| Google: público-alvo | Até 5 anos |
| Anúncios ou compras | Nenhum |
| Links para fora | Só na área do cuidador, atrás do PIN ou da pergunta |
| Conteúdo sensível, chat ou conteúdo de outros usuários | Nenhum |

Antes de confirmar:

- **A categoria Kids da Apple é um compromisso.** As regras dela continuam valendo nas próximas versões, mesmo que o app saia da categoria ([regra 1.3](https://developer.apple.com/app-store/review/guidelines/#kids-category)). Fora dela, a ficha não pode dizer que o app é para crianças (regra 2.3.8), o que não combina com o Tralalá.
- **No Google, marcar também adultos** torna o público misto, com exigências próprias, como a tela neutra de idade ([política Famílias](https://support.google.com/googleplay/android-developer/answer/9893335)).
- O Google também pede a declaração de apps de saúde. Responda conforme o enquadramento que o jurídico confirmar.

## Para a revisão jurídica

- [ ] A [política](https://tralala.alvyntech.com/politica-de-privacidade/) e a página [O que este app não coleta](https://tralala.alvyntech.com/privacidade/), que já estão no ar
- [ ] LGPD, art. 14: linguagem, papel do responsável e base legal das mensagens de suporte
- [ ] Se é preciso nomear um encarregado de dados ou se basta o canal de contato
- [ ] ECA Digital: aplicabilidade a um app sem conta, anúncio ou interação
- [ ] Anvisa, RDC 657/2022: se a descrição mantém o app fora do enquadramento de dispositivo médico
- [ ] A voz do sistema e o backup do aparelho, diante da resposta “não coleta”
- [ ] Uso do termo “autismo” nas palavras-chave
