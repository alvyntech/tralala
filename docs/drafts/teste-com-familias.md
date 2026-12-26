# Teste fechado com 5 a 8 famílias

**Status: Proposed.** Plano e roteiro da [issue #29](https://github.com/alvyntech/tralala/issues/29), a partir do [PRD v7 §8](../prd-tralala-v7.md#8-plano-de-validação-e-critérios-de-sucesso). Nenhuma família foi convidada. O termo está em [termo-de-consentimento.md](termo-de-consentimento.md).

**Este repositório é público.** Nomes, contatos, termos assinados, anotações das conversas e relatos ficam fora dele. Aqui entram só o método e a decisão final, sem nada que identifique alguém.

## Antes do primeiro convite

- [ ] Termo revisado pelo jurídico, inclusive a dúvida sobre comitê de ética
- [ ] Versão instalável nas duas lojas ([#24](https://github.com/alvyntech/tralala/issues/24))
- [ ] Som testado em aparelhos reais, sem cenário mudo e sem aviso ([#25](https://github.com/alvyntech/tralala/issues/25))
- [ ] Vocabulário revisado pelas duas fonoaudiólogas ([#22](https://github.com/alvyntech/tralala/issues/22)). Mudar um cartão no meio do teste atrapalha quem já aprendeu o lugar dele
- [ ] Atualização por cima da versão anterior sem perda de dados
- [ ] Lugar privado para contatos e anotações, com acesso só de quem acompanha
- [ ] Uma pessoa responsável por responder às famílias, e outra para cobrir a ausência dela

## Quem convidar

De 5 a 8 famílias com criança de 2 a 5 anos que não fala ou fala pouco. Busque variedade, sem exigir laudo:

- Android de entrada e iPhone, e um tablet se possível;
- famílias que já usam pranchas e famílias que nunca usaram;
- pelo menos parte delas fora do círculo de amigos, que tende a elogiar.

Se a criança tem acompanhamento fonoaudiológico, sugira que a família conte ao profissional. Se ela já usa outro sistema de comunicação, o Tralalá não deve substituí-lo durante o teste.

**Convite, para mandar por mensagem**

> Oi, [nome]! Estamos fazendo o Tralalá, um app em que a criança toca num desenho e o celular fala a palavra. Procuramos famílias com crianças de 2 a 5 anos que ainda não falam ou falam pouco para testar em casa por quatro semanas.
>
> É de graça e sem compromisso: vocês usam quando fizer sentido, e conversamos uns 15 minutos por semana. Não pedimos foto, vídeo nem laudo. O teste avalia o app, não a criança, e dá para sair quando quiser.
>
> Se tiver interesse, mando o termo com todos os detalhes para você ler antes de decidir.

## O que as lojas mostram

O app não tem telemetria, mas a loja mostra alguns dados de quem testa:

- **TestFlight:** [sessões, falhas, dia da instalação e versão](https://testflight.apple.com/). Convide por **link público**: assim o [nome e o e-mail não aparecem](https://developer.apple.com/help/app-store-connect/test-a-beta-version/view-tester-information/). Limite o número de vagas do link e não o divulgue.
- **Google Play:** exige o [e-mail da conta numa lista ou num Grupo do Google](https://support.google.com/googleplay/android-developer/answer/9845334?hl=en). Peça só esse e-mail.

**Não use o número de sessões na decisão.** Ele é uma forma de medir tempo de tela, o que o PRD exclui. A pergunta sobre uso é feita à família.

**A versão do TestFlight para de abrir 90 dias depois do envio.** Envie uma versão nova antes disso enquanto houver família usando. Uma criança que passou a contar com o app não pode perdê-lo porque o teste acabou.

## O calendário

| Quando | O que acontece |
|---|---|
| Semana 0 | Conversa inicial, termo assinado, instalação |
| Dia 2 ou 3 | Mensagem curta: "O som está saindo? Alguma dúvida?" |
| Semanas 1 a 3 | Conversa de 15 minutos |
| Semana 4 | Conversa final, de 30 minutos |
| Até uma semana depois | Decisão registrada e retorno às famílias |

Cada família conta as próprias quatro semanas a partir da instalação.

## Conversa inicial (30 a 40 minutos)

1. Leia o termo junto, responda às perguntas e só siga depois da assinatura.
2. Combine o melhor dia e canal para as conversas.
3. Instale com a família. Anote modelo do aparelho, sistema e versão do app.
4. No painel do cuidador, use **Testar o som**.
5. Mostre um cartão novo com foto de um objeto, a gravação da voz e **Palavra que faltou**.
6. Em **Guardar e restaurar**, guardem uma cópia `.tralala` num lugar da família. Ela não vem para nós.
7. Explique como usar: o adulto também toca nos cartões ao falar, deixa o app por perto e não cobra resposta.
8. Repita as duas regras: **se a criança recusar, pare**, e **mantenha os outros jeitos de se comunicar**.

## Conversa de cada semana (15 minutos)

Comece pela pergunta aberta e anote com as palavras da família:

1. Como foi a semana com o app?
2. Conte uma vez em que ele ajudou. E uma em que atrapalhou ou não serviu.
3. **Algum cartão ficou sem som?** Qual, em que aparelho e o que estava acontecendo?
4. **Alguma coisa sumiu ou mudou de lugar?**
5. Faltou alguma palavra?
6. A criança recusou ou se incomodou? O que vocês fizeram?
7. Algo no app deu trabalho para você?
8. Quer continuar na próxima semana?

As perguntas 3 e 4 são feitas **sempre**, mesmo que esteja tudo bem: a decisão depende delas.

**Não pergunte** quantas vezes ou quanto tempo a criança usou, quantas palavras ela aprendeu nem se está falando mais. Se a família contar por conta própria, ouça, mas não registre como resultado do app.

Não dê orientação clínica. Se surgir dúvida sobre a fala ou o comportamento, sugira conversar com quem acompanha a criança.

## Conversa final (30 minutos)

Além das perguntas da semana:

1. **Vocês usaram o app nesta última semana?** (sim ou não)
2. Se pararam, quando e por quê?
3. Em que momentos ele entrou na rotina?
4. Se o app sumisse amanhã, faria falta?
5. O que precisa mudar antes de outras famílias usarem?
6. Vocês indicariam para outra família? O que diriam?
7. Querem continuar usando?

Depois, confirme que há uma cópia `.tralala` recente e lembre que a família pode pedir para apagar o que guardamos.

## Quando algo dá errado

| O que aconteceu | O que fazer |
|---|---|
| Cartão sem som | Responder no mesmo dia. Conferir com **Testar o som** e abrir uma issue |
| Cartões, fotos ou gravações sumiram | Pedir que não desinstale. Tentar a cópia `.tralala`. **Suspender novas instalações e versões** até achar a causa |
| Cartão mudou de lugar sem o adulto pedir | Tratar como perda de dados |
| Dado de uma família foi parar onde não devia | Parar o teste e chamar o jurídico |
| A criança se angustia com o app | Parar de usar. A família decide se volta |

**Na issue,** escreva só o defeito: "Cartão com gravação não falou no Android 13 depois de uma ligação". Nada de nome, idade, cidade, código da família, frase da conversa ou captura com foto e nome.

Peça às famílias que também não mandem captura com foto da criança. Se chegar uma, apague.

Durante as quatro semanas, publique só correções. Nenhuma versão nova muda cartão de lugar.

## Ficha de cada família

Copie para o lugar privado. Use um código (F1, F2…) e guarde a lista que liga código e nome em outro arquivo.

| Código | Aparelho e sistema | Início | Semana | Ficou sem som? | Perdeu algo? | Recusa ou incômodo? | Usou na semana? | Palavras que faltaram | Pedidos e observações |
|---|---|---|---|---|---|---|---|---|---|
| F1 | | | 1 | | | | | | |

## A decisão

| Critério do PRD v7 §8.2 | Como contar | Resultado |
|---|---|---|
| Pelo menos 50% usando na quarta semana | Respostas "sim" à pergunta 1 da conversa final, divididas por **todas as famílias que instalaram**, inclusive as que desistiram | |
| Zero queixas de falta de som | Toda queixa conta, mesmo resolvida | |
| Zero perda de dados | Inclui cartão que mudou de lugar sozinho | |

O mínimo de famílias usando é 3 de 5, 3 de 6, 4 de 7 ou 4 de 8. Com tão poucas famílias, isso é um sinal, e não uma estatística: não cite a porcentagem em divulgação.

**Proposta de regra**

- **Publicar:** os três critérios foram atendidos.
- **Corrigir e repetir:** houve falta de som ou perda de dados. Achar a causa, corrigir e testar de novo por [duas semanas], com as famílias que quiserem.
- **Repensar:** menos da metade usava na quarta semana. Ler os motivos antes de mexer em qualquer coisa.

Queixa por volume no zero ou fone esquecido também conta. O app não percebe esses casos, então ela mostra se o teste de som basta.

Registre na issue #29:

> **Decisão:** [publicar, corrigir e repetir ou repensar], em [data].
> **Famílias:** [n] instalaram, [n] usavam na quarta semana.
> **Falta de som:** [n] queixas. **Perda de dados:** [n].
> **Motivos:** […]
> **O que muda antes de publicar:** [issues]
