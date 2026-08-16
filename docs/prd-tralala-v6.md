# PRD — Tralalá

## Metadados
- **Data**: 16/08/2026
- **Autora**: Hanna
- **Status**: v1 implementada, em teste com um usuário real, não publicada
- **Versão**: 6.0 (registra a origem do produto e o que falta para publicar)
- **Substitui**: `prd-tralala-v5.md`, mantido como histórico

---

## 0. O que mudou da v5.0

| Tema | v5.0 | v6.0 |
|---|---|---|
| Origem do produto | Ausente | **§1 nova** — a história que originou o app, e o que cada parte dela virou em requisito |
| Referências externas | Preço e falhas de outros apps citados em §1 e §3 | **Removidos.** O documento fala do Tralalá e da criança que ele atende |
| Ilustrações | Regra de formato e consistência | Mesma regra, mais o registro de que **todo desenho é criação da autora, feito do zero para este app** |
| Fase atual | "v1 construída, não publicada" | **v1 em teste com um usuário real**, e é esse teste que decide o vocabulário |
| Pendências | Espalhadas pelo texto | **§14 nova** — os levantamentos que faltam, reunidos e priorizados |
| Conta do cuidador | "Conta só para assinar e para backup", sem detalhe | **Requisito de verdade** — §11 nova com os três caminhos de cadastro, e RF16, RF28 a RF31 |

---

## 1. Por que o Tralalá existe

### 1.1 Meu filho

Meu filho é pequeno e quase não fala.

Ele fala "mamãe". Ele fala "papai". E de vez em quando acontece uma coisa que eu não sei explicar direito para quem nunca viveu: aparece uma palavra nova. Uma palavra inteira, clara, do nada, num dia comum. Eu paro tudo. O coração dispara. Eu quero ligar para o mundo inteiro e contar.

No dia seguinte ela não vem mais. Nem no outro. Ela veio, existiu por um dia, e foi embora.

Eu já aprendi a guardar essas palavras. Não na memória — na anotação, porque a memória de mãe cansada falha. E foi isso que virou um requisito deste app, muito antes de eu perceber que estava projetando um.

### 1.2 O mundo dele tem ordem

Meu filho enfileira os carrinhos. Um atrás do outro, alinhados, no lugar certo.

Ele separa as bolinhas por cor. Cada cor no seu grupo, sem eu ter ensinado.

Ele repete movimentos — o corpo dele encontrou um jeito de se organizar quando o mundo aperta demais. E ele se roda. Roda e roda, e naquele movimento existe uma calma que nenhuma palavra minha consegue oferecer.

Durante muito tempo eu olhei para isso sem entender. Hoje eu entendo, e é o insight mais importante que este produto tem: **meu filho não é uma criança sem linguagem. Ele é uma criança cuja linguagem é ordem, posição e cor.** Ele já organiza o mundo. Ele já classifica. Ele já sabe que cada coisa tem um lugar.

O que falta não é capacidade. É um lugar onde essa capacidade vire voz.

### 1.3 As crises

As crises sensoriais são muitas. Não uma por semana, não uma por dia — muitas, todos os dias.

Às vezes é o barulho. Às vezes é a textura, a luz, o excesso de tudo ao mesmo tempo. E às vezes — e essa é a que me quebra — é porque ele quer água, e não tem como me dizer água.

A vontade está inteira do lado de dentro. Ele sabe o que quer. Ele sabe que eu estou aqui. E não existe caminho entre uma coisa e a outra. Aí vira choro, vira desespero, e eu fico oferecendo cinco coisas erradas enquanto meu filho se desmancha na minha frente.

Não é o silêncio que dói. É ver a vontade dele batendo numa parede.

### 1.4 E eu

Eu fico com um milhão de sentimentos ao mesmo tempo, e nenhum deles cabe em uma frase.

Tem o amor, que é maior que tudo. Tem o orgulho de cada avanço mínimo que ninguém de fora enxerga. Tem o aperto no peito que não passa. Tem o cansaço que não é de corpo. Tem a culpa que não faz sentido nenhum e mesmo assim aparece.

E tem as vezes em que eu choro escondida. O chuveiro é o melhor lugar. Ali a água disfarça, ninguém vê, ninguém pergunta se está tudo bem — e eu posso desabar por dois minutos e sair de lá inteira de novo, porque tem um menino me esperando do lado de fora.

Se você é mãe atípica e está lendo isto: eu sei que você conhece esse banho.

> *"Nessas horas o que vem na cabeça é que, se Deus me escolheu para ser a mamãe desse anjinho, é porque Ele sabia que eu seria capaz e que eu o amaria incondicionalmente."*

Foi desse lugar que o Tralalá nasceu. Não de uma ideia de negócio. De um banho de chuveiro e de uma certeza.

### 1.5 O que eu fiz com isso

Eu sou desenvolvedora fullstack, especialista em UI/UX Design. O que eu sei fazer é construir.

