# Tralalá: app de comunicação alternativa (CAA) em português do Brasil

![Tralalá: a criança toca no desenho, o app fala. Ao lado, os cartões Quero água, Estou feliz, Quero brincar e Não.](docs/design/media/social-preview.png)

O Tralalá é um app de **CAA (Comunicação Aumentativa e Alternativa)** para crianças
de 2 a 5 anos que ainda não falam ou falam pouco, autistas ou com atraso de fala.
Cada cartão é uma palavra, com desenho e cor. A criança toca, e o app diz a palavra
em voz alta.

**[Site](https://tralala.alvyntech.com)** ·
[O que o app não coleta](https://tralala.alvyntech.com/privacidade/) ·
[Versões](https://github.com/alvyntech/tralala/releases) ·
[English](#in-english)

> **Em versão de teste.** O app funciona em iOS e Android, mas ainda não está na App
> Store nem no Google Play. Falta testar com famílias e passar as palavras e as vozes
> pela revisão de fonoaudiólogas.

## O que ele faz

- **Fala com um toque.** Os 27 cartões que vêm no app têm áudio próprio e funcionam sem internet.
- **Mantém cada palavra no lugar.** O cartão não se move sozinho, nem quando o aparelho gira ou outro cartão é escondido. A criança pode decorar onde ele fica.
- **Monta frases curtas.** Os cartões tocados são falados na ordem que a criança escolheu.
- **Serve para mais do que pedir.** Há cartões para contar o que sente, recusar, pedir uma pausa e dar opinião.
- **Aceita fotos e vozes da família.** O adulto cria cartões com a câmera ou a galeria e grava a própria voz.
- **Tem ajustes sensoriais.** Grade, tamanho da letra, contraste, movimento e velocidade da voz.
- **Muda de aparelho com a família.** Um arquivo leva cartões, fotos, vozes e ajustes.

O app não tem conta, anúncio, compra nem rastreamento. Fotos, vozes e registro de uso
ficam no aparelho e só saem quando o adulto exporta ou compartilha. A exceção é o
backup do próprio aparelho, explicada na
[página de privacidade](https://tralala.alvyntech.com/privacidade/).

O Tralalá é uma ferramenta de apoio à comunicação. Não substitui avaliação ou
acompanhamento fonoaudiológico.

## De onde ele veio

O Tralalá nasceu em casa, para uma criança que quase não fala. A
[história está na primeira seção do PRD v6](docs/prd-tralala-v6.md#1-por-que-o-tralalá-existe),
com o que cada parte dela virou no app. Um exemplo: a posição fixa dos cartões vem de
uma criança que organiza o mundo por ordem, lugar e cor.

## Como participar

- **Famílias e fonoaudiólogas:** escrevam para [tralala@alvyntech.com](mailto:tralala@alvyntech.com) com dúvidas e ideias.
- **Quem desenvolve:** achou um problema ou uma barreira de acessibilidade? [Abra uma issue](https://github.com/alvyntech/tralala/issues). Não inclua nome, foto ou voz de criança.
- **Quem quer ver sem instalar:** baixe o [protótipo em HTML único](docs/prototype/index.html) (no GitHub, **Download raw file**) e abra no navegador. O [roteiro](docs/prototype/README.md) explica os limites dele.

## In English

Tralalá is an AAC (augmentative and alternative communication) app in Brazilian
Portuguese for children aged 2 to 5 who don't speak yet or speak little. The child taps
a picture card and the app says the word out loud. The 27 built-in cards work offline.
There is no account, no ads and no tracking. It is built with React Native and Expo for
iOS and Android, and is currently in testing, not yet in the app stores.
[Read more in English](https://alvyntech.com/en/tralala/).

---

## Para quem desenvolve

O app segue o [PRD v7 — Fala Aberta](docs/prd-tralala-v7.md). As versões anteriores
ficam em `docs/` como histórico. Todo cartão fala sempre, sem assinatura, conta nem
nuvem ([ADR 0001](docs/adr/0001-todo-cartao-fala-sempre.md)). Antes de mudar o código,
leia o [AGENTS.md](AGENTS.md): ele lista as regras que não podem ser quebradas.

A [comparação por requisito](docs/prd-tralala-v7.md#9-o-que-já-existe-e-o-que-falta) do
PRD retrata o app no ponto de partida da v7, e não o de hoje. O que ainda falta está em
[Antes de publicar a v1](#antes-de-publicar-a-v1) e nas
[issues](https://github.com/alvyntech/tralala/issues).

### Rodar

```bash
npm install
npm run dev
```

No VS Code, use **Executar → Iniciar Servidor** (as configurações estão em
`.vscode/launch.json`, todas em pt-BR).

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o servidor de desenvolvimento |
| `npm run ios` / `npm run android` | Abre no simulador |
| `npm run build:android` | Gera um APK nesta máquina, sem conta no Expo ([requisitos](docs/drafts/versoes-de-teste.md#gerar-nesta-máquina)) |
| `npm run build:ios` / `npm run build:ios:simulador` | Gera um IPA para aparelhos registrados ou um app para o simulador, nesta máquina |
| `npm run build:android:loja` / `npm run build:ios:loja` | Gera, pelo EAS, a versão que vai para as lojas |
| `npm run typecheck` | Confere os tipos |
| `npm run lint` | Roda o ESLint |
| `npm test` | Roda os testes (Vitest, em Node, sem simulador) |
| `npm run db:generate` | Gera as migrations depois de mexer no schema |
| `npm run licencas` | Refaz a tela de licenças depois de mudar as dependências |
| `npm run icones` | Refaz os PNG do ícone e da abertura a partir dos SVG de `assets/brand/` |

> Os 27 cartões originais falam com áudio embarcado ([origem e licença](assets/voz/README.md)).
> Cartões novos sem gravação usam o motor nativo do aparelho. **No simulador do iOS
> essa voz costuma não sair** — teste num aparelho de verdade, com voz em português
> instalada. O modo cuidador avisa quando não encontra voz em pt-BR e quando um
> cartão fica mudo. O app não consegue ler o volume do aparelho: com o volume no zero,
> nada avisa, e por isso o teste de som está sempre no painel. Roteiro para testar em
> aparelho: [validação de som](docs/drafts/validacao-de-som.md).

Cada pull request roda tipos, lint, testes e bundle em separado, no GitHub Actions
([verificar.yml](.github/workflows/verificar.yml)).

### Stack

| Camada | Escolha | Por quê |
|---|---|---|
| App | Expo SDK 54 + React Native 0.81 | Fixado pelo projeto |
| Rotas | Expo Router 6 | Cada arquivo em `app/` é uma tela |
| UI | gluestack-ui v5 + NativeWind v5 + Tailwind v4 | Componentes copy-paste, tokens em CSS |
| Banco | expo-sqlite + Drizzle ORM | Dados locais, como o PRD v7 §6 pede |
| Estado | Zustand | Quatro stores pequenos, sem boilerplate |
| Animação | Reanimated 4 | Micro-feedback curto, nunca decorativo |
| Voz | expo-audio (áudio embarcado e gravação) + expo-speech (TTS) | Offline, sem custo por uso |
| Desenho | react-native-svg | As 27 ilustrações são componentes, não arquivos |

### Como o projeto está organizado

```
app/                      Rotas (Expo Router). Telas finas, sem regra de negócio.
  index.tsx               Modo criança — a única tela que a criança vê
  cuidador/               Modo cuidador, tudo atrás da barreira parental

src/
  design-system/          Tokens e componentes visuais do Tralalá
    tokens.ts             Valores crus (para SVG e APIs nativas)
    categorias.ts         Cor por categoria de cartão
    components/           Texto, Superficie, BotaoAcao, Campo, Secao…
  domain/                 Regras puras, sem React e sem banco
    tipos.ts              Cartao, Prancha, Perfil, Ajustes…
    catalogo.ts           As 4 pranchas e os 27 cartões de partida
    resumo.ts             Resumo em palavras, sem contagem nem comparação
    grade.ts              Grade, páginas e lugar de cada cartão
    csv.ts                Serialização do registro
  data/                   Persistência
    db/schema.ts          Schema do SQLite (fonte de verdade dos tipos)
    repositorios/         Uma função por operação, tipada
    seed.ts               Primeira abertura e entrega das palavras novas
  features/               Funcionalidades
    ilustracoes/          O personagem componível e as 27 cenas
    prancha/              Cartão, grade, seletor, toque
    frase/                Tira de frase
    fala/                 Serviço de voz
    cuidador/             Barreira parental, mídia, exportação
  stores/                 Zustand (app, frase, som e porta do cuidador)
  lib/                    Datas, ids, movimento reduzido

site/                     Página pública, HTML e CSS à mão. Ver site/README.md
components/ui/            gluestack-ui (copy-paste da biblioteca)
drizzle/                  Migrations geradas
docs/                     PRDs, glossário, decisões (adr/), design/ e protótipos (prototype/)
```

**Regra de dependência:** `app/` → `features/` → `domain/` + `data/`.
O `domain/` não importa nada de React, de Expo nem do banco — é por isso que as
regras dão para testar sem simulador.

### Comportamento do aplicativo nativo

| Requisito | Onde vive |
|---|---|
| Meta de iniciar a voz em < 150 ms | `features/prancha/useToqueNoCartao.ts` — fala antes de gravar |
| Debounce de 300 ms no mesmo cartão | mesmo arquivo |
| Posição do cartão nunca muda sozinha | o lugar vem da coluna `posicao`; aumentar a grade preserva página, linha e coluna; oculto deixa espaço vazio e girar não muda a grade |
| Alvo de toque ≥ 48 dp | token `toque.minimo`, utility `min-h-toque` |
| Só grades com cartão ≥ 2 cm (v7) | token `toque.cartao`; a conta fica em `domain/grade.ts` e `features/prancha/medidas.ts` |
| Registro por cartão **por dia** | tabela `uso_diario`, PK `(perfil, conceito, dia)` |
| Todo cartão fala sempre (v7) | `features/prancha/useToqueNoCartao.ts` — o toque não consulta o uso. Se o adulto desligar a voz ao tocar, o cartão fala pela frase |
| Nenhuma tela conta toques (v7) | os resumos dizem palavras e dias; as contagens saem só no CSV, em `domain/csv.ts` |
| Nenhuma tela de venda (v7) | a v1 não tem compra; gravar voz e criar perfis é livre |
| Sem animação longa | nada passa de 240 ms; `lib/movimento.ts` desliga tudo. A exceção é a abertura: até 1,2 s, sai ao toque e só segue o movimento reduzido do sistema, porque roda antes de o banco abrir |
| Nada sai do aparelho sozinho | export só pela folha de compartilhamento |
| Área do cuidador só depois da barreira, até por link | `app/cuidador/_layout.tsx`; a regra está em `domain/porta-do-cuidador.ts` |

### Trocar as ilustrações pelas definitivas

A prancha referencia o **conceito**, nunca o arquivo. Para trocar um desenho,
edite a cena em `src/features/ilustracoes/personagem/cenas.tsx` — nenhuma prancha
muda. O personagem é montado a partir das peças em `personagem/pecas.tsx`, então
mexer no cabelo ali muda os 27 cartões de uma vez.

Cartão personalizado com foto entra por outro caminho (`arte: { tipo: 'foto' }`)
e não passa por essa tabela.

### Antes de publicar a v1

- **Áudio e transferência local.** Ouvir e aprovar as 27 vozes embarcadas
  e testar a cópia completa entre dois aparelhos, inclusive de Android para iPhone.
  A v1 não tem conta, login, nuvem nem compra. Qualquer uma delas depende de uma
  decisão posterior (PRD v7 §2).
- **Versão instalável.** Gerar e enviar os builds de teste, pelo
  [roteiro das lojas](docs/drafts/versoes-de-teste.md).
- **Privacidade e validação.** Passar a
  [política de privacidade](https://tralala.alvyntech.com/politica-de-privacidade/) por
  revisão jurídica, preencher as [fichas das lojas](docs/drafts/fichas-das-lojas.md) e
  concluir as verificações em aparelho, com as famílias e as fonoaudiólogas previstas na v7.

### Adicionar um componente do gluestack

Só os componentes usados foram copiados para `components/ui/`. Para trazer outro:

```bash
npx gluestack-ui@latest add <componente>
```

---

## Licença e créditos

Este repositório ainda não tem uma licença de código aberto. O código está público para
leitura, e os direitos são reservados. Para usar alguma parte, escreva para
[contato@alvyntech.com](mailto:contato@alvyntech.com).

- **Desenhos:** criados do zero para o Tralalá.
- **Vozes:** sintéticas, geradas com o modelo Kokoro-82M ([origem e licença](assets/voz/README.md)).
- **Letra do site e do protótipo:** Nunito, sob a [SIL Open Font License 1.1](site/fontes/OFL.txt).

Feito pela [Alvyn Tech](https://alvyntech.com), estúdio de produto digital de Goiânia.
