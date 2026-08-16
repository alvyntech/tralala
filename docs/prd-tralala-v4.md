# PRD — Tralalá

## Metadados
- **Data**: 11/08/2026
- **Autora**: Hanna
- **Status**: Draft
- **Versão**: 4.1 (fecha a §6.2, que estava em aberto na 4.0)

---

## 0. O que mudou da v3.0

| Tema | v3.0 | v4.0 |
|---|---|---|
| Ponto de partida | App React Native direto | **Protótipo web interativo** (mesmo formato de acesso da skill de quiz), usado de verdade antes de virar app |
| Origem das ilustrações | Pictogramas ARASAAC como placeholder | **Ilustrações próprias** desenhadas pela autora; exemplos de estilo gerados como referência |
| Cartão | Pictograma + rótulo | **Desenho ilustrativo da ação/sensação** (menino escovando os dentes, menino com a mão na barriga) |
| Plano gratuito | Pranchas de núcleo inteiras grátis para sempre | **1 mês de acesso completo**, depois 1 cartão de cada necessidade básica |
| Tamanho do documento | Completo | **Enxuto** — só o que orienta a construção agora |

O gate de licença ARASAAC deixa de existir como bloqueio de lançamento: com ilustrações próprias, não há licença de terceiros a cumprir.

**Decidido na 4.1**: o corte do plano gratuito passa a ser a opção A da §6.2 — cartão que a criança já usou de verdade fica livre para sempre. A v0 já registra o uso necessário para aplicar essa regra quando a assinatura existir.

---

## 1. Visão Geral

Tralalá é um aplicativo de **CAA (Comunicação Aumentativa e Alternativa)** que dá voz a crianças não falantes ou com fala emergente por meio de pranchas de cartões. A criança toca em um cartão, o app fala em voz alta, e a família passa a entender pedidos, sensações e recusas que antes viravam frustração.

O produto se organiza em três camadas:
1. **Pranchas prontas** (Dia a Dia, Emoções, Alimentos, Aprendizado etc.).
2. **Cartões ilustrados**: cada cartão traz um desenho representando o comando — um menino escovando os dentes, um menino com a mão na barriga para dizer que está com fome, e assim por diante. Não é ícone abstrato: é cena reconhecível.
3. **Cartões personalizados** criados pela família com fotos reais do contexto da criança, e um **modo cuidador** protegido por PIN.

O modelo é **freemium**: a família usa o app **completo e gratuito por 1 mês**. Durante esse mês, uma mensagem discreta apresenta a assinatura de **R$ 5,00/mês**, cobrada para manter o app de pé. Encerrado o período sem assinatura, permanece gratuito **1 cartão de cada necessidade básica**. A assinatura libera cartões ilimitados e backup em nuvem. O preço é deliberado — as alternativas completas custam de R$ 40 a R$ 300+/mês, e o Tralalá quer ser o app que a família consegue pagar sem pensar duas vezes.

---

## 2. Escopo de partida (v0)

A v0 **não é um app de loja**. É um protótipo web interativo, aberto do mesmo jeito que o HTML de estudos: um arquivo que roda no navegador do celular ou tablet, sem instalação e sem conta.

Objetivo da v0: uso real e diário com uma criança pequena, para descobrir **quais cartões ela de fato usa** antes de escrever uma linha de React Native. O vocabulário da v1 sai dessa observação, não de suposição.

A v0 precisa funcionar de verdade — falar, montar frase, responder ao toque. Protótipo clicável sem voz não serve para testar nada.

**Requisitos da v0**
- V0-1: Abre direto na prancha, sem login, sem onboarding.
- V0-2: Grade de 6 cartões (2×3) por prancha, posição fixa.
- V0-3: Toque no cartão → fala o rótulo em pt-BR (Web Speech API do navegador).
- V0-4: Tira de frase simples: encadear até 4 cartões e reproduzir a frase inteira.
- V0-5: Pranchas iniciais: **Necessidades**, **Emoções**, **Dia a Dia**.
- V0-6: Nenhuma tela de venda, nenhuma conta, nenhum backend.
- V0-7: Ilustração de exemplo no estilo definitivo, para validar legibilidade antes de desenhar o conjunto.
- V0-8: Registro de uso por cartão **por dia** (não só total), com resumo do dia e dos últimos 7 dias em linguagem natural, e exportação em CSV.
- V0-9: Campo para anotar, na hora, a palavra que a criança quis pedir e não tinha cartão.
- V0-10: Modo cuidador atrás de barreira parental simples; nenhuma dessas telas acessível no modo criança.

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
- IL4: Contorno de categoria consistente — ações (verde), necessidades/objetos (laranja), sensações e emoções (azul).
- IL5: Formato SVG, um arquivo por conceito, nomeado pelo conceito (`escovar-dentes.svg`), nunca pelo número.
- IL6: Rótulo em caixa alta, sem serifa, mínimo 24 px na tela, contraste AA.