Então parei de esperar a palavra que vem um dia e some, e construí um caminho que não depende dela: um app onde meu filho toca em um desenho e o app fala por ele, em voz alta, na hora.

Não para substituir a fala dele. Para que ele não precise esperar a fala chegar para ser entendido.

### 1.6 Do amor ao requisito

Esta seção não é enfeite de abertura. Cada coisa que eu descrevi acima virou uma decisão técnica neste documento — e é por isso que ela vem antes de todas as outras.

| O que eu vejo no meu filho | O que isso virou no app |
|---|---|
| A palavra nova que aparece um dia e some | RF22 — anotar a palavra que faltou, com data. O app guarda o que a boca não guardou |
| Ele enfileira, ordena, separa por cor | Posição estável e cor por categoria (RF05, IL4). A ordem nunca muda sozinha — a ordem é como ele lê a tela |
| Os movimentos repetidos e o rodar, que regulam | O app nunca compete com a autorregulação: sem animação longa, sem som inesperado, sem tela que se mexe sozinha |
| Muitas crises sensoriais por dia | Toque → fala em menos de 150 ms. Abrir e pedir tem que caber dentro de uma crise, não depois dela |
| Ele quer água e não consegue dizer | O produto inteiro. Se um cartão é tocado e nada acontece, o app falhou no único trabalho que tem |

**O critério de decisão deste PRD, dito de uma vez:** *isso ajuda uma criança pequena, que não lê, que toca fora do alvo, que está no meio de uma crise sensorial, a pedir água?* Se não ajuda, sai do escopo — por mais bonito que seja.

### 1.7 Onde isso vai dar

Hoje o Tralalá tem um usuário. É o mais importante que ele vai ter, e é ele que está ensinando o app a existir.

Mas eu não sou a única mãe que chora no chuveiro. Existem milhares de mulheres agora, nesse exato momento, adivinhando o que o filho quer e errando. Existem crianças com o mundo inteiro do lado de dentro e nenhuma porta.

O Tralalá vai para o mundo por causa delas. É por isso que ele é barato a ponto de não pesar, funciona sem internet, abre sem cadastro e não pede nada da família além do que ela já dá todos os dias.

Uma mãe atípica não deveria precisar de mais uma dificuldade. Ela precisa de uma coisa que funcione.

---

## 2. Visão Geral

Tralalá é um aplicativo de **CAA (Comunicação Aumentativa e Alternativa)** que dá voz a crianças não falantes ou com fala emergente por meio de pranchas de cartões. A criança toca em um cartão, o app fala em voz alta, e a família passa a entender pedidos, sensações e recusas que antes viravam frustração.

O produto se organiza em três camadas:
1. **Pranchas prontas** — hoje quatro: Preciso, Sinto, Dia a dia e Falar.
2. **Cartões ilustrados** — cada cartão traz um desenho representando o comando: um menino escovando os dentes, um menino com a mão na barriga para dizer que está com fome. Não é ícone abstrato: é cena reconhecível.
3. **Cartões personalizados** criados pela família com fotos reais do contexto da criança, e um **modo cuidador** protegido por PIN.

O modelo é **freemium**: a família usa o app **completo e gratuito por 1 mês**. Durante esse mês, uma mensagem discreta apresenta a assinatura de **R$ 5,00/mês**, cobrada para manter o app de pé. Encerrado o período sem assinatura, permanece gratuito 1 cartão de cada necessidade básica **e todo cartão que a criança já usou em 3 dias diferentes**. A assinatura libera cartões ilimitados e backup em nuvem.

O preço é deliberado. R$ 5,00 é o valor que paga a manutenção sem colocar a comunicação de uma criança atrás de uma decisão financeira difícil. Nenhuma família deve ter que escolher entre a voz do filho e a conta do mês.

---

## 3. Estado atual

O app roda em iOS e Android, offline, com as quatro pranchas e os 24 cartões.

**Funciona hoje**: toque que fala, tira de frase, troca de prancha, grade adaptativa, registro de uso por dia, regra do vocabulário conquistado, modo cuidador atrás de barreira parental e PIN, resumos em linguagem natural, cartões personalizados com foto e voz gravada, ocultar e reordenar, múltiplos perfis, exportação em CSV, e uma tela de assinatura completa.

**Não funciona ainda**: a cobrança de verdade. A tela de assinatura roda de ponta a ponta, mas o botão simula a resposta da loja — não há IAP integrado. Também não há conta, backup em nuvem, nem política de privacidade publicada.

**Ainda é provisório**: as 24 ilustrações são a base de produção, não os desenhos definitivos da autora.

**Fase atual**: teste com um usuário real. O app está nas mãos de uma criança, no dia a dia dela, e é esse uso que vai dizer quais cartões ficam, quais saem e quais faltam.

---

## 4. O problema, na prática

