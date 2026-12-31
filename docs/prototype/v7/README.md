# Tralalá · Protótipo da v7

> Versão anterior, guardada como histórico. O protótipo em vigor é o [de personagens](../README.md).

**Para testar no navegador**, abra o [HTML portátil da v7](../tralala-v7.html) no GitHub, clique em **Download raw file** e abra o arquivo baixado. Ele inclui a fonte, a marca, os desenhos e os 27 áudios. A [v0 histórica](../v0.html) também funciona como arquivo único.

**Para editar**, abra [index.html](index.html) com a pasta `prototype/v7/` completa. Não há instalação, servidor, cadastro ou etapa de compilação. O arquivo portátil é uma cópia independente desta versão.

A pergunta do [PRD v7](../../prd-tralala-v7.md) é se a criança consegue pedir, recusar e comentar quando o aparelho está sem rede e sem voz instalada. Use dados fictícios e confira o volume antes de começar. Diante de recusa, interrompa a sessão.

## Experimente a prancha

1. Toque em **QUERO ÁGUA** na segunda posição de **Preciso**. O cartão deve falar e entrar na faixa superior. Limpe a faixa com a lixeira.
2. Em **Falar**, toque em **EU**. Volte a **Preciso**, escolha **QUERO ÁGUA** e toque na frase ou em **Ouvir**. A troca de prancha mantém a frase.
3. Em **Falar**, avance pela seta superior. A segunda página traz **NÃO**, **PAUSA** e **GOSTEI**. São propostas para revisão. Os 24 cartões anteriores mantêm a ordem original.
4. Tente repetir um cartão em menos de 300 ms e experimente dois diferentes na sequência. Só a repetição rápida do mesmo cartão é ignorada. Com quatro cartões na faixa, os próximos toques ainda falam. Use a tecla de apagar para retirar o último ou a lixeira para limpar.

## Área do cuidador

Toque no cadeado e resolva a soma. A pergunta serve como barreira simples. O PIN do aplicativo nativo não faz parte deste teste.

| Ação | O que conferir |
|---|---|
| **Novo cartão** | Escolha uma foto de teste, escreva o rótulo, confira a prancha e grave uma voz de exemplo se desejar. A foto é recortada e comprimida localmente. A gravação termina em até oito segundos. |
| **Meus cartões** | Edite um rótulo ou oculte um cartão. O espaço oculto fica vazio. Para recuperá-lo, desmarque a opção no mesmo cartão. Cada página deve manter pelo menos um cartão visível. |
| **Voz e tela** | Ajuste velocidade, voz ao tocar, movimento, contraste e texto. Com a voz ao tocar desligada, a faixa ainda reproduz a frase. Mudar de duas para três colunas altera a disposição e a orientação do papel. |
| **Imprimir prancha** | Confira a prévia colorida e a monocromática. Use **Imprimir ou salvar PDF**, selecione A4 e desative os cabeçalhos e rodapés do navegador. Cada página da prancha ocupa uma folha. |
| **Guardar e restaurar** | Guarde o JSON, faça uma mudança e abra a cópia. Confira o resumo, cancele e repita confirmando a troca. Um arquivo incompatível deve manter os dados atuais. A opção de compartilhar aparece quando o navegador aceita compartilhar arquivos. |
| **Sobre o Tralalá** | Veja a explicação local de privacidade, as orientações de som e os créditos. A página pública ainda precisa ser publicada. |

## Alcance do teste

- As seis posições de cada página usam duas ou três colunas na abertura. O adulto pode alterar a grade. A prancha cresce por páginas até 24 posições. A numeração é local à prancha.
- O navegador guarda cartões e preferências no `localStorage` sob a chave `tralala.prototipo.v7`. A frase e os toques não são persistidos. O armazenamento por arquivo local varia entre navegadores, pode ter pouco espaço e pode ser apagado. Guarde uma cópia antes de mudar de dispositivo, navegador ou caminho.
- O JSON do protótipo contém as fotos e gravações da família. Não o publique. O limite de leitura é 8 MB e a capacidade efetiva depende do navegador. O arquivo não importa o SQLite do app, o CSV da v0 ou OBF.
- As gravações da família dependem de permissão de microfone e de um formato aceito pelo navegador. Para rótulos personalizados sem gravação, a síntese exige uma voz pt-BR local. Se ela faltar, grave a voz antes de salvar. O seletor de imagens pode oferecer câmera ou galeria conforme o dispositivo.
- O navegador demonstra o fluxo. Latência audível, tamanho físico dos alvos, chave de silêncio, continuidade após reinstalação, impressão em papel e vocabulário ainda precisam de validação com aparelhos e pessoas.

## Arquivos e autoria

| Caminho | Conteúdo |
|---|---|
| [catalogo.js](catalogo.js) | Desenhos vetoriais da v0 e três variações de gesto para revisão. Chaves e ordem conferíveis no [catálogo nativo](../../../src/domain/catalogo.ts). |
| [prototipo.js](prototipo.js) e [prancha.css](prancha.css) | Toque, reprodução, modo cuidador, armazenamento e impressão. Scripts clássicos para abrir direto do disco. |
| [tralala.svg](tralala.svg) | Cópia da [marca horizontal](../../../assets/brand/tralala-linha-unica.svg) do projeto. |
| [audio/](audio/) | Amostras em pt-BR geradas localmente com Kokoro v1.0 e a voz `pf_dora`. MP3 de demonstração, sujeitos à revisão de pronúncia, direitos e qualidade antes da distribuição. |
| [fontes/](fontes/) | Nunito variável, subconjunto latino de `@fontsource-variable/nunito` 5.3.1, com [licença SIL OFL 1.1](fontes/OFL.txt). |

## Histórico e manutenção

A [v0 original](../v0.html) continua disponível com o [guia anterior](../LEIA-ME-v0.md). Ela usa a síntese do navegador, guarda o registro diário em outra chave e exporta CSV. Os protótipos não compartilham dados.

Mantenha `index.html` como entrada. Prefira um arquivo por rota quando houver novas páginas e mantenha os caminhos principais, estados vazios e erros utilizáveis sem servidor. Use o [glossário](../../GLOSSARY.md) e dados fictícios. Após a avaliação, registre o resultado em [rascunhos](../../drafts/README.md) ou uma decisão de arquitetura em [ADR](../../adr/README.md). O código de demonstração não entra no bundle Expo.