**Arquitetura trocável (mantida da v3)**: as pranchas referenciam o **conceito**, nunca o caminho do arquivo. Um mapa único `conceito → arquivo` (`{ "escovar-dentes": "assets/escovar-dentes.svg" }`) permite trocar o desenho de exemplo pelo desenho final sem tocar em nenhuma prancha.

**Arquivo de referência entregue**: `docs/design/assets/tralala-cartoes-exemplo.svg` — três cartões (escovar os dentes, estou com fome, quero água) no estilo proposto, para servir de base ao conjunto definitivo.

---

## 6. Modelo de Monetização

### 6.1 Como funciona
- MO1: **Primeiro mês completo e gratuito**, sem cartão de crédito, sem trial disfarçado.
- MO2: Durante o mês, uma mensagem discreta no modo cuidador apresenta a assinatura: **R$ 5,00/mês, para manutenção do app**.
- MO3: Encerrado o mês sem assinatura, permanece gratuito **1 cartão de cada necessidade básica** (comer, beber, banheiro, dor, dormir, ajuda) **e todo cartão que a criança já tiver usado em 3 dias diferentes** — esse fica livre para sempre.
- MO4: A assinatura libera **cartões e pranchas ilimitados**, **backup em nuvem**, gravação de voz própria e múltiplos perfis.
- MO5: Cobrança exclusivamente por In-App Purchase (App Store / Google Play). Cobrar por fora reprova o app.
- MO6: Nenhum anúncio, em nenhum plano.
- MO7: Nenhuma tela de venda no modo criança — assinatura só existe atrás do PIN do cuidador.
- MO8: Cartões personalizados criados pela família nunca são apagados no downgrade; ficam no dispositivo.
- MO9: Falha de pagamento tem período de tolerância antes de restringir qualquer coisa. Perda de rede nunca bloqueia acesso já concedido.

### 6.2 Vocabulário conquistado (decidido)

O corte puro de MO3 tinha um efeito colateral real: a criança passaria um mês aprendendo um vocabulário e, no dia 31, perderia a maior parte dele. Para uma criança pequena, cartão que some não é "recurso bloqueado" — é palavra que ela deixa de ter.

**Regra adotada**: cartão usado em **3 dias diferentes** fica livre para sempre, mesmo sem assinatura.

Três dias distintos, e não número de toques: criança pequena toca 20 vezes seguidas por exploração, e contagem bruta desbloquearia o catálogo inteiro na primeira semana. Dias separados distinguem "descobriu o botão" de "usa para pedir".

Consequências:
- A assinatura passa a vender o que vem **depois** — cartões novos, personalização, backup, múltiplos perfis — nunca o que a criança já usava.
- Vira argumento de venda honesto: nada que a criança já usa desaparece.
- **Exige instrumentação desde o começo**: o app precisa contar uso por cartão por dia desde o primeiro dia, senão não há histórico para aplicar a regra quando a assinatura for ligada. Por isso V0-8 está na v0, e não na v1.

---

## 7. Requisitos Funcionais (v1 — app)

**Pranchas e cartões**
- RF01: Cartão exibe ilustração + rótulo e, ao toque, fala o rótulo em voz alta.
- RF02: Grade configurável (2×2, 2×3, 3×3).
- RF03: Tira de frase: encadear cartões ("EU" + "QUERO" + "ÁGUA") e reproduzir a frase inteira.
- RF04: Apagar último cartão e limpar a tira.
- RF05: Cor de borda por categoria, consistente em todo o app.
- RF06: Cartões premium visíveis com marcação clara — sem esconder que existem.

**Cartões personalizados**
- RF07: Criar cartão com foto (câmera ou galeria) + rótulo digitado.
- RF08: Editar, reordenar e ocultar cartões de qualquer prancha.
- RF09: Gravar áudio próprio no cartão (assinatura).

**Voz**
- RF10: TTS pt-BR pelo motor nativo do dispositivo, offline, sem custo por uso.
- RF11: Ajuste de velocidade.