Uma criança não falante entende muito mais do que consegue expressar. A intenção está lá inteira: ela sabe o que quer, sabe de quem quer, sabe quando quer. Falta só o canal.

Sem esse canal:
- O pedido mais simples — água, colo, chega, dói — vira choro.
- O choro vira crise, porque a criança tenta de novo do único jeito que tem e continua não sendo entendida.
- O cuidador entra no modo adivinhação: oferece cinco coisas, erra quatro, e as duas pessoas terminam exaustas.
- O que a criança aprende é que comunicar não funciona. Esse é o dano que se acumula.

O Tralalá resolve um pedaço específico disso: dá um jeito de a criança **apontar e ser ouvida**, em voz alta, na hora, sem depender de alguém acertar o palpite.

---

## 5. Público-Alvo

**A criança comunicadora** — pré-escolar, fala ausente ou emergente. Motricidade fina variável: toca fora do alvo, toca repetido, arrasta sem querer. Não lê: navega por imagem, cor e **posição**. Consistência de posição vale mais que beleza de tela. O usuário de referência é uma criança pequena que quase não fala.

**O cuidador** — na maioria das vezes, a mãe. Configura, modela o uso, decide a assinatura. Pouco tempo, nenhuma paciência para configuração complexa. Usa o app cansado, no meio de uma crise, com uma mão só, segurando a criança com a outra. Assina depois de ver o filho usando, nunca por promessa.

Vale dizer com todas as letras quem é essa pessoa, porque ela é metade do produto: é uma mãe atípica. Ela já carrega terapia, laudo, lista de espera, olhar de estranho no mercado e um cansaço que não passa dormindo. **O Tralalá não pode ser mais uma coisa difícil na vida dela.** Toda tela deste app é julgada por isso: se exige aprendizado, se exige cadastro, se exige paciência — está errada.

---

## 6. Ilustrações

**Autoria**: todo o desenho do Tralalá é **criação da autora, feito do zero para este app**. Personagem, cenas e composição são originais.

**Direção**: desenho vetorial chapado, personagem infantil consistente, cena de corpo inteiro ou meio corpo mostrando a ação. Sem gradiente, sem sombra, sem detalhe decorativo que compita com o gesto principal.

**Regras**
- IL1: O gesto é o assunto do desenho. Se o cartão for visto a 30 cm em uma tela de celular, o gesto tem que ser identificável sozinho, sem o rótulo.
- IL2: Um único personagem em todos os cartões, mesma roupa e mesmo cabelo — a criança reconhece o personagem antes de reconhecer a ação.
- IL3: Fundo do cartão sempre claro e neutro; a cor forte fica na borda (categoria), não atrás do desenho.
- IL4: Contorno de categoria consistente — ações (verde), necessidades/objetos (laranja), sensações e emoções (azul), núcleo de frase (roxo).
- IL5: ~~Formato SVG, um arquivo por conceito~~ → **ver §16.1**: os desenhos viraram componentes, não arquivos. A regra de nomear pelo conceito continua valendo.
- IL6: Rótulo em caixa alta, sem serifa, mínimo 22 px na tela, contraste AA.

**Arquitetura trocável**: as pranchas referenciam o **conceito**, nunca o caminho do arquivo. Trocar um desenho não toca em nenhuma prancha. Cumprido — ver §16.1.

---

## 7. Modelo de Monetização

### 7.1 Como funciona
- MO1: **Primeiro mês completo e gratuito**, sem cartão de crédito, sem trial disfarçado. ✅
- MO2: Durante o mês, uma mensagem discreta no modo cuidador apresenta a assinatura: **R$ 5,00/mês, para manutenção do app**. ✅
- MO3: Encerrado o mês sem assinatura, permanece gratuito **1 cartão de cada necessidade básica** (comer, beber, banheiro, dor, dormir, ajuda) **e todo cartão que a criança já tiver usado em 3 dias diferentes**. ✅
- MO4: A assinatura libera **cartões e pranchas ilimitados**, **backup em nuvem**, gravação de voz própria e múltiplos perfis. ⚠️ Tudo entregue, menos o backup em nuvem.
- MO5: Cobrança exclusivamente por In-App Purchase (App Store / Google Play). ⏳ Pendente.
- MO6: Nenhum anúncio, em nenhum plano. ✅ Nenhum SDK de anúncio no projeto.
- MO7: Nenhuma tela de venda no modo criança — assinatura só existe atrás do PIN do cuidador. ✅ Ver §16.3.
- MO8: Cartões personalizados criados pela família nunca são apagados no downgrade; ficam no dispositivo. ✅
- MO9: Falha de pagamento tem período de tolerância antes de restringir qualquer coisa. Perda de rede nunca bloqueia acesso já concedido. ✅ Tolerância de 7 dias.

### 7.2 Vocabulário conquistado (implementado)

O corte puro de MO3 tinha um efeito colateral real: a criança passaria um mês aprendendo um vocabulário e, no dia 31, perderia a maior parte dele. Para uma criança pequena, cartão que some não é "recurso bloqueado" — é palavra que ela deixa de ter.

