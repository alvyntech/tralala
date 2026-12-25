# Tralalá

App de **CAA (Comunicação Aumentativa e Alternativa)** que dá voz a crianças não
falantes ou com fala emergente. A criança toca em um cartão ilustrado, o app fala
em voz alta, e a família passa a entender pedidos que antes viravam frustração.

Esta é a **v1** do roadmap: o app React Native que sucede o protótipo web da v0
(`docs/prototype/v0.html`).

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
| `npm run db:generate` | Gera as migrations depois de mexer no schema |

> A fala usa o motor nativo do aparelho. **No simulador do iOS a voz costuma não
> sair** — teste num aparelho de verdade, com voz em português instalada. O modo
> cuidador avisa quando não encontra voz em pt-BR.

---

## Stack

| Camada | Escolha | Por quê |
|---|---|---|
| App | Expo SDK 54 + React Native 0.81 | Fixado pelo projeto |
| Rotas | Expo Router 6 | Cada arquivo em `app/` é uma tela |
| UI | gluestack-ui v5 + NativeWind v5 + Tailwind v4 | Componentes copy-paste, tokens em CSS |
| Banco | expo-sqlite + Drizzle ORM | Local-first, como o PRD §8 pede |
| Estado | Zustand | Dois stores pequenos, sem boilerplate |
| Animação | Reanimated 4 | Micro-feedback curto, nunca decorativo |
| Voz | expo-speech (TTS) + expo-audio (gravação) | Offline, sem custo por uso |
| Desenho | react-native-svg | As 24 ilustrações são componentes, não arquivos |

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
    tipos.ts              Cartao, Prancha, Perfil, SituacaoDoPlano…
    catalogo.ts           As 4 pranchas e os 24 cartões de partida
    acesso.ts             Regra do vocabulário conquistado (§6.2)
    plano.ts              Mês gratuito, assinatura, tolerância
    resumo.ts             Resumo em linguagem natural
    grade.ts              Grade adaptativa
    csv.ts                Serialização do registro
  data/                   Persistência
    db/schema.ts          Schema do SQLite (fonte de verdade dos tipos)
    repositorios/         Uma função por operação, tipada
    seed.ts               Primeira abertura
  features/               Funcionalidades
    ilustracoes/          O personagem componível e as 24 cenas
    prancha/              Cartão, grade, seletor, toque
    frase/                Tira de frase
    fala/                 Serviço de voz
    cuidador/             Barreira parental, mídia, exportação
  stores/                 Zustand (app e frase)
  lib/                    Datas, ids, movimento reduzido

components/ui/            gluestack-ui (copy-paste da biblioteca)
drizzle/                  Migrations geradas
docs/                     PRD, glossário, decisões (adr/), design/ e a v0 (prototype/)
```

**Regra de dependência:** `app/` → `features/` → `domain/` + `data/`.
O `domain/` não importa nada de React, de Expo nem do banco — é por isso que as
regras comerciais dão para testar sem simulador.

---

## Decisões que o PRD manda e o código cumpre

| Requisito | Onde vive |
|---|---|
| Toque → fala em < 150 ms | `features/prancha/useToqueNoCartao.ts` — fala antes de gravar |
| Debounce de 300 ms no mesmo cartão | mesmo arquivo |
| Posição do cartão nunca muda sozinha | ordem vem do banco; a grade não reordena |
| Alvo de toque ≥ 48 dp | token `toque.minimo`, utility `min-h-toque` |
| Registro por cartão **por dia** | tabela `uso_diario`, PK `(perfil, conceito, dia)` |
| 3 dias distintos = livre para sempre | `domain/acesso.ts` |
| Nenhuma tela de venda no modo criança | assinatura só existe em `app/cuidador/` |
| Sem animação longa | nada passa de 240 ms; `lib/movimento.ts` desliga tudo |
| Nada sai do aparelho sozinho | export só pela folha de compartilhamento |

---

## Trocar as ilustrações pelas definitivas

A prancha referencia o **conceito**, nunca o arquivo. Para trocar um desenho,
edite a cena em `src/features/ilustracoes/personagem/cenas.tsx` — nenhuma prancha
muda. O personagem é montado a partir das peças em `personagem/pecas.tsx`, então
mexer no cabelo ali muda os 24 cartões de uma vez.

Cartão personalizado com foto entra por outro caminho (`arte: { tipo: 'foto' }`)
e não passa por essa tabela.

---

## O que ainda não está ligado

- **Cobrança real.** A tela de assinatura funciona ponta a ponta, mas o botão
  simula a resposta da loja. O IAP (RevenueCat ou StoreKit/Play Billing) entra na
  v1.1, junto com restaurar compras.
- **Conta e backup em nuvem.** O schema já separa o que é do perfil e o que é do
  aparelho, mas não há Supabase ligado.
- **Política de privacidade publicada.** Obrigatória antes do envio às lojas, e
  exigida com regime reforçado por se tratar de dado de criança (LGPD art. 14).

---

## Adicionar um componente do gluestack

Só os componentes usados foram copiados para `components/ui/`. Para trazer outro:

```bash
npx gluestack-ui@latest add <componente>
```
