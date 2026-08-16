# PRD — Tralalá

## Metadados
- **Data**: 14/08/2026
- **Autora**: Hanna
- **Status**: v1 implementada, não publicada
- **Versão**: 5.0 (marca o que foi entregue e registra as decisões tomadas na construção)
- **Substitui**: `prd-tralala-v4.md`, mantido como histórico

---

## 0. O que mudou da v4.1

| Tema | v4.1 | v5.0 |
|---|---|---|
| Estado do produto | Documento de partida, nada construído | **App React Native funcionando**, RF01 a RF25 implementados |
| §2 (escopo da v0) | Requisito ativo | **Movido para o apêndice A** — a v0 cumpriu o papel e virou a v1 |
| Requisitos funcionais | Lista de intenções | **Lista com estado de entrega**, e o que ficou pendente dito por nome |
| Decisões de construção | Inexistentes | **§12 nova** — o que foi decidido ao implementar, e por quê |
| Stack | Previsão | **O que está no `package.json`**, com as trocas justificadas |
| Perguntas em aberto | 4 | **3** — a da grade foi resolvida com grade adaptativa |

A mudança de fundo: este documento deixa de ser só um plano e passa a ser também um registro. Onde a construção contrariou o plano, a §12 diz o que foi feito e o motivo — para a decisão poder ser revista com conhecimento de causa, em vez de redescoberta por acidente.

---

## 1. Visão Geral

Tralalá é um aplicativo de **CAA (Comunicação Aumentativa e Alternativa)** que dá voz a crianças não falantes ou com fala emergente por meio de pranchas de cartões. A criança toca em um cartão, o app fala em voz alta, e a família passa a entender pedidos, sensações e recusas que antes viravam frustração.

O produto se organiza em três camadas:
1. **Pranchas prontas** — hoje quatro: Preciso, Sinto, Dia a dia e Falar.
2. **Cartões ilustrados**: cada cartão traz um desenho representando o comando — um menino escovando os dentes, um menino com a mão na barriga para dizer que está com fome. Não é ícone abstrato: é cena reconhecível.
3. **Cartões personalizados** criados pela família com fotos reais do contexto da criança, e um **modo cuidador** protegido por PIN.

O modelo é **freemium**: a família usa o app **completo e gratuito por 1 mês**. Durante esse mês, uma mensagem discreta apresenta a assinatura de **R$ 5,00/mês**, cobrada para manter o app de pé. Encerrado o período sem assinatura, permanece gratuito 1 cartão de cada necessidade básica **e todo cartão que a criança já usou em 3 dias diferentes**. A assinatura libera cartões ilimitados e backup em nuvem. O preço é deliberado — as alternativas completas custam de R$ 40 a R$ 300+/mês, e o Tralalá quer ser o app que a família consegue pagar sem pensar duas vezes.

---

## 2. Estado atual

O app roda em iOS e Android, offline, com as quatro pranchas e os 24 cartões do brief de design.

**Funciona hoje**: toque que fala, tira de frase, troca de prancha, grade adaptativa, registro de uso por dia, regra do vocabulário conquistado, modo cuidador atrás de barreira parental e PIN, resumos em linguagem natural, cartões personalizados com foto e voz gravada, ocultar e reordenar, múltiplos perfis, exportação em CSV, e uma tela de assinatura completa.

**Não funciona ainda**: a cobrança de verdade. A tela de assinatura roda de ponta a ponta, mas o botão simula a resposta da loja — não há IAP integrado. Também não há conta, backup em nuvem, nem política de privacidade publicada.

**Ainda é provisório**: as 24 ilustrações são a base de produção descrita no brief, não os desenhos definitivos da autora.

---

## 3. Problema

Crianças não falantes entendem muito mais do que conseguem expressar. Sem canal de comunicação, o pedido mais simples ("quero água", "estou com dor", "chega") vira choro ou crise, e a família fica adivinhando.

Os apps existentes falham em três pontos:
- **Preço**: de R$ 40 a R$ 300+/mês.
- **Complexidade**: interfaces desenhadas para fonoaudiólogos, não para pais às 22h de um dia difícil.
- **Genericidade**: pictogramas padronizados, que a criança pequena não decodifica tão rápido quanto uma cena desenhada.

---

## 4. Público-Alvo

**A criança comunicadora** — pré-escolar, fala ausente ou emergente. Motricidade fina variável: toca fora do alvo, toca repetido, arrasta sem querer. Não lê: navega por imagem, cor e **posição**. Consistência de posição vale mais que beleza de tela.