**Regra adotada**: cartão usado em **3 dias diferentes** fica livre para sempre, mesmo sem assinatura.

Três dias distintos, e não número de toques: criança pequena toca 20 vezes seguidas por exploração, e contagem bruta desbloquearia o catálogo inteiro na primeira semana. Dias separados distinguem "descobriu o botão" de "usa para pedir".

**Como ficou no código**: a tabela de uso tem chave primária `(perfil, conceito, dia)`. "Três dias diferentes" não é uma contagem que o app calcula e pode errar — é uma propriedade da estrutura do banco. A regra em si mora em uma função pura, sem React e sem banco, e por isso dá para testá-la sem simulador.

**Consequência que se confirmou na construção**: o registro precisa existir desde a primeira abertura. Ele é escrito no mesmo toque que fala, logo depois da voz sair.

---

## 8. Requisitos Funcionais — estado de entrega

Legenda: ✅ entregue · ⚠️ entregue com ressalva · ⏳ pendente

**Pranchas e cartões**
- ✅ RF01: Cartão exibe ilustração + rótulo e, ao toque, fala o rótulo em voz alta.
- ✅ RF02: Grade configurável (2×2, 2×3, 3×3), mais o modo automático da §16.2.
- ✅ RF03: Tira de frase: encadear cartões e reproduzir a frase inteira. Tamanho ajustável, padrão 4.
- ✅ RF04: Apagar último cartão e limpar a tira.
- ✅ RF05: Cor de borda por categoria, consistente em todo o app.
- ✅ RF06: Cartões premium visíveis com marcação clara. Ver §16.3 para o que acontece ao tocar.

**Cartões personalizados**
- ✅ RF07: Criar cartão com foto (câmera ou galeria) + rótulo digitado.
- ✅ RF08: Editar, reordenar e ocultar cartões de qualquer prancha.
- ✅ RF09: Gravar áudio próprio no cartão (assinatura).

**Voz**
- ✅ RF10: TTS pt-BR pelo motor nativo do dispositivo, offline, sem custo por uso.
- ✅ RF11: Ajuste de velocidade. O app avisa quando não encontra voz em português instalada.
- ⏳ RF26 (novo): Fallback de voz — ver §14.2.

**Modo cuidador**
- ✅ RF12: Área protegida por PIN de 4 dígitos. Ver §16.4.
- ✅ RF13: No modo criança, toque simples só fala; qualquer edição exige passar pela barreira.

**Perfil e conta**
- ✅ RF14: Abertura imediata. Feito o cadastro uma única vez, toda abertura seguinte cai direto na prancha, sem tela intermediária e sem pedir nada.
- ⚠️ RF15: Perfil da criança com nome e múltiplos perfis. **Avatar não implementado** — o campo existe no banco, a tela não.
- ⏳ RF16: **Conta do cuidador**, criada uma única vez, com três caminhos de entrada: código por e-mail, código por SMS, ou e-mail + senha. Ver §11.
- ⏳ RF28: **Sessão permanente e offline.** Depois do login, o app nunca mais pede. Sessão expirada, token inválido ou falta de internet **nunca** bloqueiam as pranchas.
- ⏳ RF29: **Troca de aparelho.** Entrar com a mesma conta em um aparelho novo restaura perfis, cartões personalizados, ajustes e vocabulário conquistado.
- ⏳ RF30: **A criança nunca vê tela de login.** Cadastro, sessão e conta vivem inteiramente no fluxo do cuidador, atrás da barreira parental.
- ⏳ RF31: **Excluir a conta e os dados** de dentro do app, sem precisar mandar e-mail para ninguém — exigência das duas lojas e da LGPD.

**Assinatura**
- ⏳ RF17: IAP via RevenueCat ou StoreKit/Play Billing. **A tela existe e o fluxo roda, mas a compra é simulada.**
- ✅ RF18: Entitlement em cache local, funcional offline.
- ⚠️ RF19: Tela de status do plano entregue. **Restaurar compras depende do RF17.**

**Registro de uso**
- ✅ RF20: Contagem de toques por cartão **por dia**.
- ✅ RF21: Resumo do dia e dos últimos 7 dias em linguagem natural, com totais e leitura de tendência.
- ✅ RF22: Anotação da palavra que faltou, com data.
- ✅ RF23: Exportação do registro em CSV, pela folha de compartilhamento do sistema.
- ⚠️ RF24: **Nenhum dado da criança sai do aparelho sem ação do cuidador**, e nenhum analytics de terceiros no projeto. Com o RF16, o que passa a existir no servidor é o contato do cuidador (e-mail ou telefone) — nada da criança, nada de uso, nenhuma foto, até o backup em nuvem existir e ser aceito.

