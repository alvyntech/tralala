# Versões de teste no TestFlight e no Google Play

**Status: Open.** A configuração está pronta, mas nenhum build foi gerado ou enviado ainda. Este é o roteiro da [issue #24](https://github.com/alvyntech/tralala/issues/24) e o lugar para registrar o resultado.

## O que já está decidido

| Tema | Como fica |
|---|---|
| Identificador | `com.alvyntech.tralala` nos dois sistemas ([ADR 0002](../adr/0002-identificador-do-app.md)) |
| Versão que a família vê | `version`, mudada à mão e igual em `app.json` e `package.json`. Um teste confere as duas e lembra de reler a página de privacidade |
| Conta da Apple | maarkN Dev Solutions LTDA, decidido em 02/01/2027. Ela passa a ser dona do identificador depois do primeiro registro |
| Número do build | O EAS guarda e soma um a cada build de `production`. Não o escreva no `app.json` |
| Build `preview` | APK para instalar direto num Android, sem loja. Serve para a equipe |
| Build `production` | O que vai para as lojas, inclusive para o teste das famílias. Passar pela loja não publica: a publicação aberta é outro passo |
| Envio `interno` | Trilha de teste interno do Google Play, para o primeiro envio |
| Envio `production` | Trilha de teste fechado do Google Play. No iPhone, todo envio vai para o TestFlight |

O app declara que não usa criptografia sujeita a controle de exportação (`usesNonExemptEncryption: false`): ele só calcula o código do PIN e não abre conexão própria.

## Gerar nesta máquina

Para a equipe testar sem esperar a conta no Expo, por exemplo na [validação de som](validacao-de-som.md). O resultado fica em `builds/`, com a versão e o commit no nome.

| Comando | O que gera | Do que precisa |
|---|---|---|
| `npm run build:android` | APK para qualquer Android a partir do 7 | Android SDK e Java de 17 a 24 |
| `npm run build:ios` | IPA para iPhones e iPads registrados na conta da Apple | macOS, Xcode, CocoaPods e `APPLE_TEAM_ID` |
| `npm run build:ios:simulador` | App para o simulador do Mac. Não serve para testar a voz do sistema | macOS, Xcode e CocoaPods |

```bash
npm run build:android
APPLE_TEAM_ID=XXXXXXXXXX npm run build:ios
```

- Acrescente `-- --limpo` depois de mudar o `app.json` ou uma dependência nativa. Ele refaz `android/` ou `ios/` do zero.
- **Assine o iOS com a conta da maarkN Dev Solutions.** O Xcode registra `com.alvyntech.tralala` na conta usada, e outra conta não consegue registrá-lo depois.
- **Não entregue estes arquivos às famílias.** A assinatura não é a das lojas. Para trocar pela versão da loja, pode ser preciso desinstalar, e isso apaga os dados. Antes, guarde uma cópia `.tralala` fora do aparelho.

## O que falta ter em mãos

- [x] O projeto no [Expo](https://expo.dev): `@maarkn/tralala`
- [ ] O app criado no App Store Connect, com `com.alvyntech.tralala`, na conta da maarkN Dev Solutions
- [ ] O app criado no Google Play Console e a chave de conta de serviço enviada ao Expo
- [ ] As fichas e a política de privacidade ([issue #27](https://github.com/alvyntech/tralala/issues/27)), exigidas no teste fechado do Google

Confira o tipo da conta do Google. Conta **pessoal** criada depois de 13/11/2023 precisa de um teste fechado com pelo menos **12 pessoas por 14 dias seguidos** antes de pedir a publicação ([regra do Google](https://support.google.com/googleplay/android-developer/answer/14151465)). O PRD prevê de 5 a 8 famílias, então faltariam participantes. Conta de organização não tem essa exigência.

## Primeira vez

O projeto já está vinculado no `app.json`. Não rode `eas init` de novo.

```bash
npm install --global eas-cli
eas login
npm run build:android:loja
npm run build:ios:loja
eas submit --profile interno --platform android --latest
eas submit --profile production --platform ios --latest
```

O EAS cria e guarda as chaves de assinatura. **Baixe uma cópia da chave do Android** com `eas credentials` e guarde num cofre de senhas.

## Cada versão nova

1. Se a família vai notar a mudança, suba `version` em `app.json` e `package.json`. Senão, basta o número do build.
2. Rode as verificações do `CLAUDE.md`.
3. `eas build --profile production --platform all --auto-submit`

## Conferir a atualização

Atualizar não pode apagar nada. Faça num Android e num iPhone, com dados fictícios, instalando pela loja nas duas vezes:

1. Instale a versão anterior. Crie um cartão com foto e gravação, oculte outro, mude a grade, crie um segundo perfil, um PIN e uma anotação de palavra que faltou. Toque em alguns cartões.
2. Guarde uma cópia `.tralala` fora do aparelho.
3. Atualize **por cima**, sem desinstalar.
4. Abra em modo avião. Confira cada item do passo 1, a posição dos cartões e o som da gravação.

| Data | Aparelho e sistema | De | Para | Instalou sem ajuda? | Dados preservados? | Observações |
|---|---|---|---|---|---|---|
| | | | | | | |
