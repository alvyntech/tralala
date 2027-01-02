# Validação do design novo

**Status: Open.** Nada foi testado em aparelho nem com pessoas ainda. Este é o roteiro da [issue #76](https://github.com/alvyntech/tralala/issues/76) e o lugar para registrar o resultado. O que já foi conferido no simulador está [no fim](#já-conferido-no-simulador) e não substitui nenhum item daqui.

Quatro metas, do [PRD v7](../prd-tralala-v7.md#5-requisitos-não-funcionais-e-design-neuroinclusivo) e da issue:

- a prancha abre em menos de 2 segundos;
- o som começa em menos de 150 ms;
- cada cartão tem pelo menos 2 × 2 cm;
- nenhuma cena do personagem padrão é ambígua.

Os desenhos novos só vão para o [teste com famílias](teste-com-familias.md) depois disto.

## Antes de começar

- Use um Android de entrada e um iPhone. Se puder, também um tablet.
- Instale uma versão de release ([roteiro](versoes-de-teste.md)). Para comparar antes e depois, use a `v1.0.0-beta.2`, que tem o visual antigo, e depois a versão nova.
- Instalar a versão antiga por cima da nova pode não funcionar. Meça primeiro a antiga e depois atualize.
- Use dados de teste. Não registre nome, foto, vídeo nem nada que identifique uma criança.

## 1. Abertura e som

**Abertura.** Feche o app de vez. Filme a tela em câmera lenta, a 240 quadros por segundo, e toque no ícone. Conte do dedo saindo do ícone até os cartões responderem. Repita cinco vezes e registre a mediana e a pior. A animação de abertura sai ao toque: meça sem tocar nela.

**Som.** Siga [Medir do toque até o som](validacao-de-som.md#medir-do-toque-até-o-som), só com o cartão **QUERO ÁGUA**. Os números da versão nova também servem para a tabela da #25.

| Data | Aparelho e sistema | Versão do app | Abertura: mediana / pior (s) | Som: mediana / pior (ms) | Dentro das metas? |
|---|---|---|---|---|---|
| | Android de entrada: | antes | | | |
| | Android de entrada: | depois | | | |
| | iPhone: | antes | | | |
| | iPhone: | depois | | | |

## 2. Tamanho na tela

Com uma régua sobre a tela e o aparelho em pé, na grade automática, meça a largura e a altura de um cartão, sem contar o espaço entre eles. Meça também o botão de ouvir e o de apagar.

| Data | Aparelho | Grade | Cartão (cm) | Ouvir (cm) | Apagar (cm) | 2 × 2 cm ou mais? |
|---|---|---|---|---|---|---|
| | Android de entrada: | | | | | |
| | iPhone: | | | | | |
| | Tablet: | | | | | |

## 3. Telas e ajustes

Em cada linha, abra a prancha, a barreira, o menu do adulto, **Ajustes**, **Primeiros passos** e **Imprimir a prancha**. Procure texto cortado, botão fora da tela e cartão que mudou de lugar. Escreva **ok** ou o que viu.

| Situação | Android de entrada | iPhone | Tablet |
|---|---|---|---|
| Em pé, com os ajustes de fábrica | | | |
| Deitado | | | |
| Letra do sistema no máximo | | | |
| **Alto contraste** ligado | | | |
| **Visual discreto** ligado | | | |
| Ícone na tela inicial, e ícone temático no Android | | | |

## 4. Leitor de tela

Ligue o VoiceOver no iPhone ou o TalkBack no Android e faça sem olhar para a tela. Escreva **ok** ou o que o leitor disse de errado.

| Passo | VoiceOver | TalkBack |
|---|---|---|
| Achar **QUERO ÁGUA** e fazer o cartão falar. A voz do leitor cobre a do cartão? | | |
| Montar **EU** e **QUERO ÁGUA**, ouvir a frase e apagar o último | | |
| Ir à segunda página de **Falar** e voltar | | |
| Trocar de prancha e saber em qual está | | |
| Passar pela barreira, com a pergunta e com o PIN | | |
| Percorrer o menu do adulto e voltar à prancha | | |

## 5. Reconhecer as cenas

Peça a pelo menos três adultos que nunca viram os desenhos, um de cada vez. As fonoaudiólogas da [revisão do vocabulário](revisao-vocabulario.md) podem fazer isto na mesma sessão, antes de ver os rótulos.

1. Abra [cenas-sem-rotulo.html](cenas-sem-rotulo.html) no navegador, a partir da pasta completa do projeto. Ela mostra uma cena por vez, sem a palavra e em ordem embaralhada.
2. Comece por **A (original)**, que é o personagem padrão: o app usa esse desenho até o adulto escolher outro. Para **B**, **C** e **D**, chame outras pessoas, porque quem já viu uma cena reconhece as seguintes.
3. Pergunte só: "O que esta criança quer dizer?" Não corrija nem dê pista.
4. Anote a primeira resposta, com as palavras da pessoa. Não escreva quem respondeu.

Uma cena é **ambígua** quando duas ou mais pessoas entendem outra coisa, ou quando uma delas troca a cena pelo par da coluna "Atenção com".

Copie a tabela para cada personagem. Ela tem as respostas: não a deixe à vista.

**Personagem:** A (original) · **Pessoas:**

| Cena | Palavra | Atenção com | O que entenderam | Ambígua? | Mudança sugerida |
|---|---|---|---|---|---|
| 1 | TOMAR BANHO |  | | | |
| 2 | ESTOU FELIZ |  | | | |
| 3 | NÃO QUERO | não | | | |
| 4 | ESTOU COM FOME | dor | | | |
| 5 | CALÇAR O SAPATO |  | | | |
| 6 | ESTOU COM MEDO | tristeza | | | |
| 7 | ACABOU | pausa | | | |
| 8 | OLÁ |  | | | |
| 9 | QUERO DORMIR |  | | | |
| 10 | QUERO |  | | | |
| 11 | QUERO BRINCAR |  | | | |
| 12 | ESTOU COM DOR | fome | | | |
| 13 | GOSTEI |  | | | |
| 14 | ESCOVAR OS DENTES |  | | | |
| 15 | NÃO | não quero | | | |
| 16 | ESTOU CANSADO |  | | | |
| 17 | QUERO ÁGUA |  | | | |
| 18 | ESTOU TRISTE | medo | | | |
| 19 | MAIS |  | | | |
| 20 | QUERO PASSEAR |  | | | |
| 21 | PAUSA | acabou | | | |
| 22 | ESTOU BRAVO |  | | | |
| 23 | PRECISO DE AJUDA |  | | | |
| 24 | VESTIR A ROUPA |  | | | |
| 25 | EU |  | | | |
| 26 | ESTOU CALMO |  | | | |
| 27 | BANHEIRO |  | | | |

## O que fazer com o resultado

| Resultado | Próximo passo |
|---|---|
| Tudo dentro das metas | Preencher as tabelas e fechar a issue #76 |
| Abertura ou som fora da meta, só na versão nova | Abrir uma issue P1 com aparelho e números. O visual novo não sai antes de corrigir |
| Cartão com menos de 2 cm | Abrir uma issue com aparelho, grade e medida |
| Cena ambígua | Abrir uma issue com a cena, o que entenderam e a mudança sugerida. Depois de corrigir, mostrar a cena a outras pessoas |
| O leitor de tela não alcança ou não diz algo | Abrir uma issue com a tela e o passo |

Corrigir um desenho não muda o conceito, a palavra nem o lugar do cartão.

## Já conferido no simulador

Em 1º de janeiro de 2027, com o código de `development` depois do #93, em JavaScript de release. O simulador não mede abertura, som nem tamanho real. As medidas em centímetros são **calculadas** pela densidade da tela de cada modelo.

| O que | iPhone SE | iPad Air 11" |
|---|---|---|
| Cartão em pé, na grade automática | 2,76 × 2,20 cm | 5,08 × 6,16 cm |
| Cartão com o aparelho deitado | **3,35 × 1,42 cm** | não conferido |
| Botão de ouvir | 0,87 × 0,87 cm | 2,23 × 1,08 cm |
| Prancha com a letra do sistema no máximo | sem texto cortado | não conferido |
| Prancha com alto contraste | sem texto cortado | não conferido |
| Barreira com PIN, em pé com letra ampliada e deitada | todas as teclas visíveis | não conferido |

Dois pontos para olhar com atenção no aparelho:

- **Deitado, o cartão do iPhone SE tem 1,42 cm de altura**, menos que os 2 cm do PRD. O app já avisa em **Ajustes** que deitado os cartões ficam menores. Falta decidir se isso basta. **Open.**
- **Com a letra do sistema no máximo, o desenho encolhe** para dar lugar à palavra, principalmente em EU, MAIS e OLÁ. Confira se a criança que se guia pelo desenho ainda o reconhece. **Open.**
