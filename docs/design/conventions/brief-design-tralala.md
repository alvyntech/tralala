# Brief de Design — Cartões Ilustrados do Tralalá

> Documento para colar no **Claude Design**. É o PRD v4.0 reduzido ao que um designer precisa saber, mais a especificação dos 24 cartões da v0.
> Anexe junto o arquivo `docs/design/assets/tralala-cartoes-exemplo.svg` (referência de estilo, não de qualidade final — o objetivo é superá-lo).

---

## Prompt de abertura (cole isto primeiro)

> Preciso de um conjunto de 24 cartões ilustrados para um app de comunicação alternativa (CAA) usado por crianças não falantes de 3 a 6 anos. Cada cartão mostra uma cena desenhada representando uma ação, necessidade ou sensação — a criança toca, o app fala em voz alta.
>
> Comece por uma **folha de personagem**: o mesmo menino em 4 poses base (frente, de lado, sentado, com os braços levantados), para eu aprovar o traço antes de você desenhar os 24 cartões.
>
> Depois disso, desenhe os cartões da seção "Os 24 cartões" seguindo a direção visual, os tokens e os critérios de aceite abaixo. Entregue um SVG por cartão, nomeado pelo conceito.

---

## 1. Contexto em um parágrafo

Tralalá dá voz a crianças que não falam. A criança não lê: ela reconhece a cena. Um cartão que precisa de explicação falhou. O desenho é a interface — não é ilustração decorativa em volta de um botão, é o botão. Isso muda a prioridade de tudo: legibilidade a 30 cm em tela de celular vem antes de estilo, charme ou originalidade.

## 2. Quem olha o desenho

Criança de 3 a 6 anos, com fala ausente ou emergente, muitas vezes autista. Navega por **imagem, cor e posição**. Tem motricidade fina variável — toca fora do alvo, toca repetido. Processa mal cena poluída: cada elemento extra no cartão é ruído que compete com o gesto principal.

---

## 3. Direção visual

Vetorial chapado, contorno limpo, personagem consistente. Sem gradiente, sem sombra projetada, sem textura, sem fundo cenográfico. A cena é o personagem + no máximo um objeto.

**Não fazer**: estilo "corporate flat" com pessoas sem rosto; personagem genérico de banco de imagens; cores pastel de baixo contraste; perspectiva ou profundidade; expressão ambígua.

### Tokens

| Papel | Hex |
|---|---|
| Pele | `#F0C08A` |
| Bochecha | `#E9A98C` |
| Cabelo / traço facial | `#3A2E2A` |
| Camiseta | `#2E7D8F` |
| Fundo do cartão | `#FFFFFF` |
| Rótulo | `#202842` |

**Bordas por categoria** (a cor forte vive na borda, nunca atrás do desenho):

| Categoria | Borda | Fundo do círculo |
|---|---|---|
| Necessidades | `#E07B39` | `#FBEDE1` |
| Emoções e sensações | `#3E6FB0` | `#E7EFF9` |
| Dia a dia (ações) | `#2E8B57` | `#E8F4EC` |
| Núcleo de frase | `#6B5B95` | `#EDEAF4` |

**Tipografia do rótulo**: sem serifa, peso bold, caixa alta, cor `#202842`. Uma linha sempre que couber; rótulo longo quebra em duas, nunca reduz abaixo de 22 px.

### Anatomia do cartão

```
┌──────────────────────────┐  320 × 400, raio 28
│   ╭──────────────╮       │  borda 6px = cor da categoria
│   │   círculo    │       │  círculo de fundo r=128, tom da categoria
│   │   ILUSTRAÇÃO │       │  personagem centrado, ocupa ~70% da altura útil
│   ╰──────────────╯       │
│                          │
│      ROTULO EM CAIXA     │  baseline y≈368, centralizado
└──────────────────────────┘
```

No app, as medidas são as de `src/design-system/tokens.ts`: a borda é mais fina, e a de baixo é mais grossa, para o cartão parecer uma tecla. Logo depois do toque, o fundo fica no tom suave da categoria por um instante.

### Símbolo da prancha

Cada prancha tem um símbolo, para quem não lê achar o caminho: gota em Preciso, rosto em Sinto, casa em Dia a dia e balão em Falar. Uma prancha só da família usa uma estrela. Os desenhos ficam em `src/features/prancha/components/SimboloDaPrancha.tsx`.

### Folha de personagem

Menino de aparência infantil, cabeça grande em relação ao corpo (proporção ~1:2,5), cabelo curto escuro com franja, olhos redondos escuros, bochechas marcadas. Mesma roupa em todos os cartões: camiseta teal.

Rosto: olhos e boca resolvem a emoção sozinhos. Sem sobrancelha nos estados neutros — usar sobrancelha só onde a emoção exige (bravo, com medo).

**Os outros personagens.** Desde a v7 há mais três conjuntos com as mesmas cenas: Téo, de cabelo ondulado, Lia, de dois coques, e Dani, de moletom. O menino acima é o **original**. A família escolhe um, e a prancha inteira usa só ele. Os três saem de `docs/prototype/src/personagens.mjs`, pelo comando `npm run personagens`.

*(A autora pode ajustar cabelo, tom de pele e cor da camiseta na aprovação da folha de personagem — o resto do sistema não muda.)*

---

## 4. Os 24 cartões