**O cuidador** — configura, modela o uso, decide a assinatura. Pouco tempo, nenhuma paciência para configuração complexa. Assina depois de ver a criança usando, nunca por promessa.

---

## 5. Ilustrações

**Direção**: desenho vetorial chapado, personagem infantil consistente, cena de corpo inteiro ou meio corpo mostrando a ação. Sem gradiente, sem sombra, sem detalhe decorativo que compita com o gesto principal.

**Regras**
- IL1: O gesto é o assunto do desenho. Se o cartão for visto a 30 cm em uma tela de celular, o gesto tem que ser identificável sozinho, sem o rótulo.
- IL2: Um único personagem em todos os cartões, mesma roupa e mesmo cabelo — a criança reconhece o personagem antes de reconhecer a ação.
- IL3: Fundo do cartão sempre claro e neutro; a cor forte fica na borda (categoria), não atrás do desenho.
- IL4: Contorno de categoria consistente — ações (verde), necessidades/objetos (laranja), sensações e emoções (azul), núcleo de frase (roxo).
- IL5: ~~Formato SVG, um arquivo por conceito~~ → **ver §12.1**: os desenhos viraram componentes, não arquivos. A regra de nomear pelo conceito continua valendo.
- IL6: Rótulo em caixa alta, sem serifa, mínimo 22 px na tela, contraste AA.

**Arquitetura trocável**: as pranchas referenciam o **conceito**, nunca o caminho do arquivo. Trocar um desenho não toca em nenhuma prancha. Cumprido — ver §12.1.

---

## 6. Modelo de Monetização

### 6.1 Como funciona
- MO1: **Primeiro mês completo e gratuito**, sem cartão de crédito, sem trial disfarçado. ✅
- MO2: Durante o mês, uma mensagem discreta no modo cuidador apresenta a assinatura: **R$ 5,00/mês, para manutenção do app**. ✅
- MO3: Encerrado o mês sem assinatura, permanece gratuito **1 cartão de cada necessidade básica** (comer, beber, banheiro, dor, dormir, ajuda) **e todo cartão que a criança já tiver usado em 3 dias diferentes**. ✅
- MO4: A assinatura libera **cartões e pranchas ilimitados**, **backup em nuvem**, gravação de voz própria e múltiplos perfis. ⚠️ Tudo entregue, menos o backup em nuvem.
- MO5: Cobrança exclusivamente por In-App Purchase (App Store / Google Play). Cobrar por fora reprova o app. ⏳ Pendente.
- MO6: Nenhum anúncio, em nenhum plano. ✅ Nenhum SDK de anúncio no projeto.
- MO7: Nenhuma tela de venda no modo criança — assinatura só existe atrás do PIN do cuidador. ✅ Ver §12.3.
- MO8: Cartões personalizados criados pela família nunca são apagados no downgrade; ficam no dispositivo. ✅
- MO9: Falha de pagamento tem período de tolerância antes de restringir qualquer coisa. Perda de rede nunca bloqueia acesso já concedido. ✅ Tolerância de 7 dias.

### 6.2 Vocabulário conquistado (implementado)

O corte puro de MO3 tinha um efeito colateral real: a criança passaria um mês aprendendo um vocabulário e, no dia 31, perderia a maior parte dele. Para uma criança pequena, cartão que some não é "recurso bloqueado" — é palavra que ela deixa de ter.

**Regra adotada**: cartão usado em **3 dias diferentes** fica livre para sempre, mesmo sem assinatura.

Três dias distintos, e não número de toques: criança pequena toca 20 vezes seguidas por exploração, e contagem bruta desbloquearia o catálogo inteiro na primeira semana. Dias separados distinguem "descobriu o botão" de "usa para pedir".

**Como ficou no código**: a tabela de uso tem chave primária `(perfil, conceito, dia)`. "Três dias diferentes" não é uma contagem que o app calcula e pode errar — é uma propriedade da estrutura do banco. A regra em si mora em uma função pura, sem React e sem banco, e por isso dá para testá-la sem simulador.

**Consequência que se confirmou na construção**: o registro precisa existir desde a primeira abertura. Ele é escrito no mesmo toque que fala, logo depois da voz sair.

---

## 7. Requisitos Funcionais — estado de entrega

Legenda: ✅ entregue · ⚠️ entregue com ressalva · ⏳ pendente

