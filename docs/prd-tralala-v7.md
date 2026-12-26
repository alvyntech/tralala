# PRD v7.0 — Tralalá (Fala Aberta)

**Comunicação Aumentativa e Alternativa (CAA) · 25 de dezembro de 2026 · Hanna**

| Referência | Escopo |
|---|---|
| Documento | Versão 7.0, adaptada de `prd-tralala-fala-aberta.md` da Alvyn Tech. Atualiza a [v6](prd-tralala-v6.md) para a próxima publicação. |
| Produto | Tralalá, aplicativo móvel da linha Fala Aberta. A v1 é a versão do aplicativo. |
| Lançamento proposto | Brasil, pt-BR, iOS e Android. Teste fechado no T1 de 2027, publicação e impressão no T2, evolução a partir do T3. União Europeia e Canadá ficam fora da distribuição inicial. |
| Estado | Requisitos de produto e [protótipo interativo](prototype/index.html). O app Expo segue a v7. A §9 retrata o ponto de partida, antes dessa mudança. |
| Histórico | [v4.1](prd-tralala-v4.md) · [v5.0](prd-tralala-v5.md) · [v6.0](prd-tralala-v6.md) · [protótipo v0](prototype/v0.html) |

## 0. O que muda para a família

**Todo cartão de comunicação fala sempre.** No 31º dia, a criança pode tocar pela primeira vez em uma palavra e ser ouvida. Pode pedir água sem conexão, recusar uma proposta e levar a mesma prancha impressa para a escola.

| Decisão anterior | Direção da v7 |
|---|---|
| v4.1 criou a proteção após três dias distintos. A v5 registrou o bloqueio dos demais cartões. A v6 ainda previa o mês gratuito. | Retirar a condição de acesso por plano, tempo ou uso. Preservar conceitos, posições e dados históricos. O preço de R$ 5 da v6 fica como hipótese para recursos do adulto. |
| A v6 previa conta, códigos por e-mail ou SMS e restauração pela nuvem. | Abrir direto na prancha, inclusive na primeira vez sem rede. Transferir os dados por arquivo local com ação do cuidador. |
| A voz do sistema era o caminho principal e a gravação de reserva estava pendente. | Embarcar áudio em pt-BR para o catálogo, manter a voz da família e usar síntese local como alternativa. |
| Impressão ficava para depois. A grade podia mudar com a orientação da tela. | Proteger o lugar de cada palavra e reproduzir a distribuição em A4, inclusive espaços vazios. |
| O app exibe totais de toques e dias de uso. | Preservar o histórico local. Não avaliar a criança, condicionar o acesso nem medir sucesso do produto por contagem de toques. |

## 1. Para quem o Tralalá existe

