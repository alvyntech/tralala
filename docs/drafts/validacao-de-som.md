# Validação de som em aparelhos

**Status: Open.** Nada foi testado em aparelho ainda. Este é o roteiro da [issue #25](https://github.com/alvyntech/tralala/issues/25) e o lugar para registrar o resultado. O simulador do iOS não serve: a voz do sistema não sai nele.

Duas metas, do [PRD v7](../prd-tralala-v7.md#5-requisitos-não-funcionais-e-design-neuroinclusivo):

- o som começa em menos de 150 ms depois do toque;
- nenhum cenário termina em silêncio sem aviso ao adulto.

## O que o app sabe e o que não sabe

| Situação | O que o adulto vê |
|---|---|
| Nenhuma voz do cartão tocou | Um ponto no cadeado e, no painel, o nome do cartão, o que conferir e o teste de som |
| O aparelho não tem voz em português, ou não responde em 5 segundos | Um aviso no painel |
| Volume no zero, ou som saindo por um fone esquecido | Nada. Para o app, o som tocou |

O app não consegue ler o volume do aparelho sem uma dependência nativa nova. Por isso **Testar o som** está sempre no painel, e depois do teste a tela pergunta se o adulto ouviu.

## Antes de começar

- Use pelo menos um Android de entrada e um iPhone, e um tablet para os cenários, como pede o [PRD v7 §8.1](../prd-tralala-v7.md#81-antes-da-publicação--t1-de-2027).
- Instale uma versão de release: no Android, o APK do build `preview`; no iPhone, o TestFlight ([roteiro](versoes-de-teste.md)). Em desenvolvimento, os áudios vêm pela rede e a medida não vale.
- Em **Ajustes**, deixe a voz ao tocar ligada e a velocidade no padrão.
- Prepare três cartões: um original (**QUERO ÁGUA**), um novo sem gravação (**QUERO SUCO**) e um com a sua gravação. Cada um usa uma fonte de voz diferente.
- Use dados de teste, fora da rotina da criança.

## Medir do toque até o som

1. Deixe o aparelho em silêncio total, com o volume alto e sem fone.
2. Filme a tela e o dedo com outro celular em câmera lenta, a 240 quadros por segundo e com som. Confira se o vídeo guarda o som no tempo certo: bata uma palma e veja se imagem e som coincidem.
3. Toque dez vezes em cada cartão, com pelo menos dois segundos entre os toques. Anote à parte o primeiro toque depois de abrir o app.
4. No vídeo, conte os quadros entre o dedo encostar na tela e o som começar. A 240 quadros por segundo, cada quadro vale cerca de 4 ms, e 150 ms são 36 quadros.
5. Registre a mediana e o pior dos dez.

O app fala quando o dedo sai da tela, então toque rápido. Meça sem Bluetooth: o fone acrescenta um atraso que não é do app. Se quiser, meça com ele à parte.

## Cenários

Em cada um, toque nos três cartões e depois na frase com os três. Anote se cada um falou e, se não falou, se o cadeado ganhou o ponto e se o painel explicou. Antes de anotar que não avisou, espere dez segundos sem tocar em nada: o app tenta todas as vozes do cartão antes de desistir.

1. **Normal.** Volume alto, sem fone.
2. **Modo avião.** Feche o app e abra de novo sem rede. Atenção a **QUERO SUCO**: algumas vozes do sistema precisam da internet.
3. **iPhone no modo silencioso.** Os cartões com áudio devem falar. Falta confirmar se a voz do sistema, em **QUERO SUCO**, também fala.
4. **Fone com fio.** Conecte e desconecte com o app aberto.
5. **Bluetooth.** Conecte, toque, desligue a caixa ou o fone e toque de novo.
6. **Depois de uma ligação.** Receba uma ligação com o app aberto, atenda, desligue e toque. Repita recusando a ligação.
7. **Depois de gravar um áudio.** Grave a voz de um cartão, volte para a prancha e toque. O volume deve ser o mesmo de antes.
8. **Volume no zero.** Nenhum aviso aparece, como explicado acima. Confira se **Testar o som** leva aos passos certos.
9. **Android sem motor de voz.** Desative a conversão de texto em voz nas configurações e abra o app de novo. O painel deve avisar em alguns segundos, e **QUERO SUCO** deve acender o ponto no cadeado.
10. **Voz de volta.** Reative a conversão, abra o app de novo e toque em **QUERO SUCO**. Ele deve falar, e o aviso não deve voltar.

## Resultados: do toque até o som

Copie as três linhas para cada aparelho a mais.

| Data | Aparelho | Sistema e versão | Versão do app | Cartão | Primeiro toque (ms) | Mediana (ms) | Pior (ms) | Menos de 150 ms? |
|---|---|---|---|---|---|---|---|---|
| | Android de entrada:  | | | Original | | | | |
| | Android de entrada:  | | | Sem gravação | | | | |
| | Android de entrada:  | | | Gravado | | | | |
| | iPhone:  | | | Original | | | | |
| | iPhone:  | | | Sem gravação | | | | |
| | iPhone:  | | | Gravado | | | | |

A meta vale para o **pior** dos dez toques, e não só para a mediana.

## Resultados: cenários

Em cada aparelho, escreva **ok**, **mudo** ou **—** quando não se aplica. "Avisou" só importa quando algo ficou mudo.

### Android de entrada

Data, modelo, sistema e versão do app:

| Cenário | Original | Sem gravação | Gravado | Frase | Avisou? | Observações |
|---|---|---|---|---|---|---|
| 1. Normal | | | | | | |
| 2. Modo avião | | | | | | |
| 3. iPhone no silencioso | — | — | — | — | — | |
| 4. Fone com fio | | | | | | |
| 5. Bluetooth | | | | | | |
| 6. Depois de uma ligação | | | | | | |
| 7. Depois de gravar | | | | | | |
| 8. Volume no zero | | | | | | |
| 9. Android sem motor de voz | | | | | | |
| 10. Voz de volta | | | | | | |

### iPhone

Data, modelo, sistema e versão do app:

| Cenário | Original | Sem gravação | Gravado | Frase | Avisou? | Observações |
|---|---|---|---|---|---|---|
| 1. Normal | | | | | | |
| 2. Modo avião | | | | | | |
| 3. iPhone no silencioso | | | | | | |
| 4. Fone com fio | | | | | | |
| 5. Bluetooth | | | | | | |
| 6. Depois de uma ligação | | | | | | |
| 7. Depois de gravar | | | | | | |
| 8. Volume no zero | | | | | | |
| 9. Android sem motor de voz | — | — | — | — | — | |
| 10. Voz de volta | — | — | — | — | — | |

### Tablet

Data, modelo, sistema e versão do app:

| Cenário | Original | Sem gravação | Gravado | Frase | Avisou? | Observações |
|---|---|---|---|---|---|---|
| 1. Normal | | | | | | |
| 2. Modo avião | | | | | | |
| 3. iPhone no silencioso | | | | | | |
| 4. Fone com fio | | | | | | |
| 5. Bluetooth | | | | | | |
| 6. Depois de uma ligação | | | | | | |
| 7. Depois de gravar | | | | | | |
| 8. Volume no zero | | | | | | |
| 9. Android sem motor de voz | | | | | | |
| 10. Voz de volta | | | | | | |

## O que fazer com o resultado

| Resultado | Próximo passo |
|---|---|
| Tudo dentro das metas | Preencher as tabelas e fechar a issue #25 |
| Passou de 150 ms | Abrir uma issue com aparelho, cartão e números. Anotar se foi só no primeiro toque ou em todos |
| Ficou mudo e avisou | Abrir uma issue. A meta foi cumprida, mas a criança ficou sem voz |
| Ficou mudo e não avisou | Abrir uma issue P0. Bloqueia o [teste com famílias](teste-com-familias.md) |

O volume no zero é a exceção conhecida: não avisa, e a orientação fica em **Testar o som**.