**Offline**
- ✅ RF25: Funciona 100% offline. Não há sync porque não há conta.
- ⏳ RF27 (novo): Exportar e importar os dados do app em arquivo único — ver §14.3.

### Fica para depois
Exportar prancha em PDF, prancha de favoritos, compartilhar prancha entre cuidadores, modo terapeuta, plano anual, switch scanning, versão web/desktop, predição por IA, outros idiomas.

---

## 9. Requisitos Não Funcionais

**Performance**
- ✅ Toque → início da fala: **< 150 ms**. Garantido pela ordem do código: a voz sai antes de qualquer escrita no banco. Trocar essa ordem coloca uma gravação em disco entre o dedo e o som.
- ⚠️ Abertura até a prancha: < 2 s. **Hoje são ~6 s** por causa da splash — ver §16.6.
- ✅ Nenhum spinner dentro da prancha. A prancha monta atrás da splash e já está pronta quando ela sai.

**Acessibilidade** (o requisito mais crítico do produto)
- ✅ Área de toque mínima 48×48 dp, com espaçamento entre cartões.
- ✅ Debounce: toque repetido no mesmo cartão em < 300 ms é ignorado. Por cartão, não global.
- ✅ Posição estável: a ordem vem do banco e nenhum componente reordena.
- ✅ Contraste mínimo AA entre rótulo e fundo.
- ✅ Sem animação longa. Nada passa de 240 ms; no modo criança, 140 ms. A preferência de "reduzir movimento" do sistema desliga tudo. **Exceção: a splash de abertura — §16.6.**
- ✅ Nenhum gesto complexo para função essencial no modo criança. O toque longo só existe para limpar a tira inteira, que tem caminho alternativo.

**Privacidade (LGPD)**
- ✅ Fotos e áudios ficam no dispositivo, copiados para a pasta do app.
- ✅ Sem SDK de marketing, sem rastreamento de terceiros.
- ✅ O PIN é guardado como hash com sal no Keychain/Keystore, não no banco.
- ⏳ **Política de privacidade publicada antes do envio às lojas.** Não existe ainda, e é bloqueio de lançamento.
- ⏳ Consentimento do responsável (art. 14) — **passa a ser exigível com o RF16**. Quem cria a conta é o adulto responsável, e o cadastro precisa deixar isso explícito na tela.
- ⏳ Base legal e retenção do contato do cuidador (e-mail/telefone): dizer na política para que serve, por quanto tempo fica, e como apagar (RF31).
- ⏳ Questionário de segurança de dados das lojas muda com o RF16: passa a haver coleta. Precisa ser preenchido com o que é verdade.

**Dados**
- ✅ Local-first: SQLite como fonte de verdade (`perfil → prancha → cartão`).
- ✅ Ilustrações embarcadas no bundle, isoladas atrás do mapa por conceito.

---

## 10. Stack

**App**: Expo SDK 54 · React Native 0.81 · TypeScript estrito · Expo Router 6.

**Interface**: gluestack-ui v5 + NativeWind v5 + Tailwind v4. Os tokens de cor vivem em `global.css` e em `src/design-system/tokens.ts` — o primeiro para as classes, o segundo para SVG e APIs nativas, que não aceitam classe.

**Dados**: `expo-sqlite` + Drizzle ORM. Migrations versionadas em `drizzle/`.

**Estado**: Zustand, dois stores pequenos (app e frase).

**Animação**: Reanimated 4.

**Voz e mídia**: `expo-speech` (TTS), `expo-audio` (gravação), `expo-image-picker`, `expo-file-system`, `expo-sharing`, `expo-secure-store` (PIN).

**Desenho**: `react-native-svg`.

### Trocas em relação ao plano original
- **`expo-av` → `expo-audio`**: o `expo-av` está em depreciação no SDK 54.
- **`expo-camera` → `expo-image-picker`**: a câmera é usada só para tirar a foto de um cartão, e o seletor já faz isso com recorte. Uma dependência a menos.
- **Supabase e RevenueCat**: previstos, não instalados. O Supabase entra com o RF16 (Auth, com OTP por e-mail e por telefone) e depois com o backup; o RevenueCat entra com o RF17.

---

## 11. Cadastro e conta

### 11.1 Por que o app passa a ter conta

Até aqui o Tralalá vivia inteiro dentro de um aparelho. Isso protege a privacidade, mas cobra um preço que a §14.3 já apontava: quem perde o celular perde tudo — os cartões que a mãe fotografou, os perfis, os ajustes e o vocabulário que a criança levou meses conquistando.

A conta resolve isso e destrava o resto: backup, troca de aparelho, assinatura, uso em mais de um dispositivo (o da mãe e o do pai, o de casa e o da terapia).

**A regra que não se negocia**: a conta é do cuidador, e ela existe para proteger o trabalho da família — nunca para ficar entre a criança e o cartão de água.

### 11.2 Os três caminhos de entrada