**Pranchas e cartões**
- ✅ RF01: Cartão exibe ilustração + rótulo e, ao toque, fala o rótulo em voz alta.
- ✅ RF02: Grade configurável (2×2, 2×3, 3×3), mais o modo automático da §12.2.
- ✅ RF03: Tira de frase: encadear cartões e reproduzir a frase inteira. Tamanho ajustável, padrão 4.
- ✅ RF04: Apagar último cartão e limpar a tira.
- ✅ RF05: Cor de borda por categoria, consistente em todo o app.
- ✅ RF06: Cartões premium visíveis com marcação clara. Ver §12.3 para o que acontece ao tocar.

**Cartões personalizados**
- ✅ RF07: Criar cartão com foto (câmera ou galeria) + rótulo digitado.
- ✅ RF08: Editar, reordenar e ocultar cartões de qualquer prancha.
- ✅ RF09: Gravar áudio próprio no cartão (assinatura).

**Voz**
- ✅ RF10: TTS pt-BR pelo motor nativo do dispositivo, offline, sem custo por uso.
- ✅ RF11: Ajuste de velocidade. O app avisa quando não encontra voz em português instalada.

**Modo cuidador**
- ✅ RF12: Área protegida por PIN de 4 dígitos. Ver §12.4.
- ✅ RF13: No modo criança, toque simples só fala; qualquer edição exige passar pela barreira.

**Perfil e conta**
- ✅ RF14: Uso imediato sem conta; o app abre direto em uma prancha funcional.
- ⚠️ RF15: Perfil da criança com nome e múltiplos perfis. **Avatar não implementado** — o campo existe no banco, a tela não.
- ⏳ RF16: Conta (e-mail + senha) só para assinar e para backup. Não existe.

**Assinatura**
- ⏳ RF17: IAP via RevenueCat ou StoreKit/Play Billing. **A tela existe e o fluxo roda, mas a compra é simulada.**
- ✅ RF18: Entitlement em cache local, funcional offline.
- ⚠️ RF19: Tela de status do plano entregue. **Restaurar compras depende do RF17.**

**Registro de uso**
- ✅ RF20: Contagem de toques por cartão **por dia**.
- ✅ RF21: Resumo do dia e dos últimos 7 dias em linguagem natural, com totais e leitura de tendência.
- ✅ RF22: Anotação da palavra que faltou, com data.
- ✅ RF23: Exportação do registro em CSV, pela folha de compartilhamento do sistema.
- ✅ RF24: Nada sai do aparelho sem ação do cuidador. Nenhum analytics de terceiros no projeto.

**Offline**
- ✅ RF25: Funciona 100% offline. Não há sync porque não há conta.

### Fica para depois
Exportar prancha em PDF, prancha de favoritos, compartilhar prancha entre cuidadores, modo terapeuta, plano anual, switch scanning, versão web/desktop, predição por IA, outros idiomas.

---

## 8. Requisitos Não Funcionais

**Performance**
- ✅ Toque → início da fala: **< 150 ms**. Garantido pela ordem do código: a voz sai antes de qualquer escrita no banco. Trocar essa ordem coloca uma gravação em disco entre o dedo e o som.
- ⚠️ Abertura até a prancha: < 2 s. **Hoje são ~6 s** por causa da splash — ver §12.6. A prancha em si abre instantânea; o tempo é escolha, não lentidão.
- ✅ Nenhum spinner dentro da prancha. A prancha monta atrás da splash e já está pronta quando ela sai.

**Acessibilidade** (o requisito mais crítico do produto)
- ✅ Área de toque mínima 48×48 dp, com espaçamento entre cartões.
- ✅ Debounce: toque repetido no mesmo cartão em < 300 ms é ignorado. Por cartão, não global — tocar dois cartões diferentes em sequência rápida é como se monta uma frase.
- ✅ Posição estável: a ordem vem do banco e nenhum componente reordena.
- ✅ Contraste mínimo AA entre rótulo e fundo.
- ✅ Sem animação longa. Nada passa de 240 ms; no modo criança, 140 ms. A preferência de "reduzir movimento" do sistema desliga tudo. **Exceção: a splash de abertura — §12.6.**
- ✅ Nenhum gesto complexo para função essencial no modo criança. O toque longo só existe para limpar a tira inteira, que tem caminho alternativo (apagar um a um).

**Privacidade (LGPD)**
- ✅ Fotos e áudios ficam no dispositivo, copiados para a pasta do app.
- ✅ Sem SDK de marketing, sem rastreamento de terceiros.
- ✅ O PIN é guardado como hash com sal no Keychain/Keystore, não no banco.
- ⏳ **Política de privacidade publicada antes do envio às lojas.** Não existe ainda, e é bloqueio de lançamento.
- ⏳ Consentimento do responsável (art. 14) — só será exigível quando houver conta e upload.

