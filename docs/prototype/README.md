# Tralalá · Personagens e prancha de comunicação

Abra [a prancha](index.html) no navegador ou comece [comparando os desenhos](personagens.html). A [prévia de celular e tablet](mobile.html) permite alternar entre quatro larguras. Baixe a pasta `prototype/` inteira para manter os links entre páginas e os PDFs. A prancha funciona sozinha, com fonte, imagens e voz em português do Brasil incluídas no HTML.

Esta proposta de design foi feita sobre o catálogo, a identidade e a demonstração do Tralalá v7, na revisão `ede65f2` do projeto `app-tralala`. O código nativo continua separado. **Use apenas dados fictícios.**

Depois dela, em 30/12/2026, as mãos e os gestos das 81 ilustrações foram revisados. Em 31/12/2026 entrou a proposta de [ícone novo](marca/README.md). O app ainda não tem nada desta versão: o trabalho está no épico [#61](https://github.com/alvyntech/tralala/issues/61).

## Experimente em dois minutos

1. A prancha abre em **Preciso**. Toque no copo para ouvir “quero água”. Apague a frase e, em **Falar**, toque em **EU** e **QUERO**. Complete em outra prancha. Use **Ouvir** ou toque na faixa da frase. Na segunda página de **Falar** ficam **NÃO**, **PAUSA** e **GOSTEI**.
2. Escolha até quatro cartões. Se a criança tocar em um quinto, ele pode falar sozinho, mantendo a frase intacta. Com a voz ao toque desligada, é possível ouvir esse cartão pelo botão de som avulso.
3. Abra o cadeado **Cuidador** e responda à conta exibida. **Primeiros passos** apresenta três exemplos curtos para a pessoa adulta. A criança pode usar a prancha desde o primeiro toque, sem concluir o guia.
4. Em **Personagem**, compare Téo, Lia, Dani e Original. A seleção só afeta a prancha ao confirmar. Téo aparece ao abrir a demonstração nova. Uma cópia web v7 sem essa escolha abre com os desenhos originais. A troca mantém fotos, posições e vozes.
5. Em **Voz e tela**, experimente **Visual discreto**, contraste, tamanho do texto, velocidade, fala ao toque e redução de movimento. O movimento começa reduzido. Ao habilitá-lo, a resposta do cartão dura 100 ms, a entrada da palavra leva 130 ms e as transições do cuidador chegam a 190 ms. A preferência do sistema por movimento reduzido tem prioridade.
6. Em **Meus cartões**, oculte uma palavra. Confira que o lugar continua reservado na prancha e na folha de impressão. Uma mudança intencional entre duas e três colunas reorganiza a grade. Girar a tela preserva a escolha e pode permitir rolagem quando falta espaço.

## Desenhos e papel

Cada personagem tem as mesmas 27 cenas. Téo tem cabelo ondulado, Lia usa dois coques e Dani veste um moletom. A família pode escolher uma aparência mais madura ou mais discreta em qualquer idade. A posição da mão, o olhar e a postura diferenciam intenção, necessidade, emoção e recusa. As páginas mantêm a marca, a fonte Nunito, as cores das categorias e as palavras que a criança já conhece.

- [Antes e depois das mãos](galeria/antes-e-depois.html) registra as 81 ilustrações deste protótipo antes e depois da revisão. Escolha um personagem e toque em um cartão para ampliar. Veja também [seis exemplos lado a lado](galeria/revisao-maos.png). Em **PAUSA**, as mãos formam um T. Em **NÃO QUERO**, as palmas ficam abertas à frente do corpo. A opção **Original** da prancha foi preservada.
- [Folha de poses](galeria/personagens.png) e catálogos de [Téo](galeria/teo-27.png), [Lia](galeria/lia-27.png) e [Dani](galeria/dani-27.png).
- Em [Personagens](personagens.html), filtre por prancha. Toque numa cena para compará-la com a original ou selecione **Ver a 120 px sem texto**. A galeria serve para discussão com adultos e não altera os ajustes da criança.
- Os 81 SVGs ficam em [ilustracoes](ilustracoes/), [galeria/lia](galeria/lia/) e [galeria/dani](galeria/dani/). [cartoes](cartoes/) contém a série de Téo com o rótulo convertido em curvas.
- Os PDFs abaixo são os cartões iniciais em cinco páginas A4. Para imprimir cartões adaptados, use **Cuidador → Imprimir prancha**. Há prévia em cores e em preto e branco.

| Personagem | Duas colunas | Três colunas |
|---|---|---|
| Téo | [Vertical](galeria/pranchas-a4.pdf) | [Horizontal](galeria/pranchas-horizontal-a4.pdf) |
| Lia | [Vertical](galeria/pranchas-lia-a4.pdf) | [Horizontal](galeria/pranchas-lia-horizontal-a4.pdf) |
| Dani | [Vertical](galeria/pranchas-dani-a4.pdf) | [Horizontal](galeria/pranchas-dani-horizontal-a4.pdf) |

## Ícone

![O ícone novo ao lado dos outros apps da Alvyn Tech](marca/previa.png)

A pasta [marca](marca/README.md) traz o desenho editável, a miniatura, as camadas do Android e os PNG. É uma proposta: a aba destas páginas e o app ainda usam o ícone "la" sobre azul.

## Dados da demonstração

O navegador tenta gravar os ajustes e cartões em `localStorage` na chave `tralala.prototipo.personagens.1`. Arquivos locais podem ter restrições de armazenamento. Não há histórico de toques da criança. O PIN de quatro dígitos demonstra o fluxo e dura até a página recarregar. A conta pode ser resolvida por uma criança maior. Esses mecanismos de teste não protegem dados sensíveis.

A câmera, o microfone e o compartilhamento dependem do navegador, das permissões e do sistema. Os cartões iniciais usam os [27 áudios do projeto](assets/audio/ORIGEM.md). Para palavras adaptadas, há gravação ou síntese quando existe voz local compatível. A cópia JSON pode conter texto, fotos e gravações sem criptografia. **Acesso e dados** apaga o conteúdo da demonstração local. Arquivos salvos fora dela permanecem separados.

## Integração futura

A pasta [integracao](integracao/) traz uma proposta em React Native com `react-native-svg`. Compare `Ilustracao.tsx` com `src/features/ilustracoes/Ilustracao.tsx` do projeto. Os arquivos `escolha.ts`, `teo.tsx`, `lia.tsx` e `dani.tsx` correspondem à subpasta `redesign/` desse componente. O atributo opcional `estiloVisual` aceita `original`, `teo`, `lia` ou `dani`. O padrão proposto para o app existente é `original`. Fotos têm precedência. `cenas.ts` é uma exportação separada de Téo como SVG em texto.

Ainda é preciso conectar a escolha à interface nativa do cuidador, à persistência, à impressão e às cópias, verificar migração e medir a abertura do app e a resposta da voz. A pasta `lojas/` do pacote original não foi trazida: os textos e as pendências das lojas ficam em [fichas das lojas](../drafts/fichas-das-lojas.md), e a política de privacidade já está publicada no site.

## Como avaliar se o desenho ajuda

- **Reconhecimento.** Mostre as imagens sem rótulo a um adulto que ainda não as viu. Peça que conte o que entendeu. Compare especialmente fome e dor, medo e tristeza, pausa e acabou, não e não quero. Anote qual parte do desenho foi ambígua. Repita com as duas fonoaudiólogas previstas no PRD, incluindo as palavras e os 27 áudios.
- **Escolha e conforto.** Com consentimento, ofereça uma comparação curta entre os desenhos. A criança pode apontar, olhar, gesticular ou manter o que já usa. Preserve o meio de comunicação habitual. Encerre se ela recusar ou afastar o aparelho. Nenhum pedido deve depender de concluir o teste.
- **Rotina.** A seção 8 do PRD prevê quatro semanas com 5 a 8 famílias do grupo inicial de 2 a 5 anos. Observe se uma palavra continua fácil de achar depois de trocar o desenho ou passar para a folha impressa. Confira se **PAUSA** precisa de acesso mais direto. Para crianças maiores, faça uma rodada separada e pergunte o que parece infantil, cansativo ou difícil de usar. Não inferir preferência a partir da idade ou do diagnóstico.
- **Evidência para revisão.** Registre apenas cena, versão da arte, situação, interpretação espontânea e alteração sugerida. Evite identificadores, imagens, gravações e contagem de toques das crianças. Ainda não houve avaliação com famílias nem aprovação das ilustrações ou da voz para uso final.

## Manutenção e verificações

Os HTMLs prontos não dependem de instalação. Para editar, use os arquivos de `src/` e execute na raiz desta pasta com Node.js. As dependências de desenvolvimento para testes e geração de arte estão em `package.json`.

| Comando | Resultado |
|---|---|
| `npm run build` | Recompõe a prancha, a galeria e a prévia móvel sem dependências externas. |
| `npm test` | Testa os fluxos e artefatos em jsdom, com reprodução de áudio simulada. |
| `node testes/navegador.cjs` | Cria `testes/navegador.html` para abrir no navegador e inspecionar 13 dimensões. |
| `npm run exportar` | Recria SVGs, folhas, PDFs e componentes. Requer fontkit, rsvg-convert e pdfunite. |
| `TRALALA=../.. npm run test:nativo` | Verifica os tipos dos cinco arquivos contra as dependências instaladas do projeto, sem emitir código. |

Os testes de interação, cópias, artefatos e tipos passaram. No Chrome, a prancha passou nas verificações de 44 estados em cada uma das 13 dimensões, incluindo 320 × 568 e 568 × 320. Os 27 MP3 foram decodificados. A revisão visual incluiu os três personagens a 120 px sem rótulo e em ampliação. A aprovação de pronúncia, a latência sonora, os alvos físicos, VoiceOver, TalkBack, câmera e gravação em dispositivos reais continuam pendentes.

O comparador e a imagem com seis exemplos são registros fixos desta revisão. Os comandos de geração preservam esses dois arquivos.

## Versões anteriores

| Versão | Onde |
|---|---|
| v7, a base desta proposta | [HTML único](tralala-v7.html) e [versão editável com o roteiro](v7/README.md) |
| v0, histórica | [Página](v0.html) e [guia](LEIA-ME-v0.md) |

Cada protótipo guarda os dados em uma chave própria do navegador, e eles não são compartilhados.