O cuidador escolhe um. Todos levam à mesma conta, e a mesma pessoa pode entrar depois por qualquer um deles, desde que o contato seja o mesmo.

| Caminho | Como funciona | Para quem é |
|---|---|---|
| **Código por e-mail** | Digita o e-mail, recebe um código de 6 dígitos, digita o código. Sem senha. | O padrão. É o mais simples e não tem senha para esquecer |
| **Código por telefone** | Digita o número, recebe o código por SMS, digita o código. Sem senha. | Quem vive no celular e não lembra qual e-mail usou |
| **E-mail e senha** | Cadastro clássico, entrada imediata nas próximas vezes. | Quem prefere senha, ou quem tem problema para receber código |

### 11.3 O que "rápido e fácil" quer dizer aqui, em regra

O cadastro é feito por uma mulher exausta, muitas vezes com a criança no colo. Ele tem que caber nesse momento.

- CA1: **Duas telas, no máximo.** Escolher o caminho e confirmar. Nada de assistente de boas-vindas com quatro passos.
- CA2: **Menos de 30 segundos** do primeiro toque até estar dentro.
- CA3: **Nenhum campo que não seja indispensável.** Não pede nome, não pede sobrenome, não pede data de nascimento, não pede o nome da criança, não pede confirmar e-mail, não pede confirmar senha.
- CA4: **Código preenchido sozinho.** O app lê o código do SMS ou usa a sugestão do teclado; a mãe não digita se não quiser.
- CA5: **Teclado certo em cada campo** — e-mail com `@`, telefone numérico, código numérico. Erro de teclado é erro de projeto.
- CA6: **Reenviar código** disponível depois de 60 segundos, com o tempo visível na tela.
- CA7: **Erro em português de gente.** "Esse código já expirou, pedimos um novo" — nunca um código de erro, nunca "falha na autenticação".
- CA8: **Senha, quando houver, é só uma vez.** Mínimo 6 caracteres, com olhinho para revelar. Sem exigência de símbolo, maiúscula ou número — regra difícil não deixa a conta mais segura, deixa a mãe travada.
- CA9: A tela diz, em uma linha, **quem está criando a conta e para quê**: é o adulto responsável, e serve para guardar e restaurar os dados da criança (LGPD, art. 14).

### 11.4 O que a conta guarda — e o que ela não guarda

**Guarda**: o contato do cuidador (e-mail ou telefone) e o vínculo com a assinatura.

**Não guarda, até o backup existir e ser aceito pela família**: nada da criança. Nem nome, nem foto, nem áudio, nem cartão, nem registro de uso. Isso continua no aparelho, como sempre esteve (RF24).

Quando o backup em nuvem for ligado, ele será **opção do cuidador, com botão para desligar**, e a política de privacidade vai dizer exatamente o que sobe.

### 11.5 O que nunca pode acontecer

Estas quatro travas valem mais do que qualquer funcionalidade desta seção:

1. **A criança nunca vê tela de login** (RF30). Cadastro e conta vivem atrás da barreira parental.
2. **Sessão vencida ou internet caída não bloqueiam a prancha** (RF28). O app avisa o cuidador na área dele, discretamente, e continua falando. Um app de comunicação que para porque o wi-fi caiu é um app que falhou.
3. **Aparelho sem internet na primeira abertura entra assim mesmo.** A conta é pedida depois, quando houver rede. Isso vale para a clínica, o ônibus, a casa da avó — ver §14.8, é uma decisão a confirmar.
4. **Sair da conta nunca apaga nada do aparelho.** O que é local continua local, como no MO8.

### 11.6 Excluir a conta (RF31)

Um botão dentro do app, na área do cuidador, que apaga a conta e os dados do servidor. É exigência das duas lojas e da LGPD, e é também o que faz a promessa de privacidade deste documento valer alguma coisa.

---

## 12. Roadmap

| Fase | Entrega | Estado |
|---|---|---|
| **v0** | Protótipo web interativo | ✅ Concluída — `docs/prototype/v0.html` |
| **v1** | App React Native funcionando | ✅ Construído |
| **v1 — teste real** | Uso diário com uma criança, ajuste do vocabulário conforme o que ela de fato usa | ▶️ **Em andamento — fase atual** |
| **v1.1** | Ilustrações definitivas da autora | ⏳ |
| **v1.2** | Publicação nas lojas, gratuito | ⏳ |
| **v2** | Ativação da assinatura de R$ 5,00 | ⏳ Tela pronta, cobrança pendente |

**O que falta para publicar**, em ordem de bloqueio:
1. Desligar o gate de monetização enquanto não houver cobrança real (§14.1).
2. Cadastro e conta funcionando de ponta a ponta (§11).
3. Política de privacidade publicada — agora obrigatória de duas formas, por loja e por coleta de contato (bloqueio duro).
4. Ícone e splash nativa com a marca — hoje são os padrões do Expo.
5. Decidir iOS e Android juntos ou Android primeiro (§13).
6. Resolver a splash de 6 s contra o orçamento de abertura (§16.6).

