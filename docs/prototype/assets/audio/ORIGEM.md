# Vozes embarcadas

Um MP3 por conceito do [catálogo da demonstração](../../src/catalogo.mjs). Os nomes vêm de `src/domain/catalogo.ts` do projeto Tralalá. O nome do arquivo é o conceito, e o áudio diz o rótulo original em português do Brasil. O app usa estes arquivos sem internet e sem voz instalada no aparelho.

## Origem

| | |
|---|---|
| Modelo | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) v1.0, voz sintética aberta |
| Voz | `pf_dora` (português do Brasil) |
| Arquivos | Cópia sem alteração de `docs/prototype/audio/` do projeto Tralalá, gerados localmente para o protótipo |
| Formato | MP3, 24 kHz, mono |

O pacote traz apenas os áudios prontos. As notas de origem e medição abaixo vêm do projeto Tralalá em `ede65f2`.

## Licença

Conferida em 25/12/2026, no [README](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/README.md) e no [VOICES.md](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) do modelo (revisão `f3ff357`).

- Os pesos do modelo são Apache 2.0. O autor cita o uso em APIs comerciais e diz que o uso em produtos é bem-vindo.
- A tabela de vozes não pede atribuição extra para `pf_dora`.
- O treino do modelo usou também áudio com licença Creative Commons: [Koniwa](https://github.com/koniwa/koniwa) (`tnc`, CC BY 3.0) e [SIWIS](https://datashare.ed.ac.uk/handle/10283/2353) (CC BY 4.0).

## O que falta

**Ninguém aprovou estes áudios ainda.** Antes de publicar, uma pessoa que fala português do Brasil precisa ouvir os 27 e aprovar a pronúncia e a clareza.

Ouça com mais atenção:

- `eu`, `mais`, `ola` e `nao`: o autor do modelo avisa que falas muito curtas saem piores.
- `mais`, `nao-quero` e `gostei`: a voz começa já no primeiro instante do arquivo. Confira se o começo da palavra não foi cortado.

## Silêncio no começo

O silêncio antes da voz conta na meta de 150 ms entre o toque e o som. Medido com o ffmpeg 9.0.2, em janelas de 5 ms, até o som passar de 40 dB abaixo do trecho mais alto: média de 15 ms e máximo de 25 ms. `nao`, `pausa` e `gostei` entraram depois e foram medidos pelo mesmo critério com o mpg123-decoder 1.0: 5, 15 e 0 ms. A média e o máximo dos 27 continuam os mesmos. Por isso, nada foi cortado. O MP3 traz ainda 46 ms de preenchimento do codificador, que o reprodutor pula quando lê o cabeçalho do arquivo.

## Trocar um áudio

Troque o arquivo e mantenha o nome. Se a nova voz for uma gravação humana, registre aqui quem gravou e a autorização de uso.
