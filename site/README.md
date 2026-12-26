# Site do Tralalá

A página pública, em <https://tralala.alvyntech.com>. HTML e CSS escritos à mão: não há build, JavaScript, cookie nem recurso de outra empresa.

| Arquivo | O que é |
|---|---|
| `index.html` | A página inicial |
| `privacidade/index.html` | “O que este app não coleta”, que a tela Sobre do app abre |
| `politica-de-privacidade/index.html` | A política de privacidade. As fichas das lojas e a tela Sobre apontam para este endereço |
| `estilo.css` | As cores repetem `src/design-system/tokens.ts` e `categorias.ts` |
| `desenhos/` | Os desenhos dos cartões, exportados do app. Não edite à mão |
| `marca.svg` | Cópia de `assets/brand/tralala-linha-unica.svg` |
| `icone.svg`, `icone-180.png` | O ícone do app, para a aba e a tela de início. Saem de `npm run icones`: não edite à mão |
| `compartilhar.png` | A imagem de quando alguém manda o link, 1200 × 630 |
| `sitemap.xml`, `robots.txt` | A lista de páginas para os buscadores e o arquivo que aponta para ela |
| `fontes/` | Nunito, com a licença OFL |

## Ver no computador

```bash
python3 -m http.server 8000 --directory site
```

## Ao mudar

- **A página de privacidade descreve o código.** Mudou o que o app guarda, uma permissão, um jeito de exportar ou de apagar, mude a página e a lista `O_QUE_NAO_COLETA` em `src/domain/sobre.ts`. Subiu a versão do app, releia a página inteira contra o código. Se a mudança alcança o que chega até nós ou sai do aparelho, mude também a política e a data dela.
- **Mudou um desenho no app,** rode `npm test -- -u desenhos-do-site` para exportar de novo.
- **Criou uma página,** inclua o endereço em `sitemap.xml` e em `PAGINAS`, no `site.test.ts`.
- `npm test` confere o aviso, o contato, os links e se nada é carregado de fora.
- Não escreva depoimento, número, data de lançamento, promessa de resultado, diagnóstico nem terapia.

## Publicar

O site fica na máquina `alvyntech-web` (Google Cloud), junto com o alvyntech.com e atrás da Cloudflare. O servidor, o domínio e os cabeçalhos são configurados em `deploy/`, no repositório `alvyntech/site`.

Com `gcloud auth login` feito e a mudança commitada:

```bash
bash scripts/publicar-site.sh
```

A página diz que o site não mede visitas nem usa script. Quem garante isso é o servidor, com uma CSP sem scripts e `no-transform`, que impede a Cloudflare de injetar a medição dela. O script de publicação confere os dois.
