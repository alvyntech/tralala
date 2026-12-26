# Tralalá

App de **CAA (Comunicação Aumentativa e Alternativa)** que dá voz a crianças não
falantes ou com fala emergente. A criança toca em um cartão ilustrado, o app fala
em voz alta, e a família passa a entender pedidos que antes viravam frustração.

O app React Native é a **v1**, em preparação para a publicação no Brasil, e segue o
[PRD v7 — Fala Aberta](docs/prd-tralala-v7.md). As versões anteriores do PRD ficam em
`docs/` como histórico. Todo cartão fala sempre, sem assinatura, conta nem nuvem
([ADR 0001](docs/adr/0001-todo-cartao-fala-sempre.md)).

**[Protótipo v7 em HTML único](docs/prototype/tralala-v7.html)** · [Roteiro de teste](docs/prototype/README.md) · [Protótipo histórico v0](docs/prototype/v0.html)

No GitHub, clique em **Download raw file** e abra o HTML no navegador. Para editar,
use [index.html](docs/prototype/index.html) com a pasta completa. A v7 demonstra
fala sem restrição de plano, cópia local e impressão A4. No app Expo,
nenhum cartão é bloqueado. A [comparação por requisito](docs/prd-tralala-v7.md#9-o-que-já-existe-e-o-que-falta)
retrata o app no ponto de partida da v7, e não o de hoje. O que ainda falta está em
[Antes de publicar a v1](#antes-de-publicar-a-v1) e nas issues.

---

## Rodar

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

---

## Stack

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

---

## Como o projeto está organizado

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

---

## Comportamento do aplicativo nativo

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

---

## Trocar as ilustrações pelas definitivas

A prancha referencia o **conceito**, nunca o arquivo. Para trocar um desenho,
edite a cena em `src/features/ilustracoes/personagem/cenas.tsx` — nenhuma prancha
muda. O personagem é montado a partir das peças em `personagem/pecas.tsx`, então
mexer no cabelo ali muda os 27 cartões de uma vez.

Cartão personalizado com foto entra por outro caminho (`arte: { tipo: 'foto' }`)
e não passa por essa tabela.

---

## Antes de publicar a v1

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

---

## Adicionar um componente do gluestack

Só os componentes usados foram copiados para `components/ui/`. Para trazer outro:

```bash
npx gluestack-ui@latest add <componente>
```