**Dados**
- ✅ Local-first: SQLite como fonte de verdade (`perfil → prancha → cartão`).
- ✅ Ilustrações embarcadas no bundle, isoladas atrás do mapa por conceito.

---

## 9. Stack (o que está no projeto)

**App**: Expo SDK 54 · React Native 0.81 · TypeScript estrito · Expo Router 6.

**Interface**: gluestack-ui v5 + NativeWind v5 + Tailwind v4. Os tokens de cor do brief vivem em `global.css` e em `src/design-system/tokens.ts` — o primeiro para as classes, o segundo para SVG e APIs nativas, que não aceitam classe.

**Dados**: `expo-sqlite` + Drizzle ORM. Migrations versionadas em `drizzle/`.

**Estado**: Zustand, dois stores pequenos (app e frase).

**Animação**: Reanimated 4.

**Voz e mídia**: `expo-speech` (TTS), `expo-audio` (gravação), `expo-image-picker`, `expo-file-system`, `expo-sharing`, `expo-secure-store` (PIN).

**Desenho**: `react-native-svg`.

### Trocas em relação à v4.1
- **`expo-av` → `expo-audio`**: o `expo-av` está em depreciação no SDK 54.
- **`expo-camera` → `expo-image-picker`**: a câmera é usada só para tirar a foto de um cartão, e o seletor já faz isso com recorte. Uma dependência a menos.
- **Supabase e RevenueCat**: previstos, não instalados. Entram com o RF16 e o RF17.

---

## 10. Roadmap

| Fase | Entrega | Estado |
|---|---|---|
| **v0** | Protótipo web interativo, uso real diário | ✅ Concluída — `docs/prototype/v0.html` |
| **v0.5** | Ajuste do vocabulário conforme o uso observado + ilustrações próprias | ⏳ Depende de uso real da v1 |
| **v1** | App React Native publicado, gratuito | ⚠️ Construído, não publicado |
| **v1.1** | Ativação da assinatura de R$ 5,00 | ⏳ Tela pronta, cobrança pendente |

**O que falta para publicar a v1**, em ordem de bloqueio:
1. Política de privacidade publicada (bloqueio duro de loja).
2. Ícone e splash nativa com a marca — hoje são os padrões do Expo.
3. Decidir iOS e Android juntos ou Android primeiro (§11).
4. Resolver a splash de 6 s contra o orçamento de abertura (§12.6).
5. Teste real com a criança — o app nunca foi usado no cenário que o justifica.

Publicar gratuito antes de cobrar não é só prudência de licença: valida retenção e junta avaliações, e a conversão de uma base que já usa é muito maior que a de instalação fria.

---

## 11. Perguntas em Aberto
- [x] ~~Celular ou tablet como alvo principal?~~ **Resolvido**: grade adaptativa (§12.2).
- [ ] Quais 6 cartões entram na prancha **Necessidades**? Hoje são fome, água, banheiro, dormir, dor e ajuda — vindos do brief, não de observação.
- [ ] iOS e Android ao mesmo tempo, ou Android primeiro?
- [ ] MEI já existe ou precisa abrir antes de faturar?

> Aviso: as leituras de política de loja e obrigação fiscal aqui são a interpretação usual, não parecer jurídico. Confirme os termos atuais nas fontes e a parte fiscal com um contador antes de faturar.

---

## 12. Decisões tomadas na construção

Cada uma destas contraria, estende ou fecha algo que o documento deixava em aberto. Estão aqui para poderem ser revistas de propósito.

### 12.1 As ilustrações são componentes, não arquivos SVG (estende IL5)

O plano era um arquivo `.svg` por conceito. O que existe é um **personagem componível**: cabeça, tronco, seis variações de olho, quatro de sobrancelha, oito de boca e os braços, montados em 24 poses.

**Por quê**: o AC2 do brief exige o mesmo rosto nos 24 cartões. Com 24 arquivos, isso é uma promessa que se verifica na revisão e se quebra em silêncio. Com peças componíveis, é uma garantia estrutural — mexer no cabelo muda os 24 de uma vez.

**O que muda para você**: trocar um desenho é editar uma cena em `cenas.tsx`, não substituir um arquivo. A regra de referenciar pelo conceito continua intacta; nenhuma prancha sabe de onde vem o desenho.

