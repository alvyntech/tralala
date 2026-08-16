# Tralalá v0 — como usar

## Abrir
Abra `v0.html` no navegador do celular ou tablet. Não instala nada, não pede conta, funciona offline.

No iPhone/iPad, use **Safari** e adicione à tela de início (Compartilhar → Adicionar à Tela de Início) — abre em tela cheia e guarda o registro de uso entre as sessões.

> Se você abrir o arquivo direto da pasta de downloads (`file://`), alguns navegadores não guardam o registro entre aberturas. O jeito mais confiável é publicar num GitHub Pages e abrir pelo endereço — aí o registro persiste e você atualiza a v0 com um push.

## Trocar os desenhos pelos do Claude Design
Crie uma pasta `assets/` ao lado do HTML e coloque lá os SVGs com o **nome do conceito**:

```
v0.html
assets/
  fome.svg   agua.svg   banheiro.svg   dormir.svg   dor.svg   ajuda.svg
  feliz.svg  triste.svg bravo.svg      medo.svg     cansado.svg calmo.svg
  escovar-dentes.svg  banho.svg  vestir.svg  sapato.svg  brincar.svg  passear.svg
  eu.svg  quero.svg  nao-quero.svg  mais.svg  acabou.svg  ola.svg
```

Cada arquivo que existir substitui o desenho embutido automaticamente. Não precisa editar uma linha de código — a prancha referencia o conceito, nunca o caminho.

**Importante**: exporte só a **ilustração** (`<g id="ilustracao">`), sem a borda colorida e sem o rótulo. A moldura e o texto quem desenha é a v0, senão fica duplicado.

## Modo cuidador
Botão ⚙ no canto inferior direito, atrás de uma pergunta simples de número (barreira parental). Lá dentro:

- **Nome da criança** — usado nos resumos.
- **Hoje** — resumo do dia em frase pronta: "pediu água 12 vezes, pediu para ir ao banheiro 9 vezes…", com total de toques, cartões diferentes e frases montadas. Botão para copiar.
- **Últimos 7 dias** — o mesmo em recorte semanal, mais a contagem por dia (dá para ver se o uso está subindo ou caindo).
- **Uso por cartão** — toques, dias distintos e quais já passaram de 3 dias (regra do "livre para sempre").
- **Palavra que faltou** — anote na hora o que ele quis pedir e não tinha cartão. É o dado mais valioso da v0.5.
- **Voz** — velocidade e teste.
- **Registro** — baixar em CSV ou copiar.

## Frase
Tocar num cartão fala o rótulo e adiciona à tira do topo. `▶` fala a frase inteira, `⌫` apaga o último (toque duplo limpa tudo).

## O que já está implementado do PRD
Toque → fala imediata · debounce de 300 ms · posição fixa dos cartões · sem animação · contraste AA nos rótulos · offline · nenhuma tela de venda.