### Necessidades — borda `#E07B39`
| Conceito | Rótulo | Cena |
|---|---|---|
| `fome` | ESTOU COM FOME | as duas mãos sobre a barriga, boca em curva descendente |
| `agua` | QUERO ÁGUA | copo levado em direção à boca, boca aberta |
| `banheiro` | BANHEIRO | de pé ao lado de um vaso sanitário, uma mão apontando para ele |
| `dormir` | QUERO DORMIR | cabeça inclinada sobre as duas mãos unidas, olhos fechados |
| `dor` | ESTOU COM DOR | uma mão sobre o local (cabeça), sobrancelhas franzidas, boca tensa |
| `ajuda` | PRECISO DE AJUDA | braço estendido para frente, palma aberta para o observador |

### Emoções — borda `#3E6FB0`
| Conceito | Rótulo | Cena |
|---|---|---|
| `feliz` | ESTOU FELIZ | braços levantados, boca em sorriso largo, olhos em arco |
| `triste` | ESTOU TRISTE | ombros caídos, uma lágrima, boca em curva descendente |
| `bravo` | ESTOU BRAVO | punhos fechados junto ao corpo, sobrancelhas em V, boca reta |
| `medo` | ESTOU COM MEDO | mãos junto ao peito, olhos arregalados, corpo levemente recuado |
| `cansado` | ESTOU CANSADO | pálpebras baixas, um bocejo, uma mão esfregando o olho |
| `calmo` | ESTOU CALMO | postura relaxada, olhos fechados, boca em sorriso pequeno |

### Dia a dia — borda `#2E8B57`
| Conceito | Rótulo | Cena |
|---|---|---|
| `escovar-dentes` | ESCOVAR OS DENTES | escova na mão junto à boca, bolhinhas de espuma |
| `banho` | TOMAR BANHO | dentro da banheira, espuma até o peito, chuveirinho acima |
| `vestir` | VESTIR A ROUPA | camiseta sendo puxada pela cabeça, braços para cima |
| `sapato` | CALÇAR O SAPATO | sentado, uma mão em cada lado de um tênis, pé estendido |
| `brincar` | QUERO BRINCAR | agachado ao lado de uma bola, mãos apoiadas nela |
| `passear` | QUERO PASSEAR | de pé, mochila nas costas, uma mão apontando para fora do cartão |

### Núcleo de frase — borda `#6B5B95`
| Conceito | Rótulo | Cena |
|---|---|---|
| `eu` | EU | personagem apontando com o indicador para o próprio peito |
| `quero` | QUERO | as duas mãos estendidas para frente, palmas para cima |
| `nao-quero` | NÃO QUERO | as duas mãos à frente do corpo, palmas para fora, cabeça virada de lado |
| `mais` | MAIS | pontas dos dedos das duas mãos se tocando à frente do peito |
| `acabou` | ACABOU | os dois braços abertos para os lados, palmas para cima, ombros erguidos |
| `ola` | OLÁ | uma mão levantada acenando, sorriso |

---

## 5. Critérios de aceite

- **AC1 — Teste dos 30 cm**: cartão reduzido a 120 px de largura, sem o rótulo, ainda identificável por um adulto que nunca viu o conjunto. Este é o critério que reprova mais desenho; teste antes de entregar.
- **AC2 — Um personagem por prancha**: mesmo rosto, mesmo cabelo, mesma roupa em todos os cartões de um conjunto. Variação de traço entre cartões quebra o reconhecimento. Há mais de um conjunto, mas a criança vê um de cada vez, e cada conjunto precisa ter todas as cenas.
- **AC3 — Um objeto no máximo**: nada de cenário, móveis de fundo, plantinha no canto.
- **AC4 — Contraste AA (4.5:1)** entre rótulo e fundo, e entre a silhueta do personagem e o círculo de fundo.
- **AC5 — Emoções distinguíveis entre si**: triste, bravo, com medo e cansado precisam ser diferenciáveis lado a lado, não só isolados.
- **AC6 — Nada que compita**: sem confete, brilho, estrelinha, movimento sugerido ou elemento decorativo.
- **AC7 — Sem texto dentro da ilustração**, exceto o rótulo do cartão. A criança não lê.

## 6. Formato de entrega

O protótipo v0 já está pronto e lê os arquivos direto de uma pasta `assets/`. Para entrar sem nenhum ajuste de código, entregue **duas versões**:

**A) Ilustração isolada — é esta que a v0 consome**
- Um SVG por conceito, `viewBox="0 0 320 300"`, **sem moldura, sem borda colorida e sem rótulo** (o app desenha os dois).
- Nome do arquivo = conceito da tabela: `escovar-dentes.svg`, `nao-quero.svg`, `fome.svg`.
- Conteúdo dentro de um grupo `<g id="ilustracao">`.
- Personagem centrado em x=160, cabeça por volta de y=130, base do tronco em y≈272 — assim os 24 ficam alinhados entre si na grade.

**B) Cartão completo — para apresentação e impressão**
- Mesmo desenho em `viewBox="0 0 320 400"`, com a borda da categoria e o rótulo.

**Em ambas**: traço em `path`, sem imagem rasterizada embutida, sem fonte externa (rótulo convertido em `path`). Entregue também uma folha de contato em PNG com os 24 lado a lado — é nela que dá para ver se alguma emoção ficou parecida demais com outra.

## 7. O que vem depois

As ilustrações finais serão redesenhadas pela autora. Este conjunto é a base de produção da v0: precisa ser bom o suficiente para uso real com uma criança, e consistente o suficiente para servir de guia ao traço definitivo.
