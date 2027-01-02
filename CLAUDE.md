# Tralalá — notas para quem for mexer no código

App de CAA para crianças não falantes. Antes de mudar qualquer coisa, leia
`docs/prd-tralala-v7.md` — a maioria das decisões estranhas do código é
requisito, não gosto. A §1 diz para quem o app existe; ela é o critério de
decisão de tudo o que vem depois. A história que deu origem ao app está na §1 da
v6. No resto, onde as duas versões divergem, vale a v7.

Antes de reabrir uma decisão que parece estranha, procure em `docs/adr/`.

## Stack fixada

Expo SDK 54 · React Native 0.81 · Expo Router 6 · gluestack-ui v5 + NativeWind v5
+ Tailwind v4 · expo-sqlite + Drizzle · Zustand · Reanimated 4 · react-native-svg.

**Não subir o SDK sem pedir.** gluestack-ui v5 depende de NativeWind v5 preview,
que por sua vez amarra `react-native-css` a `react-native >= 0.81` e
`@expo/metro-config >= 54`.

## Regras que não podem ser quebradas

1. **Fala antes de gravar.** Em `useToqueNoCartao.ts`, `falarCartao()` roda antes
   de qualquer escrita no banco. Meta do PRD v7 §5: começar a voz em < 150 ms.
2. **Posição do cartão é sagrada.** O lugar vem da coluna `posicao`. Nenhum
   componente reordena, filtra por relevância, preenche espaço vazio ou "melhora"
   a disposição. Cartão oculto guarda o lugar, e girar a tela não muda a grade.
3. **Registro por dia, nunca só total.** `uso_diario` tem PK
   `(perfil, conceito, dia)` e só informa o cuidador: nunca decide se um cartão
   fala. Todo cartão fala sempre (PRD v7, RF05, e ADR 0001). Se o adulto desligar a voz ao
   tocar (RF06), ele fala pela frase.
   **Conceito é chave**: nunca renomeie nem apague um conceito — isso solta o
   histórico e o desenho da palavra que a criança já usa (PRD v7 §6).
4. **Nenhuma tela de venda no modo criança** (RF05; MO7 na v6). A v1 não vende nada; oferta
   futura, só dentro de `app/cuidador/`, atrás da barreira parental.
5. **Nada sai do aparelho sozinho** (PRD v7 §6; RF24 na v6). Sem analytics, sem SDK de marketing.
   Export só pela folha de compartilhamento, acionada pelo cuidador.
6. **Animação curta ou nenhuma.** Nada passa de 240 ms; no modo criança, 140 ms.
   `lib/movimento.ts` desliga tudo quando o sistema ou o cuidador pedem.
   Única exceção, a abertura (`src/screens/`): dura até 1200 ms, sai ao toque e só
   segue o movimento reduzido do sistema, porque roda antes de o banco abrir.

## Convenções

- **`className` só funciona em componente importado de `'react-native'`.** O
  plugin Babel do `react-native-css` reescreve apenas esses imports para as
  versões com interop. Em qualquer outro componente — `SafeAreaView`,
  `Animated.*`, `Image` do expo-image — o `className` é **descartado em
  silêncio**, sem erro, sem aviso. Já custou uma tela inteira colapsada.
  Nesses casos, use `style`.

  Isso vale mesmo para propriedade de layout crítica: `<Animated.View style>`
  por fora, `<Pressable className>` por dentro. Os componentes do gluestack em
  `components/ui/` aceitam `className` normalmente — internamente eles importam
  de `'react-native'`, então o interop chega neles.
- **Classe com nome nosso não vence a do gluestack.** O `tailwind-merge` não conhece
  `rounded-controle` nem `rounded-campo`, então o `rounded-md` de `components/ui/` fica
  e ganha. Mude o raio na base do componente, em `components/ui/`.
- **Tela não importa de `react-native` nem de `@ui/*`.** Importa de
  `@/design-system/components`. Exceção: `View`, `Pressable` e `ScrollView`, que
  são estrutura, não estilo.
- **`src/domain/` é puro.** Sem React, sem Expo, sem banco, sem `new Date()`
  implícito — toda data entra por parâmetro. É o que torna as regras
  testáveis sem simulador.
- **Nomes de domínio em português, estrutura em inglês.** `Prancha`, `Cartao`,
  `Conceito` de um lado; `src/features`, `src/data`, `components` do outro.
- **Aliases:** `@/*` → `src/*`, `@ui/*` → `components/ui/*`.

## Design system

`src/design-system/tokens.ts` tem os valores crus (SVG e APIs nativas não aceitam
classe). `global.css` espelha os mesmos valores como utilities do Tailwind v4.
**Mudou num, mude no outro.**

A fonte é a Nunito, embutida no app pelo `expo-font` (`app.json`) em quatro pesos: 400,
700, 800 e 900. Ela só aparece num build nativo novo. Os TTF saem de
`uv run scripts/gerar-fontes.py`. `src/domain/rotulo.ts` estima a largura das letras no
peso 900: trocou a fonte ou o peso do rótulo, ajuste a tabela.

O app é claro-único de propósito: modo escuro mudaria o contraste do cartão a
cada troca de sistema, e a criança navega por cor.

## Banco

Schema em `src/data/db/schema.ts`. Depois de mexer:

```bash
npm run db:generate    # gera a migration em drizzle/
```

O `schema.ts` não pode importar aliases `@/` — o `drizzle-kit` lê ele em Node,
fora do Metro.

Consultas do Drizzle aqui são **síncronas** (`.all()`, `.get()`, `.run()`), porque
o driver `expo-sqlite` roda em modo sync. É de propósito: o toque no cartão não
pode esperar promise.

## Ilustrações

O personagem é montado a partir das peças de
`src/features/ilustracoes/personagem/pecas.tsx`. As 27 cenas ficam em `cenas.tsx`.
Téo, Lia e Dani têm as mesmas cenas em `src/features/ilustracoes/redesign/`, geradas por
`npm run personagens`: não edite os caminhos à mão.
Cada perfil guarda o seu em `ajustes.personagem`, e só a confirmação do adulto muda
a prancha. O gênero da criança nunca é guardado (ADR 0003).

A prancha referencia o **conceito**, nunca um arquivo — trocar um desenho não
toca em nenhuma prancha.

## Verificar antes de dar por pronto

```bash
npm run typecheck && npm run lint && npm test && npx expo export --platform ios --output-dir /tmp/tralala-check
```

Bundle que compila não prova que a voz sai: TTS não funciona no simulador do iOS.