O teste com uso real vem antes de tudo isso. Publicar um app de comunicação que nunca foi usado por uma criança de verdade seria construir no escuro.

---

## 13. Perguntas em Aberto
- [x] ~~Celular ou tablet como alvo principal?~~ **Resolvido**: grade adaptativa (§16.2).
- [ ] Quais 6 cartões entram na prancha **Necessidades**? Hoje são fome, água, banheiro, dormir, dor e ajuda. **O teste com uso real responde essa.**
- [ ] iOS e Android ao mesmo tempo, ou Android primeiro?
- [ ] MEI já existe ou precisa abrir antes de faturar?

> Aviso: as leituras de política de loja e obrigação fiscal aqui são a interpretação usual, não parecer jurídico. Confirme os termos atuais nas fontes e a parte fiscal com um contador antes de faturar.

---

## 14. Levantamentos em aberto

Coisas que precisam de decisão e ainda não têm dono no documento.

### 14.1 O gate de monetização não pode ir para a loja ligado

MO1, MO2 e MO3 estão implementados — o corte de 30 dias funciona. O RF17 não: a compra é simulada. Publicar assim significa que, no dia 31, a família perde cartões, aperta "assinar", e nada acontece.

**Precisa**: uma flag de build que desliga o gate enquanto a cobrança não existir, e uma regra do que acontece com quem já estava no meio do mês quando a cobrança for ativada.

### 14.2 O app depende de uma voz que não é dele (RF26)

O RF10 delega a fala ao motor do sistema. O RF11 avisa quando não há voz pt-BR instalada — mas avisar não resolve. Em um aparelho sem essa voz, a criança toca e nada sai. É o produto inteiro parando por um recurso que não está sob nosso controle.

**Precisa**: áudio pré-gravado dos rótulos do catálogo fixo, embarcado, usado como fallback. São 24 arquivos curtos.

### 14.3 Perder o aparelho hoje é perder tudo (RF27)

Não há export nem restauração. O CSV exporta o registro de uso, não restaura cartões personalizados, perfis, PIN nem o vocabulário conquistado. Uma família que usa há meses e troca de celular recomeça do zero.

**Precisa**: "exportar dados do app" em arquivo único, importável. Resolve o pior cenário antes de o backup em nuvem existir.

### 14.4 As regras do primeiro mês não estão escritas

Nenhum requisito diz quando a contagem começa (primeira abertura? por perfil? por dispositivo?), onde a data fica gravada, nem o que acontece se o relógio do aparelho voltar ou o app for reinstalado. Sem conta e com entitlement offline, isso vai ser decidido no código por acidente se não for decidido aqui.

### 14.5 Conceito é chave — e chave não se renomeia

O vocabulário conquistado é gravado como `(perfil, conceito, dia)`. Renomear ou remover um conceito numa atualização futura apaga palavras que a criança já conquistou.

**Regra a adotar**: conceito nunca é renomeado nem excluído. Só marcado como depreciado.

### 14.6 App para criança tem exigência extra de loja

Além da política de privacidade: declaração de público-alvo, classificação etária, questionário de segurança de dados, restrição de links externos sem barreira parental, e revisão adicional nas duas lojas. Nada disso está mapeado.

### 14.7 Como saber se está funcionando, sem telemetria

O RF24 impede analytics de terceiros, e está certo. Então a medição da fase atual é **observação direta**: o resumo dos 7 dias, o CSV, e a palavra que faltou (RF22). Quem lê é a mãe. Isso basta para um usuário — e precisa ser repensado quando houver muitos.

### 14.8 Primeira abertura sem internet — decisão pendente

A §11.5 propõe que o app entre sem conta quando não houver rede, e peça o cadastro depois. É a escolha que protege a criança, e contraria a leitura mais simples de "login obrigatório". **Precisa de decisão explícita da autora**, porque muda o comportamento de um caso que vai acontecer.

### 14.9 SMS custa dinheiro; e-mail não

O código por telefone depende de um provedor de SMS, cobrado por mensagem enviada. Em um app de R$ 5,00/mês, cada tentativa de login tem custo — inclusive as que não viram conta.

**Precisa**: escolher o provedor, estimar o custo por cadastro, e decidir se o SMS fica disponível desde o começo ou entra depois do e-mail, que é gratuito. Limite de tentativas por número, para não virar porta de abuso.

---

## 15. Menores, mas anotados
- Canal de suporte é campo obrigatório na ficha das duas lojas.
- Verificar se "Tralalá" está livre como nome de app nas lojas.
- Testar em aparelho real além do simulador: Android antigo e tablet.

---

## 16. Decisões tomadas na construção

Cada uma destas contraria, estende ou fecha algo que o documento deixava em aberto. Estão aqui para poderem ser revistas de propósito.

### 16.1 As ilustrações são componentes, não arquivos SVG (estende IL5)