A [história que deu origem ao Tralalá, na §1 da v6](prd-tralala-v6.md#1-por-que-o-tralalá-existe), continua sendo o critério de decisão. Uma criança pequena reconhece a posição do copo antes de conseguir ler “QUERO ÁGUA”. No meio de uma crise sensorial, consegue encontrar esse cartão, tocar uma vez e ser ouvida? A resposta precisa continuar sendo sim se a internet cair ou a família trocar de plano.

### 1.1 O problema

A família precisa entender pedidos, recusas e comentários durante a rotina. Quando o cartão muda de lugar, o som falha ou a tela pede cadastro, a criança volta a depender de alguém que adivinhe o que ela quer. Na escola, uma folha com a mesma disposição permite continuar a conversa sem o celular.

O levantamento da Fala Aberta cita o Mapa Autismo Brasil, acesso a dispositivos, carga de apoio às famílias e alternativas de CAA. Preços, estatísticas, relatos sobre concorrentes e interpretações regulatórias permanecem no material de pesquisa para verificação antes de qualquer uso público. Como na v6, o critério de aceite aqui é o que a criança e o adulto conseguem fazer.

### 1.2 A proposta de valor

O Tralalá funciona no celular que a família já usa, com ilustrações próprias, fotos familiares, voz em português do Brasil, posições estáveis e um espelho em papel. A comunicação funciona de graça, sem conta, anúncios ou envio automático de dados.

É uma ferramenta de apoio à comunicação e à formação de cuidadores. Não diagnostica, trata ou promete desenvolvimento da fala. Não substitui avaliação ou acompanhamento fonoaudiológico.

## 2. Objetivos e limites da v1

- Publicar no Brasil um aplicativo estável, utilizável desde a primeira abertura sem internet, cadastro ou cobrança para comunicar.
- Permitir que o adulto personalize, guarde e restaure a prancha localmente. Oferecer impressão A4 básica gratuita no T2.
- Adiar conta, login, sincronização, backup em nuvem e lançamento fora do Brasil. Reavaliar a nuvem quando houver respaldo institucional.
- Excluir predição ou geração de pranchas por IA, reconhecimento de fala, relatórios de evolução clínica, anúncios e uso de símbolos ARASAAC em recursos pagos.

## 3. Quem usa a prancha

| Papel | Perfil | Necessidade Principal |
| :--- | :--- | :--- |
| **Comunicador (Criança, 2–5 anos)** | Pré-leitora, autista ou com atraso/ausência de fala. Reconhece ordem, posição fixa, cor por categoria e fotos reais antes de ícones abstratos. | Tocar em um cartão grande e ouvir a palavra imediatamente, sempre no mesmo lugar, sem propagandas ou travas. |
| **Cuidador Principal (Família)** | Mãe, pai ou avó usando celular Android comum ou iPhone. Pouco tempo, medo de errar e receio do mito de que "CAA atrapalha a fala". | Abrir e usar em minutos sem criar conta, adicionar fotos da família ou de casa em até 3 toques e imprimir a mesma prancha para a geladeira ou creche. |
| **Profissional / Educador (Fono, TO, AEE)** | Fonoaudióloga ou professora que acompanha a criança e precisa de padronização entre casa, clínica e escola. | Importar/exportar pranchas em formato aberto (OBF/arquivo portátil) e usar um vocabulário essencial revisado. |

---

## 4. Requisitos funcionais

A numeração RF01–RF08 abaixo segue a Fala Aberta. Nas referências ao código, usar o prefixo da versão para evitar ambiguidade. Por exemplo, v6 RF06 tratava de bloqueio e v7 RF06 trata de ajustes sensoriais. O cruzamento está na §9.

### RF01 — Prancha de comunicação e estabilidade motora

- A grade começa com seis posições e pode crescer para 8, 12, 16 ou 24. Cada cartão conserva página, linha e coluna. Novos cartões ocupam posições novas. Ocultar preserva o espaço. Só o adulto muda deliberadamente a disposição.
- Um toque fala o rótulo e acrescenta o cartão à faixa superior. Trocar de prancha preserva a frase escrita. Tocar na faixa ou em **Ouvir** reproduz a sequência na ordem de escolha.
- O padrão é quatro cartões. Ao atingir o limite, o próximo toque continua falando e a frase montada permanece intacta. Apagar o último e limpar tudo são ações separadas de um toque.
- Manter o personagem e o gesto reconhecíveis, em cartões claros com rótulo maiúsculo de pelo menos 22 px. Combinar cores de categoria com texto e imagem. Ver o [brief de ilustrações](design/conventions/brief-design-tralala.md) e o catálogo da §10.
- Duas fonoaudiólogas devem revisar o conjunto inicial de pelo menos 24 rótulos, incluindo pedidos, recusa explícita, comentário e pausa.

### RF02 — Voz pré-gravada e áudio confiável (E12)

- Embarcar todos os rótulos essenciais em pt-BR, com voz gravada ou gerada localmente e clareza validada. Preparar o áudio na abertura.
- Usar a gravação da família quando escolhida. Para um rótulo original, usar o áudio embarcado. Para texto novo sem gravação, usar a síntese de voz local (TTS) em português do Brasil. Nunca tocar o áudio antigo de um rótulo que o adulto alterou.
- Se um arquivo falhar, tentar uma fonte local compatível. Se nenhuma funcionar, manter a frase escrita, avisar da falha e orientar o adulto a testar volume, saída, modo silencioso e voz instalada. Oferecer gravação antes de expor um cartão sem voz.
- Uma frase reproduz também as vozes gravadas. Um novo toque interrompe a reprodução anterior. Testar em iPhone com a chave de silêncio nas duas posições e em Android de entrada, em modo avião.

### RF03 — Fotos da família e personalização (até três toques)

- O adulto cria ou edita cartões com câmera ou galeria atrás da barreira parental. Medir o caminho de seleção da foto a partir da área liberada, distinguindo digitação, permissões e seletor do sistema.
- Redimensionar e comprimir as imagens no aparelho. Gravar e ouvir a própria voz antes de salvar. Cancelar preserva o cartão anterior.
- Manter as ilustrações originais do Tralalá para o vocabulário base e referenciar a arte pela chave imutável do conceito.

### RF04 — Exportar e importar arquivo portátil (E13)

- O cuidador guarda todas as pranchas, posições, cartões ocultos, fotos, áudios e preferências em um único arquivo local versionado. No app, preservar também os perfis, anotações datadas e histórico existente. O PIN permanece no armazenamento seguro do aparelho.
- Permitir a restauração sem conta, inclusive após reinstalar. Validar o pacote antes de substituir dados. Mostrar o conteúdo e pedir confirmação. Cancelamento, cópia incompleta, versão desconhecida ou falta de espaço devem preservar os dados atuais.
- O arquivo contém mídia pessoal. Só o cuidador inicia o compartilhamento, pela folha do sistema. Um CSV de uso não restaura uma prancha. A compatibilidade com Open Board Format (OBF) precisa de teste próprio.

### RF05 — Monetização ética (E10)

**Todo cartão de comunicação fala sempre.** Sem bloqueio, marca de plano, expiração ou exigência de três dias de uso. A regra inclui cartões personalizados e palavras nunca utilizadas. Não apagar mídia nem limitar o tempo de comunicação.

Compras futuras podem cobrir pacotes avançados de impressão, gravações extras, mais perfis ou aparelhos e kits para clínicas e escolas. A impressão básica, a transferência local e a fala permanecem disponíveis. Qualquer oferta, compra ou restauração de compra fica na área protegida do cuidador. O lançamento gratuito dispensa o fluxo de compra simulada.

### RF06 — Painel sensorial e barreira parental

Apenas o adulto configura voz ao tocar, velocidade, redução de movimento, alto contraste e tamanho de texto. O modo criança mantém a edição bloqueada. Preservar no app o PIN de quatro dígitos já configurado e uma pergunta simples quando não houver PIN.

A voz ao toque começa ligada. Se o cuidador a desligar por preferência sensorial, a criança continua podendo ouvir voluntariamente pela faixa ou por **Ouvir**. Essa escolha é reversível e independente de plano.

### RF07 — Prancha em PDF idêntica à tela (T2)

Gerar A4 em cores ou em preto e branco com as mesmas posições, rótulos, imagens e espaços vazios da prancha ativa. Usar uma folha por página, preservar a cor por categoria na opção colorida e incluir créditos e licença no rodapé. Não imprimir controles, dados de uso ou a frase em construção.

### RF08 — Identidade, abertura e transparência (E18, E20, E21)

Abrir direto na prancha. Usar a marca do Tralalá e um ícone limpo, sem quebra-cabeça. Na área **Sobre**, incluir o aviso “Ferramenta de apoio à comunicação. Não substitui avaliação ou acompanhamento fonoaudiológico.” A página pública **O que este app não coleta** deve ser acessível pelo cuidador após publicação. Qualquer link externo passa pela barreira.

## 5. Requisitos não funcionais e design neuroinclusivo

| Dimensão | Critério de aceite |
|---|---|
| Abertura | Prancha utilizável em menos de 2 s, sem esperar animação ou acesso à rede. |
| Latência de áudio | Início da voz em **menos de 150 ms**. Disparar o som antes de qualquer escrita. Medir a saída audível em aparelho físico. |
| Alvos de toque | Cartões de pelo menos **2 × 2 cm** (referência de projeto de cerca de 126 dp) com espaço entre eles. Demais controles com ao menos 48 dp. Verificar dimensões reais no dispositivo. |
| Gestos | Toque simples. Ignorar repetição no mesmo cartão em menos de 300 ms e aceitar cartões diferentes em sequência. |
| Contraste e movimento | Contraste de texto de pelo menos 4,5:1. Tema claro, movimento reduzido por padrão e sempre que o sistema ou o adulto solicitar. Até 140 ms na prancha e 240 ms no cuidador. Sem flashes. |
| Autonomia | Sem anúncios, sequência de dias, moedas, notificações infantis, som punitivo ou recompensa por tempo de uso. |
| Offline | Falar, editar, exportar e restaurar sem conexão. Preparar a prancha para impressão localmente. |
| Estabilidade | Atualizações, uso frequente e rotação não reorganizam palavras. Mudanças de disposição exigem ciência e consentimento do adulto. |

## 6. Arquitetura e dados

O aplicativo mantém Expo SDK 54, React Native 0.81, TypeScript estrito, Expo Router 6, gluestack-ui v5, NativeWind v5, Tailwind v4, Zustand e Reanimated 4. O protótipo é uma referência de interação em HTML, CSS e JavaScript.

- **Dados locais.** SQLite com `expo-sqlite` e Drizzle guarda perfis, pranchas, cartões, preferências e referências à mídia do aparelho. O banco determina a ordem. A leitura da prancha independe de servidor.
- **Continuidade.** Nunca renomear ou excluir um conceito. Alterar a arte, o rótulo ou a visibilidade conserva a chave. Preservar as anotações da palavra que faltou e o histórico por perfil, conceito e dia (`uso_diario`, chave `perfil_id, conceito, data`). Não converter dias distintos em totais nem usar esse registro para liberar a fala.
- **Mídia.** Os desenhos próprios em `react-native-svg` continuam sendo a primeira opção. Conferir direitos e atribuições antes de acrescentar outros conjuntos. Embarcar os arquivos de áudio já gerados, sem instalar o motor de geração no aplicativo. O `expo-audio` reproduz e grava, e o `expo-speech` continua como alternativa local.
- **Privacidade.** Sem SDK de publicidade, marketing ou telemetria. Sem upload automático. A área do cuidador controla a exportação. O acesso à câmera, galeria e microfone só começa por ação do adulto.

## 7. Brasil, privacidade e lojas

Antes de submeter a versão brasileira, revisar os pontos abaixo com a política, a distribuição e o comportamento do build em mãos. São verificações de lançamento, sem parecer de conformidade neste documento.

| Referência do material de origem | O que conferir |
|---|---|
| LGPD (Lei 13.709/2018, art. 14) | Inventariar dados locais, finalidade, retenção, exclusão, consentimento e o que sai em cada exportação. Não criar conta nem coletar identificadores do aparelho. |
| ECA Digital (Lei 15.211/2025 e Decreto 12.880/2026, citados na especificação) | Confirmar referências e aplicabilidade. Documentar proteção por padrão, ausência de perfilamento comercial e o motivo para manter a comunicação disponível sem limite de tempo. |
| Anvisa (RDC 657/2022) | Revisar o enquadramento e a linguagem do app, das lojas e do site. Descrever apoio à comunicação sem alegações de diagnóstico, terapia, tratamento ou reabilitação. |
| Lei 15.249/2025 e Portaria MEC 421/2026, citadas na pesquisa | Verificar o contexto escolar e a utilização das pranchas impressas no atendimento educacional especializado antes de divulgar afirmações legais. |
| App Store Kids e Google Play Families | Conferir público, classificação, políticas atuais, suporte, barreira parental e questionários. Declarar ausência de coleta somente após auditar dependências e tráfego da versão distribuída. |
| Publicação | Publicar a política de privacidade e a página “O que este app não coleta”. Revisar ícone, nome, créditos e licenças dos desenhos, voz e fonte. Limitar a distribuição inicial ao Brasil. |

## 8. Plano de validação e critérios de sucesso

### 8.1 Antes da publicação · T1 de 2027

1. Duas fonoaudiólogas revisam vocabulário, clareza e naturalidade das gravações, gestos e linguagem do cuidador. Registrar o que aprovaram e o que precisa de nova rodada.
2. Testar quatro semanas com 5 a 8 famílias da faixa-alvo, com consentimento dos responsáveis. **Se a criança afastar o aparelho ou recusar, encerrar a sessão imediatamente.** Não usar nomes, fotos ou vídeos das crianças em divulgação.
3. Conferir em iPhone, Android de entrada e tablet o primeiro pedido sem internet, o som no silencioso, os alvos físicos, o contraste, a orientação, a voz personalizada e o tempo até o som. Medir latência com dados de teste, fora da rotina da criança.
4. Simular o fim do mês, ausência de compra e falha de pagamento. Testar um cartão novo, um usado em um único dia, um antigo e um da família. Todos devem falar. Restaurar em instalação limpa e comparar dados e posições com a origem.

### 8.2 Critérios para avançar

| Etapa | Evidência esperada |
|---|---|
| T1 · Teste fechado | Pelo menos 50% das famílias ainda usam o app na quarta semana, por relato voluntário. Zero queixas de ausência de som e zero perda de dados. Investigar toda falha antes de liberar. |
| T2 · Publicação Brasil (E22) e PDF | Famílias fora do círculo pessoal usando o app, zero incidentes de privacidade e folhas A4 legíveis em cores e preto e branco, sem recortes ou troca de posição. |
| T3 em diante | Reavaliar interoperabilidade OBF e recursos opcionais para adultos. Conta, nuvem e outros países dependem de decisão posterior. |

Não medir tempo de tela da criança, número de toques ou “palavras aprendidas” como resultado. Usar observação consentida, relatos dos cuidadores e testes técnicos. O histórico local da v6 continua protegido.

## 9. O que já existe e o que falta

A tabela separa o código nativo encontrado no repositório do comportamento proposto. Um fluxo demonstrado no navegador não conclui o requisito no aplicativo.

**Esta tabela é um retrato do ponto de partida da v7, e não do app de hoje.** O bloqueio por plano, a assinatura simulada e a abertura de 6 s, por exemplo, já saíram. O estado atual está no [README](../README.md) e nas [issues](https://github.com/alvyntech/tralala/issues).

| Requisito da v7 | Referências da v6 | Estado no app Expo e trabalho pendente |
|---|---|---|
| RF01 · Prancha | RF01–05, RF08, §16.2 | [Catálogo](../src/domain/catalogo.ts) com quatro pranchas e 24 conceitos. A [tela](../app/index.tsx) filtra ocultos e corta a lista na capacidade da grade. Implementar posições vazias, acesso às outras páginas, frase escrita e vocabulário revisado. |
| RF02 · Voz | RF09–11, RF26 | O [serviço de fala](../src/features/fala/servico-de-fala.ts) usa síntese ou gravação. A [frase](../src/features/prancha/useToqueNoCartao.ts) usa texto concatenado. Integrar os clipes aprovados, alternativa offline e reprodução mista. Medir no aparelho. |
| RF03 · Fotos | RF07–09, RF15 | Há edição, fotos, gravações e perfis locais. Validar o caminho da câmera e galeria, compressão, substituição e acesso sem plano. |
| RF04 · Transferência | RF16, RF20–25, RF27–31, §11 | O CSV atual cobre uso. Implementar cópia completa com mídia e restauração sem perda. Cadastro, login, sessão e exclusão de conta ficam fora da v1. |
| RF05 · Acesso | MO1–09, RF06, RF17–19, §16.3 | [Acesso](https://github.com/alvyntech/tralala/blob/6ec50be/src/domain/acesso.ts) ainda depende de plano e dias. O toque em cartão bloqueado ainda retorna sem falar. Remover a restrição de comunicação e retirar a oferta simulada antes de publicar. |
| RF06 · Cuidador | RF02, RF11–13 | Há [barreira e PIN](../src/features/cuidador/BarreiraParental.tsx). Completar ajustes sensoriais e testar a leitura com texto ampliado. |
| RF07 · Impressão | §8, itens adiados | Entregar PDF no app, testar A4 em papel e conferir créditos. A prévia web usa a impressão do navegador. |
| RF08 · Abertura | RF14, RF24, §16.6 | A [cortina](../src/screens/CortinaDeAbertura.tsx) ainda prevê 6 s. Resolver a espera, concluir a identidade, publicar a página de privacidade e conferir as fichas das lojas. |

## 10. Catálogo para revisão de voz e ilustração

Os índices são posições, nunca identificadores. Os 24 conceitos da v6 continuam na mesma ordem. A segunda página de **Falar** propõe três acréscimos, sujeitos à revisão da §8. A criança pode dizer “NÃO” sem precisar completar “NÃO QUERO”.

| Posição | Preciso · laranja | Sinto · azul | Dia a dia · verde | Falar · roxo |
|---|---|---|---|---|
| 1 | ESTOU COM FOME | ESTOU FELIZ | ESCOVAR OS DENTES | EU |
| 2 | QUERO ÁGUA | ESTOU TRISTE | TOMAR BANHO | QUERO |
| 3 | BANHEIRO | ESTOU BRAVO | VESTIR A ROUPA | NÃO QUERO |
| 4 | QUERO DORMIR | ESTOU COM MEDO | CALÇAR O SAPATO | MAIS |
| 5 | ESTOU COM DOR | ESTOU CANSADO | QUERO BRINCAR | ACABOU |
| 6 | PRECISO DE AJUDA | ESTOU CALMO | QUERO PASSEAR | OLÁ |
| 7–9 | — | — | — | NÃO (`nao`), PAUSA (`pausa`), GOSTEI (`gostei`) |

### Como avaliar o protótipo

Abrir [a prancha](prototype/index.html) com a pasta completa. Tocar em **Falar → EU**, mudar para **Preciso → QUERO ÁGUA** e tocar na frase. Voltar a **Falar**, avançar uma página e experimentar a recusa, a pausa e o comentário. Na área do cuidador, testar a cópia e a impressão com dados fictícios. O [roteiro do protótipo](prototype/README.md) detalha os limites.

**Hipótese de disposição.** Seis posições por página, em duas ou três colunas. Acrescentar até 24 posições por prancha abre novas páginas sem mover os cartões anteriores. Antes de adotar essa solução no app, observar se a criança encontra os novos cartões e se precisa de uma forma mais direta de pedir pausa. A quantidade de posições por página na versão nativa continua em avaliação.