**Modo cuidador**
- RF12: Área protegida por PIN de 4 dígitos.
- RF13: No modo criança, toque simples só fala; qualquer edição exige PIN.

**Perfil e conta**
- RF14: Uso imediato sem conta; o app abre direto em uma prancha funcional.
- RF15: Perfil da criança: nome e avatar.
- RF16: Conta (e-mail + senha) só para assinar e para backup.

**Assinatura**
- RF17: IAP via RevenueCat ou StoreKit/Play Billing.
- RF18: Entitlement em cache local, funcional offline.
- RF19: Restaurar compras e tela de status do plano.

**Registro de uso**
- RF20: Contagem de toques por cartão **por dia**, base da regra da §6.2.
- RF21: Resumo do dia e dos últimos 7 dias no modo cuidador, em linguagem natural ("pediu água 40 vezes"), com total de toques, cartões diferentes e frases montadas.
- RF22: Anotação da palavra que faltou, com data.
- RF23: Exportação do registro em CSV.
- RF24: Nada disso sai do aparelho sem conta e consentimento. Sem analytics de terceiros.

**Offline**
- RF25: Funciona 100% offline — pranchas, cartões, fotos e voz. Sync só se houver conta e rede.

### Fica para depois
Histórico de uso, exportar prancha em PDF, prancha de favoritos, compartilhar prancha entre cuidadores, modo terapeuta, plano anual, switch scanning, versão web/desktop, predição por IA, outros idiomas.

---

## 8. Requisitos Não Funcionais

**Performance**
- Toque → início da fala: **< 150 ms**. Atraso perceptível quebra a associação causa-efeito.
- Abertura até a prancha: < 2 s. Nenhum spinner dentro da prancha.

**Acessibilidade** (o requisito mais crítico do produto)
- Área de toque mínima 48×48 dp, com espaçamento entre cartões.
- Debounce: ignorar toque repetido no mesmo cartão em < 300 ms.
- Posição estável: um cartão nunca muda de lugar sozinho.
- Contraste mínimo AA (4.5:1) entre rótulo e fundo.
- Sem animação longa, som ambiente ou confete competindo com o cartão.
- Nenhum gesto complexo (long press, swipe, pinch) para função essencial no modo criança.

**Privacidade (LGPD)**
- Dado de criança segue o regime reforçado do art. 14, com consentimento do responsável.
- Fotos e áudios ficam no dispositivo por padrão; upload só com assinatura ativa e consentimento explícito.
- Sem SDK de marketing, sem rastreamento de terceiros.
- Política de privacidade publicada antes do envio às lojas. Atenção ao Kids Category (Apple) e Families Policy (Google), que exigem barreira parental antes de tela de compra.

**Dados**
- Local-first: SQLite como fonte de verdade (`profile → board → card`), nuvem só para backup e entitlement.
- Ilustrações embarcadas no bundle, isoladas atrás do mapa `conceito → arquivo`.

---

## 9. Stack

React Native + Expo · `expo-speech`, `expo-image-picker`, `expo-camera`, `expo-av`, `expo-sqlite` · Supabase (conta e backup) · RevenueCat (assinatura).

Na v0, nada disso: HTML + CSS + JS puro, `speechSynthesis` do navegador, estado em memória.

---

## 10. Roadmap

| Fase | Entrega | Monetização |
|---|---|---|
| **v0** | Protótipo web interativo, 3 pranchas, uso real diário | Nenhuma |
| **v0.5** | Ajuste do vocabulário conforme o uso observado + conjunto de ilustrações próprias | Nenhuma |
| **v1** | App React Native publicado, gratuito | Nenhuma |
| **v1.1** | Ativação da assinatura de R$ 5,00 | ✅ |

Publicar gratuito antes de cobrar não é só prudência de licença: valida retenção e junta avaliações, e a conversão de uma base que já usa é muito maior que a de instalação fria.

---

## 11. Perguntas em Aberto
- [ ] Celular ou tablet como alvo principal? Muda a grade padrão da v0.
- [ ] Quais 6 cartões entram na prancha **Necessidades** da v0?
- [ ] iOS e Android ao mesmo tempo, ou Android primeiro?
- [ ] MEI já existe ou precisa abrir antes de faturar?

> Aviso: as leituras de política de loja e obrigação fiscal aqui são a interpretação usual, não parecer jurídico. Confirme os termos atuais nas fontes e a parte fiscal com um contador antes de faturar.