O plano era um arquivo `.svg` por conceito. O que existe é um **personagem componível**: cabeça, tronco, seis variações de olho, quatro de sobrancelha, oito de boca e os braços, montados em 24 poses.

**Por quê**: o mesmo rosto precisa aparecer nos 24 cartões. Com 24 arquivos, isso é uma promessa que se verifica na revisão e se quebra em silêncio. Com peças componíveis, é uma garantia estrutural — mexer no cabelo muda os 24 de uma vez.

**O que muda na prática**: trocar um desenho é editar uma cena em `cenas.tsx`, não substituir um arquivo. A regra de referenciar pelo conceito continua intacta; nenhuma prancha sabe de onde vem o desenho.

### 16.2 Grade adaptativa (fecha a 1ª pergunta da §13)

O padrão é `auto`: 2×3 no celular, 3×3 no tablet ou em paisagem. O cuidador pode fixar 2×2, 2×3 ou 3×3, e a escolha dele vence sempre.

**Por quê**: a pergunta "celular ou tablet" só precisava de resposta porque a grade era fixa. Com o RF02 já pedindo grade configurável, o padrão automático custa pouco e a decisão deixa de ser irreversível.

### 16.3 O cartão bloqueado não fala (fecha o RF06)

Cartão fora do plano aparece dessaturado, com uma marca discreta no canto. Ao toque: uma vibração seca, nenhuma fala, **nenhuma tela de venda, nenhuma navegação**.

**Por quê**: o RF06 manda mostrar que existem, o MO7 proíbe vender no modo criança. A única saída que atende os dois é o cartão visível e inerte.

**Vale vigiar**: para uma criança não falante, tocar e não ser atendida é frustração real — é exatamente o que o app existe para evitar. A §7.2 mitiga (nada que ela já usa desaparece), mas o teste com uso real é quem vai dizer se basta.

### 16.4 Barreira parental em dois níveis (estende o RF12)

Sem PIN definido, o modo cuidador pede para tocar em um número sorteado. Com PIN, pede os 4 dígitos.

**Por quê**: o RF12 pede PIN, mas exigir que o cuidador crie um PIN antes de abrir o app pela primeira vez contraria o RF14 (uso imediato, sem onboarding). O nível de número não é segurança — é fricção suficiente para uma criança pequena que não lê.

### 16.5 O app é claro-único, sem modo escuro

**Por quê**: o IL3 exige fundo de cartão sempre claro e neutro. Se o app trocasse de tema conforme o sistema, o contraste do cartão mudaria sozinho — e para uma criança que navega por cor, é o app inteiro mudando de cara sem motivo.

### 16.6 A splash custa 6 segundos, contra o orçamento de 2 (contraria a §9)

A abertura mostra a animação das quatro peças por uma volta completa do ciclo, 6 segundos, antes de revelar a prancha.

**Por quê**: pedido explícito da autora, para ver a animação inteira. O ciclo só tem um ponto visualmente completo, e é o fim dele.

**O custo, dito sem rodeio**: são 6 segundos em que a criança abriu o app e ainda não pode pedir água. A §9 orçou 2. Os pontos anotados no código (`DURACAO_MINIMA_MS`): 6000 para o ciclo inteiro, 2100 para o encaixe completo, 1200 para caber no orçamento cortando o encaixe no meio.

**Decidir antes de publicar.** Saída ainda não implementada: qualquer toque na tela dispensa a splash — quem quer ver assiste, quem quer falar toca uma vez.

---

## Apêndice A — Escopo da v0 (histórico, cumprido)

A v0 foi um protótipo web de arquivo único, aberto no navegador do celular sem instalação e sem conta. Objetivo: uso real e diário, para descobrir quais cartões a criança de fato usa antes de escrever uma linha de React Native.

| Requisito | Estado na v1 |
|---|---|
| V0-1: Abre direto na prancha | Virou o RF14 |
| V0-2: Grade 2×3, posição fixa | Virou o RF02 + §16.2 |
| V0-3: Toque fala em pt-BR | Virou o RF01 e RF10 |
| V0-4: Tira de até 4 cartões | Virou o RF03, com tamanho ajustável |
| V0-5: Necessidades, Emoções, Dia a Dia | São 4 pranchas na v1, com o Núcleo de frase |
| V0-6: Sem venda, sem conta, sem backend | Mantido, com a venda atrás do PIN |
| V0-7: Ilustração de exemplo | Virou o conjunto de 24 |
| V0-8: Registro por dia + CSV | Virou os RF20 a RF23 |
| V0-9: Palavra que faltou | Virou o RF22 |
| V0-10: Modo cuidador atrás de barreira | Virou os RF12 e RF13 + §16.4 |

O arquivo continua em `docs/prototype/v0.html`. O objetivo declarado da v0 — observar o uso real antes de decidir o vocabulário — está sendo cumprido agora, na fase de teste da v1.
