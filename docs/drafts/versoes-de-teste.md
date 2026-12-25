# Versões de teste no TestFlight e no Google Play

**Status: Open.** A configuração está pronta, mas nenhum build foi gerado ou enviado ainda. Este é o roteiro da [issue #24](https://github.com/alvyntech/tralala/issues/24) e o lugar para registrar o resultado.

## O que já está decidido

| Tema | Como fica |
|---|---|
| Identificador | `com.alvyntech.tralala` nos dois sistemas ([ADR 0002](../adr/0002-identificador-do-app.md)) |
| Versão que a família vê | `version`, mudada à mão e igual em `app.json` e `package.json`. Um teste confere as duas e lembra de reler a página de privacidade |
| Número do build | O EAS guarda e soma um a cada build de `production`. Não o escreva no `app.json` |
| Build `preview` | APK para instalar direto num Android, sem loja. Serve para a equipe |
| Build `production` | O que vai para as lojas, inclusive para o teste das famílias. Passar pela loja não publica: a publicação aberta é outro passo |
| Envio `interno` | Trilha de teste interno do Google Play, para o primeiro envio |
| Envio `production` | Trilha de teste fechado do Google Play. No iPhone, todo envio vai para o TestFlight |

O app declara que não usa criptografia sujeita a controle de exportação (`usesNonExemptEncryption: false`): ele só calcula o código do PIN e não abre conexão própria.

## O que falta ter em mãos

- [ ] Uma organização no [Expo](https://expo.dev), de preferência da Alvyn Tech e não de uma pessoa
- [ ] O app criado no App Store Connect, com `com.alvyntech.tralala`
- [ ] O app criado no Google Play Console e a chave de conta de serviço enviada ao Expo
- [ ] As fichas e a política de privacidade ([issue #27](https://github.com/alvyntech/tralala/issues/27)), exigidas no teste fechado do Google

Confira o tipo da conta do Google. Conta **pessoal** criada depois de 13/11/2023 precisa de um teste fechado com pelo menos **12 pessoas por 14 dias seguidos** antes de pedir a publicação ([regra do Google](https://support.google.com/googleplay/android-developer/answer/14151465)). O PRD prevê de 5 a 8 famílias, então faltariam participantes. Conta de organização não tem essa exigência.

## Primeira vez

O `init` grava o identificador do projeto no `app.json`. Faça o commit dele antes do build.

```bash
npm install --global eas-cli
eas login
eas init
eas build --profile production --platform all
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