### 12.2 Grade adaptativa (fecha a 1ª pergunta da §11)

O padrão é `auto`: 2×3 no celular, 3×3 no tablet ou em paisagem. O cuidador pode fixar 2×2, 2×3 ou 3×3, e a escolha dele vence sempre.

**Por quê**: a pergunta "celular ou tablet" só precisava de resposta porque a grade era fixa. Com o RF02 já pedindo grade configurável, o padrão automático custa pouco e a decisão deixa de ser irreversível.

### 12.3 O cartão bloqueado não fala (fecha o RF06)

Cartão fora do plano aparece dessaturado, com uma marca discreta no canto. Ao toque: uma vibração seca, nenhuma fala, **nenhuma tela de venda, nenhuma navegação**.

**Por quê**: o RF06 manda mostrar que existem, o MO7 proíbe vender no modo criança. A única saída que atende os dois é o cartão visível e inerte. Falar mesmo bloqueado anularia o plano; sumir com ele contrariaria o RF06.

**Vale vigiar**: para uma criança não falante, tocar e não ser atendida é frustração real. A §6.2 mitiga (nada que ela já usa desaparece), mas o teste de campo é quem vai dizer se basta.

### 12.4 Barreira parental em dois níveis (estende o RF12)

Sem PIN definido, o modo cuidador pede para tocar em um número sorteado. Com PIN, pede os 4 dígitos.

**Por quê**: o RF12 pede PIN, mas exigir que o cuidador crie um PIN antes de abrir o app pela primeira vez contraria o RF14 (uso imediato, sem onboarding). O nível de número não é segurança — é fricção suficiente para uma criança pequena que não lê. A tela de ajustes diz isso com todas as letras e oferece o PIN.

### 12.5 O app é claro-único, sem modo escuro

**Por quê**: o IL3 exige fundo de cartão sempre claro e neutro. Se o app trocasse de tema conforme o sistema, o contraste do cartão mudaria sozinho — e para uma criança que navega por cor, é o app inteiro mudando de cara sem motivo.

### 12.6 A splash custa 6 segundos, contra o orçamento de 2 (contraria o §8)

A abertura mostra a animação das quatro peças por uma volta completa do ciclo, 6 segundos, antes de revelar a prancha.

**Por quê**: pedido explícito da autora, para ver a animação inteira. O ciclo só tem um ponto visualmente completo, e é o fim dele.

**O custo, dito sem rodeio**: são 6 segundos em que a criança abriu o app e ainda não pode pedir água. O §8 orçou 2. Os pontos que fazem sentido estão anotados no código (`DURACAO_MINIMA_MS`): 6000 para o ciclo inteiro, 2100 para o encaixe completo, 1200 para caber no orçamento cortando o encaixe no meio.

**Decidir antes de publicar.** Uma saída ainda não implementada: qualquer toque na tela dispensa a splash — quem quer ver assiste, quem quer falar toca uma vez.

---

## Apêndice A — Escopo da v0 (histórico, cumprido)

A v0 foi um protótipo web de arquivo único, aberto no navegador do celular sem instalação e sem conta. Objetivo: uso real e diário com uma criança pequena, para descobrir quais cartões ela de fato usa antes de escrever uma linha de React Native.

| Requisito | Estado na v1 |
|---|---|
| V0-1: Abre direto na prancha | Virou o RF14 |
| V0-2: Grade 2×3, posição fixa | Virou o RF02 + §12.2 |
| V0-3: Toque fala em pt-BR | Virou o RF01 e RF10 |
| V0-4: Tira de até 4 cartões | Virou o RF03, com tamanho ajustável |
| V0-5: Necessidades, Emoções, Dia a Dia | São 4 pranchas na v1, com o Núcleo de frase |
| V0-6: Sem venda, sem conta, sem backend | Mantido, com a venda atrás do PIN |
| V0-7: Ilustração de exemplo | Virou o conjunto de 24 |
| V0-8: Registro por dia + CSV | Virou os RF20 a RF23 |
| V0-9: Palavra que faltou | Virou o RF22 |
| V0-10: Modo cuidador atrás de barreira | Virou os RF12 e RF13 + §12.4 |

O arquivo continua em `docs/prototype/v0.html` e ainda roda. O objetivo declarado da v0 — observar o uso real antes de decidir o vocabulário — **não foi cumprido**: a v1 foi construída a partir do brief, não de observação. A v0.5 do roadmap continua devendo isso.
