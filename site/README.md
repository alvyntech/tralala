# Site do Tralalá

A página pública, em <https://tralala.alvyntech.com>. HTML e CSS escritos à mão: não há build, JavaScript, cookie nem recurso de outra empresa.

| Arquivo | O que é |
|---|---|
| `index.html` | A página inicial |
| `privacidade/index.html` | “O que este app não coleta”, que a tela Sobre do app abre |
| `estilo.css` | As cores repetem `src/design-system/tokens.ts` e `categorias.ts` |
| `desenhos/` | Os desenhos dos cartões, exportados do app. Não edite à mão |
| `marca.svg` | Cópia de `assets/brand/tralala-linha-unica.svg` |
| `icone.svg`, `icone-180.png` | O ícone do app, para a aba e a tela de início. Saem de `npm run icones`: não edite à mão |
| `compartilhar.png` | A imagem de quando alguém manda o link, 1200 × 630 |
| `fontes/` | Nunito, com a licença OFL |

## Ver no computador

```bash
python3 -m http.server 8000 --directory site
```

## Ao mudar

- **A página de privacidade descreve o código.** Mudou o que o app guarda, uma permissão, um jeito de exportar ou de apagar, mude a página e a lista `O_QUE_NAO_COLETA` em `src/domain/sobre.ts`. Subiu a versão do app, releia a página inteira contra o código.
- **Mudou um desenho no app,** rode `npm test -- -u desenhos-do-site` para exportar de novo.
- `npm test` confere o aviso, o contato, os links e se nada é carregado de fora.
- Não escreva depoimento, número, data de lançamento, promessa de resultado, diagnóstico nem terapia.

## O que falta para publicar

O workflow `.github/workflows/site.yml` publica esta pasta quando a `main` recebe mudança em `site/`, ou quando alguém o aciona à mão. Até o passo 1, ele falha.

1. **Ligar o Pages.** No repositório, em Settings → Pages → Build and deployment, escolha **GitHub Actions**.
2. **Criar o registro no DNS** de `alvyntech.com`: tipo `CNAME`, nome `tralala`, destino `alvyntech.github.io`.
3. **Informar o domínio.** Em Settings → Pages → Custom domain, escreva `tralala.alvyntech.com`. Publicando por Actions, o GitHub não lê o arquivo `CNAME`: ele fica aqui como registro do endereço.
4. Quando o certificado sair, ligue **Enforce HTTPS**.
5. Acione o workflow à mão e abra as duas páginas. Confira também se o e-mail `tralala@alvyntech.com` recebe mensagens.
