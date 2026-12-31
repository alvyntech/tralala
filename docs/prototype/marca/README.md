# Tralalá · Voz

O círculo representa o toque no cartão. As duas ondas mostram a voz saindo do balão. O roxo `#6C3BFF`, o ciano `#00C2D1` e a dobra em `#4924B8` seguem a identidade da Alvyn Tech.

![Comparação com Pitoku, Job Concierge e Pipali](previa.png)

| Arquivo | Uso |
| --- | --- |
| [simbolo.svg](simbolo.svg) | Desenho editável com fundo transparente |
| [icone.svg](icone.svg) e [tralala-1024.png](tralala-1024.png) | Ícone quadrado com fundo branco. O sistema aplica os cantos arredondados. |
| [mini.svg](mini.svg) | Miniatura transparente de 16 e 32 px, com uma onda e sem o recorte circular |
| [android-foreground.png](android-foreground.png) | Primeiro plano adaptativo para usar sobre fundo branco |
| [android-mono.png](android-mono.png) | Máscara de transparência para a cor escolhida pelo sistema |

Para atualizar os arquivos, edite `simbolo.svg` e `mini.svg`. Com Node.js e `rsvg-convert` disponíveis, rode `node exportar-icones.mjs` nesta pasta. O script gera os SVGs derivados, as camadas Android e os PNGs de 16, 32, 48, 96, 180, 192, 512 e 1024 px. A prévia comparativa é uma imagem separada.
